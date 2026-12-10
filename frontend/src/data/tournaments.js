import { db } from '../lib/localDb.js'
import { apiFetch } from '../utils/apiFetch.js'
import { bulkPutMatches } from './matches.js'

export async function createTournament(data) {
  const json = await apiFetch('/tournaments', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return json.data
}

// Trae el catálogo público (PUBLICADO) y lo cachea en Dexie. El endpoint es público.
export async function fetchPublicTournaments() {
  const json = await apiFetch('/tournaments?status=PUBLICADO')
  const list = json.data || []
  if (list.length) await bulkPutTournaments(list)
  return list
}

// Refresca el detalle de un torneo desde el server y actualiza la copia local.
export async function fetchTournament(id) {
  const json = await apiFetch(`/tournaments/${id}`)
  if (json.data) await putTournament(json.data)
  return json.data
}

export async function updateTournamentStatus(id, status, extra = {}) {
  if (!navigator.onLine) {
    throw new Error('Necesitás conexión para cambiar el estado del torneo.')
  }
  const json = await apiFetch(`/tournaments/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, ...extra }),
  })
  if (json.data) await putTournament(json.data)
  return json.data
}

export const publishTournament = updateTournamentStatus

export async function finishTournament(id, champion = null) {
  return updateTournamentStatus(id, 'FINALIZADO', champion ? { champion } : {})
}

// Genera el fixture del torneo (Round Robin). Acción de organizador o moderador.
export async function generateFixture(id, options = { rounds: 'single' }) {
  if (!navigator.onLine) {
    throw new Error('Necesitás conexión para generar el fixture.')
  }
  const json = await apiFetch(`/tournaments/${id}/fixture`, {
    method: 'POST',
    body: JSON.stringify(options),
  })
  if (json.data) {
    if (json.data.matches && json.data.matches.length) {
      await bulkPutMatches(json.data.matches)
    }
    await fetchTournament(id)
  }
  return json.data
}

// Agrega un moderador al torneo (acción exclusiva del Owner).
export async function addTournamentModerator(id, emailOrUsername) {
  if (!navigator.onLine) {
    throw new Error('Necesitás conexión para agregar moderadores.')
  }
  const json = await apiFetch(`/tournaments/${id}/moderators`, {
    method: 'POST',
    body: JSON.stringify({ emailOrUsername }),
  })
  await fetchTournament(id)
  return json.data
}

// Revoca el rol de moderador de un usuario (acción exclusiva del Owner).
export async function removeTournamentModerator(id, userId) {
  if (!navigator.onLine) {
    throw new Error('Necesitás conexión para revocar moderadores.')
  }
  const json = await apiFetch(`/tournaments/${id}/moderators/${userId}`, {
    method: 'DELETE',
  })
  await fetchTournament(id)
  return json.data
}

export async function getTournamentById(id) {
  return db.tournaments.get(id)
}

export async function getActiveTournaments() {
  return db.tournaments
    .where('[status+isDeleted]')
    .equals(['PUBLICADO', false])
    .toArray()
}

export async function getTournamentsByStatus(status) {
  return db.tournaments
    .where('[status+isDeleted]')
    .equals([status, false])
    .toArray()
}

export async function getTournamentsByOrganizer(userId) {
  return db.tournaments
    .where('organizerId')
    .equals(userId)
    .filter((t) => !t.isDeleted)
    .toArray()
}

export async function getTournamentsBySport(sportConfigId) {
  return db.tournaments
    .where('sportConfigId')
    .equals(sportConfigId)
    .filter((t) => !t.isDeleted)
    .toArray()
}

export async function getAllTournaments() {
  return db.tournaments.where('isDeleted').equals(false).toArray()
}

export async function putTournament(tournament) {
  return db.tournaments.put(tournament)
}

export async function bulkPutTournaments(tournaments) {
  return db.tournaments.bulkPut(tournaments)
}

export async function removeTournament(id) {
  return db.tournaments.delete(id)
}
