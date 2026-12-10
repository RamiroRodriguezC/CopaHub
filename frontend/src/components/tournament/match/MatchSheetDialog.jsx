import { useEffect, useState } from 'react'
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Box, Typography, Stack, IconButton, Divider, Alert, Chip, CircularProgress,
  TextField, Select, MenuItem, FormControl, InputLabel,
  List, ListItem, ListItemText, ListItemSecondaryAction,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import SportsScoreIcon from '@mui/icons-material/SportsScore'
import PersonIcon from '@mui/icons-material/Person'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import UserAvatar from '../../shared/UserAvatar'
import { updateMatchSheet } from '../../../data/matches.js'
import { db } from '../../../lib/localDb.js'
import {
  MATCH_STATUS_LABEL, STATUS_STYLE,
} from './matchUtils'

const getCompetitorId = (c) => c?.participantId ?? c?.teamId

function MatchSheetDialog({ open, match, sportConfig, readOnly = false, onClose }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [keyEvents, setKeyEvents] = useState([])

  // Formulario para nuevo evento en modo detallado
  const [selectedEventType, setSelectedEventType] = useState('')
  const [selectedCompetitorId, setSelectedCompetitorId] = useState('')
  const [selectedPlayerId, setSelectedPlayerId] = useState('')
  const [minute, setMinute] = useState('')

  // Mapas de jugadores por competidor: { [competitorId]: Array<{ userId, fullName, photoURL }> }
  const [teamMembersMap, setTeamMembersMap] = useState({})

  const competitors = match?.competitors || []
  const validEvents = (sportConfig?.validEvents || []).filter((e) => e.code !== 'AUTO_GOL')
  const isTeamSport = sportConfig?.sportProps?.participantType === 'TEAM'
  const statusInfo = STATUS_STYLE[match?.status] || STATUS_STYLE.PROGRAMADO

  // Cargar miembros del plantel de cada competidor
  useEffect(() => {
    let isMounted = true

    async function loadMembers() {
      if (!open || !match?.competitors) return
      const map = {}

      for (const comp of match.competitors) {
        const compId = String(getCompetitorId(comp))
        // 1. Si el competidor ya tiene lineup definido en el match
        if (comp.lineUp && comp.lineUp.length > 0) {
          map[compId] = comp.lineUp.map((p) => ({
            userId: String(p.userId ?? p._id),
            fullName: p.fullName || 'Jugador',
            photoURL: p.photoURL || '',
          }))
          continue
        }

        // 2. Si es deporte por equipos, buscamos en Dexie db.teams y db.users
        if (isTeamSport && compId) {
          try {
            const team = await db.teams.get(compId)
            if (team && Array.isArray(team.members) && team.members.length > 0) {
              const userIds = team.members.map((m) => String(m.userId)).filter(Boolean)
              const users = await db.users.where('_id').anyOf(userIds).toArray()
              const usersById = new Map(users.map((u) => [String(u._id), u]))

              map[compId] = userIds.map((uId) => {
                const u = usersById.get(uId)
                return {
                  userId: uId,
                  fullName: u ? `${u.name} ${u.lastName}`.trim() : `Jugador (${uId.slice(-4)})`,
                  photoURL: u?.url_profile_photo || '',
                }
              })
              continue
            }
          } catch (e) {
            console.error('Error cargando miembros para competidor:', compId, e)
          }
        }

        // 3. Deporte individual o participante único
        map[compId] = [
          {
            userId: compId,
            fullName: comp.displayNameSnapshot || 'Participante',
            photoURL: comp.logoURLSnapshot || '',
          },
        ]
      }

      if (isMounted) {
        setTeamMembersMap(map)
      }
    }

    loadMembers()

    return () => {
      isMounted = false
    }
  }, [open, match, isTeamSport])

  const [hasOpened, setHasOpened] = useState(false)
  useEffect(() => {
    if (open) {
      if (!hasOpened) {
        setKeyEvents(match?.keyEvents ? [...match.keyEvents] : [])
        if (validEvents.length > 0) setSelectedEventType(validEvents[0].code)
        if (competitors.length > 0) setSelectedCompetitorId(String(getCompetitorId(competitors[0])) || '')
        setSelectedPlayerId('')
        setMinute('')
        setHasOpened(true)
        setError('')
      }
    } else if (hasOpened) {
      setHasOpened(false)
      setKeyEvents([])
    }
  }, [open, hasOpened, match, validEvents, competitors])

  const isVersus = sportConfig?.sportProps?.matchExecution === 'VERSUS'

  // Lista de jugadores elegibles para el competidor seleccionado actualmente
  const availablePlayers = selectedCompetitorId ? (teamMembersMap[selectedCompetitorId] || []) : []

  const handleAddDetailedEvent = () => {
    if (!selectedEventType) return
    setError('')
    if (minute !== '') {
      const m = Number(minute)
      if (isNaN(m) || m < 0) {
        setError('El minuto no puede ser negativo.')
        return
      }
      if (m > 999) {
        setError('El minuto no puede superar 999.')
        return
      }
    }
    const eventDef = validEvents.find((e) => e.code === selectedEventType)

    let playerObj = null
    if (selectedCompetitorId && selectedPlayerId) {
      playerObj = availablePlayers.find((p) => String(p.userId) === String(selectedPlayerId))
    }

    const newEv = {
      eventType: selectedEventType,
      competitorId: selectedCompetitorId || undefined,
      playerId: selectedPlayerId || undefined,
      playerName: playerObj ? playerObj.fullName : undefined,
      playerPhotoURL: playerObj ? playerObj.photoURL : undefined,
      minute: minute !== '' ? Number(minute) : undefined,
      incrementScore: eventDef?.incrementScore || 0,
    }
    setKeyEvents((prev) => [...prev, newEv])
    setMinute('')
    setSelectedPlayerId('')
  }

  const handleDeleteEvent = (index) => {
    if (readOnly) return
    setKeyEvents((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSave = async () => {
    if (!match || readOnly) return
    setError('')
    setSaving(true)
    try {
      const finalKeyEvents = [...keyEvents].sort((a, b) => (a.minute || 0) - (b.minute || 0))

      // Reconstruir o completar lineUp en competitors si no lo tenían
      const updatedCompetitors = (match.competitors || []).map((comp) => {
        const compId = String(getCompetitorId(comp))
        const existingLineUp = comp.lineUp && comp.lineUp.length > 0 ? comp.lineUp : []
        if (existingLineUp.length > 0) return comp

        const discovered = teamMembersMap[compId] || []
        if (discovered.length > 0) {
          return {
            ...comp,
            lineUp: discovered.map((d) => ({
              userId: d.userId,
              fullName: d.fullName,
              photoURL: d.photoURL || '',
            })),
          }
        }
        return comp
      })

      const updatedMatch = {
        ...match,
        sportConfigId: typeof match.sportConfigId === 'string' ? match.sportConfigId : match.sportConfigId?._id,
        status: 'FINALIZADO',
        keyEvents: finalKeyEvents,
        competitors: updatedCompetitors,
      }
      await updateMatchSheet(match._id, updatedMatch)
      onClose()
    } catch (err) {
      setError(err.message || 'No se pudo guardar la planilla.')
    } finally {
      setSaving(false)
    }
  }

  const getEventLabel = (code) => {
    const found = validEvents.find((e) => e.code === code)
    return found ? found.label : code
  }

  const getCompetitorLabel = (compId) => {
    if (!compId) return 'General'
    const comp = competitors.find((c) => String(getCompetitorId(c)) === String(compId))
    return comp?.displayNameSnapshot || compId
  }

  const resolvePlayerName = (ev) => {
    if (!ev.playerId) return null
    if (ev.playerName) return ev.playerName
    const compId = String(ev.competitorId)
    const players = teamMembersMap[compId] || []
    const matchLineUp = competitors.find((c) => String(getCompetitorId(c)) === compId)?.lineUp || []
    const foundLineUp = matchLineUp.find((p) => String(p.userId ?? p._id) === String(ev.playerId))
    if (foundLineUp?.fullName) return foundLineUp.fullName
    const found = players.find((p) => String(p.userId) === String(ev.playerId))
    return found ? found.fullName : null
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <SportsScoreIcon sx={{ color: '#00e676' }} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              {match?.status === 'FINALIZADO' ? 'Corregir planilla' : 'Cargar planilla'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500' }}>
              {sportConfig?.name || 'Deporte'}
            </Typography>
          </Box>
        </Stack>
        <Chip
          label={statusInfo.label}
          size="small"
          sx={{ bgcolor: statusInfo.color, color: '#000', fontWeight: 600, fontSize: '0.65rem', height: 20 }}
        />
      </DialogTitle>

      <DialogContent dividers>
        {!isVersus ? (
          <Alert severity="info">
            La planilla aún no está disponible para este tipo de ejecución (
            {sportConfig?.sportProps?.matchExecution || 'desconocido'}).
          </Alert>
        ) : (
          <Stack spacing={2}>
            {readOnly && (
              <Alert severity="info">
                El torneo está finalizado. La planilla se encuentra en modo solo lectura.
              </Alert>
            )}
            {/* Formulario para agregar evento */}
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: '#00e676' }}>
                Agregar Evento al Partido
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                <FormControl size="small" sx={{ width: { xs: '100%', sm: 'auto' }, flex: { sm: 1.2 }, minWidth: { sm: 140 } }} disabled={readOnly}>
                  <InputLabel>Evento</InputLabel>
                  <Select
                    value={selectedEventType}
                    label="Evento"
                    onChange={(e) => setSelectedEventType(e.target.value)}
                  >
                    {validEvents.map((ev) => (
                      <MenuItem key={ev.code} value={ev.code}>
                        {ev.label} {ev.incrementScore > 0 ? `(+${ev.incrementScore})` : ''}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ width: { xs: '100%', sm: 'auto' }, flex: { sm: 1.4 }, minWidth: { sm: 150 } }} disabled={readOnly}>
                  <InputLabel>Participante / Equipo</InputLabel>
                  <Select
                    value={selectedCompetitorId}
                    label="Participante / Equipo"
                    onChange={(e) => {
                      setSelectedCompetitorId(e.target.value)
                      setSelectedPlayerId('')
                    }}
                  >
                    <MenuItem value="">General / Ninguno</MenuItem>
                    {competitors.map((comp) => {
                      const compId = String(getCompetitorId(comp))
                      return (
                        <MenuItem key={compId} value={compId}>
                          {comp.displayNameSnapshot || compId}
                        </MenuItem>
                      )
                    })}
                  </Select>
                </FormControl>

                {/* Selector de Jugador / Miembro del Lineup */}
                <FormControl size="small" sx={{ width: { xs: '100%', sm: 'auto' }, flex: { sm: 1.6 }, minWidth: { sm: 160 } }} disabled={readOnly || !selectedCompetitorId}>
                  <InputLabel>Jugador</InputLabel>
                  <Select
                    value={selectedPlayerId}
                    label="Jugador"
                    onChange={(e) => setSelectedPlayerId(e.target.value)}
                  >
                    <MenuItem value="">
                      <em>Sin especificar / Equipo</em>
                    </MenuItem>
                    {availablePlayers.map((player) => (
                      <MenuItem key={player.userId} value={player.userId}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <UserAvatar src={player.photoURL} name={player.fullName} size={20} />
                          <Typography variant="body2">{player.fullName}</Typography>
                        </Stack>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  size="small"
                  label="Minuto"
                  type="number"
                  disabled={readOnly}
                  slotProps={{
                    htmlInput: { min: 0, max: 999, step: 1 },
                  }}
                  value={minute}
                  onChange={(e) => {
                    const val = e.target.value
                    if (val === '') {
                      setMinute('')
                      return
                    }
                    const n = parseInt(val, 10)
                    if (!isNaN(n) && n >= 0 && n <= 999) {
                      setMinute(String(n))
                    }
                  }}
                  sx={{ width: { xs: '100%', sm: 90 } }}
                />

                <Button
                  variant="contained"
                  color="primary"
                  size="medium"
                  onClick={handleAddDetailedEvent}
                  disabled={readOnly || !selectedEventType}
                  startIcon={<AddIcon />}
                  sx={{
                    width: { xs: '100%', sm: 'auto' },
                    py: { xs: 1, sm: 0.8 },
                    fontWeight: 700,
                  }}
                >
                  Agregar
                </Button>
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Línea de Tiempo de Eventos ({keyEvents.length})
              </Typography>

              {keyEvents.length === 0 ? (
                <Typography variant="body2" sx={{ color: 'grey.500', py: 3, textAlign: 'center' }}>
                  No hay eventos registrados. Usa el formulario superior para agregar goles o tarjetas.
                </Typography>
              ) : (
                <List dense sx={{ bgcolor: '#1e1e1e', borderRadius: 1.5, p: 0.5 }}>
                  {keyEvents.map((ev, index) => {
                    const playerName = resolvePlayerName(ev)
                    const isGoal = ev.eventType.toUpperCase().includes('GOL')
                    const isYellow = ev.eventType.toUpperCase().includes('AMARILLA')
                    const isRed = ev.eventType.toUpperCase().includes('ROJA')

                    return (
                      <ListItem key={index} divider={index < keyEvents.length - 1} sx={{ py: 1 }}>
                        <ListItemText
                          primary={
                            <Stack direction="row" alignItems="center" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                              {ev.minute != null && (
                                <Chip
                                  label={`${ev.minute}'`}
                                  size="small"
                                  sx={{ bgcolor: '#333', color: '#00e676', fontWeight: 700, height: 22 }}
                                />
                              )}
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {isGoal ? '⚽ ' : isYellow ? '🟨 ' : isRed ? '🟥 ' : ''}
                                {getEventLabel(ev.eventType)}
                              </Typography>
                              {ev.incrementScore > 0 && (
                                <Typography variant="caption" sx={{ color: 'grey.400' }}>
                                  (+{ev.incrementScore})
                                </Typography>
                              )}
                              {playerName ? (
                                <Chip
                                  icon={<PersonIcon sx={{ fontSize: '1rem !important' }} />}
                                  label={playerName}
                                  size="small"
                                  variant="outlined"
                                  sx={{ height: 22, fontSize: '0.75rem', borderColor: 'rgba(255,255,255,0.2)' }}
                                />
                              ) : (
                                <Typography variant="caption" sx={{ color: 'grey.500', fontStyle: 'italic' }}>
                                  (Sin especificar jugador)
                                </Typography>
                              )}
                            </Stack>
                          }
                          secondary={`Equipo / Participante: ${getCompetitorLabel(ev.competitorId)}`}
                        />
                        {!readOnly && (
                          <ListItemSecondaryAction>
                            <IconButton edge="end" size="small" onClick={() => handleDeleteEvent(index)} sx={{ color: 'error.main' }}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </ListItemSecondaryAction>
                        )}
                      </ListItem>
                    )
                  })}
                </List>
              )}
            </Box>

            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        )}
      </DialogContent>

      {isVersus && (
        <DialogActions
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2,
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mr: { sm: 'auto' }, justifyContent: { xs: 'center', sm: 'flex-start' } }}>
            <CheckCircleIcon sx={{ fontSize: 16, color: 'success.main' }} />
            <Typography variant="caption" sx={{ color: 'grey.400', fontWeight: 500 }}>
              Pasará a <strong>{MATCH_STATUS_LABEL.FINALIZADO || 'Finalizado'}</strong> al guardar
            </Typography>
          </Box>
          <Stack
            direction="row"
            spacing={1.5}
            justifyContent="flex-end"
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            <Button
              onClick={onClose}
              disabled={saving}
              color="inherit"
              sx={{
                flex: { xs: 1, sm: 'none' },
                color: 'grey.400',
                textTransform: 'none',
                fontWeight: 600,
                py: { xs: 1, sm: 0.8 },
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
              onClick={handleSave}
              disabled={saving || readOnly}
              sx={{
                flex: { xs: 1.5, sm: 'none' },
                fontWeight: 700,
                textTransform: 'none',
                whiteSpace: 'nowrap',
                px: 2.5,
                py: { xs: 1, sm: 0.8 },
              }}
            >
              Guardar planilla
            </Button>
          </Stack>
        </DialogActions>
      )}
    </Dialog>
  )
}

export default MatchSheetDialog
