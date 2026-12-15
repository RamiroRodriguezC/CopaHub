import { useState, useMemo } from 'react'
import {
  Box, Typography, Card, CardContent, Stack, Tabs, Tab, Grid, Button,
} from '@mui/material'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import { useTeam } from '../../hooks/useTeams'
import { useMatchesByTournament } from '../../hooks/useMatches'
import MatchCard from './match/MatchCard'
import TournamentTeamCard from './TournamentTeamCard'
import { findMyParticipation } from '../../utils/participant'

function TournamentFixture({ tournament, user, onGoToAdmin }) {
  const allMatches = useMatchesByTournament(tournament?._id)
  const rounds = tournament?.rounds || []

  const myTeamId = useMemo(() => findMyParticipation(tournament, user), [user, tournament])
  const myTeam = useTeam(myTeamId)

  const isOrganizer = tournament && user && String(tournament.organizerId) === String(user._id)
  const isModerator = tournament && user && (tournament.moderators || []).some(
    (m) => String(m.userId?._id || m.userId) === String(user._id)
  )
  const canManage = isOrganizer || isModerator

  const initialRoundIndex = useMemo(() => {
    if (!rounds.length) return 0
    const inProcessIdx = rounds.findIndex((r) => r.status === 'IN_PROCESS')
    if (inProcessIdx !== -1) return inProcessIdx
    const scheduledIdx = rounds.findIndex((r) => r.status === 'SCHEDULED')
    if (scheduledIdx !== -1) return scheduledIdx
    return 0
  }, [rounds])

  const [tabIndex, setTabIndex] = useState(initialRoundIndex)

  const roundTabs = useMemo(() => {
    return rounds.map((r, i) => {
      const isCompleted = r.status === 'COMPLETED'
      const isInProcess = r.status === 'IN_PROCESS'
      const statusSuffix = isCompleted ? ' (Culminada)' : isInProcess ? ' (En disputa)' : ''
      return {
        label: `${r.roundName || `Ronda ${r.roundNumber}`}${statusSuffix}`,
        value: r.roundNumber,
        status: r.status,
        index: i,
      }
    })
  }, [rounds])

  const selectedRound = roundTabs[tabIndex]

  const roundMatches = useMemo(() => {
    if (!selectedRound) return []
    return allMatches.filter((m) => m.round?.number === selectedRound.value)
  }, [allMatches, selectedRound])

  const myUpcoming = useMemo(() => {
    return allMatches.filter(
      (m) =>
        m.competitors?.some((c) => String(c.teamId) === String(myTeamId) || String(c.participantId) === String(myTeamId)) &&
        m.status === 'PROGRAMADO'
    ).sort((a, b) => new Date(a.startAt || 0) - new Date(b.startAt || 0))
  }, [allMatches, myTeamId])

  if (!tournament) return null

  return (
    <Box sx={{ mt: 3 }}>
      {/* Sección Mi Equipo: Tarjeta con racha W/D/L y Próximos Partidos */}
      {myTeamId && (
        <Grid container spacing={2} sx={{ mb: 3 }} alignItems="stretch">
          <Grid size={{ xs: 12, md: myUpcoming.length > 0 ? 4 : 12 }}>
            <TournamentTeamCard team={myTeam} myTeamId={myTeamId} allMatches={allMatches} sx={{ height: '100%' }} />
          </Grid>
          {myUpcoming.length > 0 && (
            <Grid size={{ xs: 12, md: 8 }}>
              <Card
                sx={{
                  bgcolor: '#1a2a1a',
                  border: '1px solid',
                  borderColor: '#00e67644',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5, color: '#00e676' }}>
                    Próximos partidos de mi equipo
                  </Typography>
                  <Stack spacing={1.25}>
                    {myUpcoming.slice(0, 2).map((m) => (
                      <MatchCard key={m._id} match={m} myTeamId={myTeamId} showDate />
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}

      {rounds.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <CalendarMonthIcon sx={{ fontSize: 64, color: 'grey.600', mb: 2 }} />
          <Typography variant="h6" sx={{ color: 'grey.400', fontWeight: 600 }}>
            Este torneo no tiene un fixture generado todavía.
          </Typography>
          <Typography variant="body2" sx={{ color: 'grey.500', mt: 1, maxWidth: 480, mx: 'auto' }}>
            {canManage
              ? 'Como organizador o moderador, podés configurar y generar el fixture desde el panel de Ajustes.'
              : 'El organizador aún no ha publicado el fixture del torneo. Regresá pronto para consultar las fechas.'}
          </Typography>
          {canManage && onGoToAdmin && (
            <Button
              variant="contained"
              color="secondary"
              startIcon={<AutoAwesomeIcon />}
              onClick={onGoToAdmin}
              sx={{ mt: 2.5, fontWeight: 700, textTransform: 'none' }}
            >
              Ir a Ajustes y Generar Fixture
            </Button>
          )}
        </Box>
      ) : (
        <>
          {/* Selector de Rondas */}
          <Tabs
            value={tabIndex < roundTabs.length ? tabIndex : 0}
            onChange={(_, i) => setTabIndex(i)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              mb: 2,
              '& .MuiTab-root': { color: 'grey.500', textTransform: 'none', fontWeight: 500 },
              '& .Mui-selected': { color: '#00e676 !important' },
              '& .MuiTabs-indicator': { bgcolor: '#00e676' },
            }}
          >
            {roundTabs.map((rt) => (
              <Tab key={rt.value} label={rt.label} />
            ))}
          </Tabs>

          {roundMatches.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <CalendarMonthIcon sx={{ fontSize: 56, color: 'grey.600', mb: 1.5 }} />
              <Typography variant="h6" sx={{ color: 'grey.500' }}>
                No hay partidos en esta ronda
              </Typography>
            </Box>
          )}

          <Stack spacing={1}>
            {roundMatches.map((match) => (
              <MatchCard key={match._id} match={match} myTeamId={myTeamId} showDate />
            ))}
          </Stack>
        </>
      )}
    </Box>
  )
}

export default TournamentFixture
