import { db } from '../lib/localDb.js'
import { enqueue } from './syncQueue.js'
import { apiFetch } from '../utils/apiFetch.js'

export async function getMatchById(id) {
  return db.matches.get(id)
}

export async function getMatchesByTournament(tournamentId) {
  return db.matches
    .where('tournamentId')
    .equals(tournamentId)
    .filter((m) => !m.isDeleted)
    .toArray()
}

export async function getMatchesByTournamentAndRound(tournamentId, roundId) {
  return db.matches
    .where('[tournamentId+round.roundId]')
    .equals([tournamentId, roundId])
    .filter((m) => !m.isDeleted)
    .toArray()
}

export async function getMatchesByStatus(status) {
  return db.matches
    .where('status')
    .equals(status)
    .filter((m) => !m.isDeleted)
    .toArray()
}

export async function getRecentMatches(limit = 20) {
  return db.matches
    .where('isDeleted')
    .equals(false)
    .reverse()
    .sortBy('updatedAt')
    .then((rows) => rows.slice(0, limit))
}

export async function getOfflineMatches() {
  return db.matches
    .where('isOffline')
    .equals(true)
    .toArray()
}

export async function putMatch(match) {
  return db.matches.put({
    ...match,
    updatedAt: new Date().toISOString(),
  })
}

export async function bulkPutMatches(matches) {
  const now = new Date().toISOString()
  return db.matches.bulkPut(
    matches.map((m) => ({ ...m, updatedAt: now }))
  )
}

export async function removeMatch(id) {
  return db.matches.delete(id)
}

export async function fetchMatchesByTournament(tournamentId) {
  if (!tournamentId) return []
  const json = await apiFetch(`/tournaments/${tournamentId}/matches`)
  const list = (json.data || []).filter((m) => !m.isDeleted)
  if (list.length > 0) {
    const pendingMatchOps = await db.sync_queue
      .where('entity')
      .equals('matches')
      .toArray()
    const pendingMatchIds = new Set(pendingMatchOps.map((op) => op.entityId))
    const toPut = list.filter((m) => !pendingMatchIds.has(m._id))
    if (toPut.length > 0) {
      await bulkPutMatches(toPut)
    }
  }
  return list
}

// Arma el payload "limpio" para PUT /matches/:id.
// Los matches bajados por GET /matches vienen con sportConfigId poblado como objeto
// ({ _id, name, sportProps }), pero el schema espera el id string. Tampoco hay que
// reenviar campos de control (updatedAt, isDeleted, isOffline) que el backend regenera.
function buildMatchUpdatePayload(data) {
  const {
    _id: _id,
    tournamentId: _tournamentId,
    round: _round,
    sportConfigId,
    updatedAt: _updatedAt,
    isDeleted: _isDeleted,
    isOffline: _isOffline,
    ...rest
  } = data
  return {
    ...rest,
    sportConfigId: typeof sportConfigId === 'string' ? sportConfigId : sportConfigId?._id,
  }
}

// Guarda la planilla de un partido (resultado, eventos, etc)
// Si hay conexión: actualiza Dexie + envía al backend y actualiza Dexie con la respuesta
// Si no hay conexión: actualiza Dexie + encola para enviar después
export async function updateMatchSheet(id, data) {
  // 1. Siempre escribimos primero en IndexedDB (actualización local optimista)
  await putMatch(data)

  const payload = buildMatchUpdatePayload(data)

  // 2. Si hay conexión aparente, intentamos enviar directo al backend
  if (navigator.onLine) {
    try {
      const json = await apiFetch(`/matches/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
      // Actualizamos Dexie con la respuesta del backend (tiene los campos completos)
      await putMatch(json.data)

      // Refrescar el torneo en Dexie para sincronizar estado de rondas, torneo y campeón
      if (data.tournamentId) {
        try {
          const { fetchTournament } = await import('./tournaments.js')
          await fetchTournament(data.tournamentId)
        } catch (tErr) {
          console.warn('No se pudo refrescar el torneo tras actualizar planilla:', tErr)
        }
      }

      return json.data
    } catch (err) {
      // Si el error es de red o conectividad (Failed to fetch, servidor inalcanzable, timeout),
      // no rompemos la carga del usuario: hacemos fallback al almacenamiento offline y encolamos.
      const isNetworkError =
        !navigator.onLine ||
        err.name === 'TypeError' ||
        err.message?.includes('Failed to fetch') ||
        err.message?.includes('NetworkError') ||
        err.message?.includes('net::ERR') ||
        err.message?.toLowerCase?.()?.includes('network')

      if (!isNetworkError) {
        // Si es un error de validación del backend (400, 422, etc.), lanzamos el error
        throw err
      }
      console.warn('No hay conexión con el servidor. Guardando planilla localmente y encolando para sincronización:', err)
    }
  }

  // 3. Si estamos offline o falló la conexión, encolamos para sincronizar después
  await enqueue({
    action: 'UPDATE_MATCH',
    entity: 'matches',
    entityId: id,
    payload,
    tournamentId: data.tournamentId,
  })
  return data
}
