import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Typography, Card, CardContent, Stack } from '@mui/material'
import CompetitorPhoto from '../shared/CompetitorPhoto'
import { getTeamScore, getOpponentScore } from './match/matchUtils'

const WDL_COLORS = { W: '#00e676', D: '#ffc107', L: '#ef5350' }

function TournamentTeamCard({ team, myTeamId, allMatches, sx }) {
  const navigate = useNavigate()

  const last5 = useMemo(() => {
    const myCompleted = allMatches
      .filter(
        (m) =>
          m.competitors?.some((c) => String(c.teamId) === String(myTeamId) || String(c.participantId) === String(myTeamId)) &&
          m.status === 'FINALIZADO'
      )
      .sort((a, b) => (b.round?.number || 0) - (a.round?.number || 0))
      .slice(0, 5)
      .reverse()

    return myCompleted.map((m) => {
      const myScore = getTeamScore(m, myTeamId)
      const oppScore = getOpponentScore(m, myTeamId)
      if (myScore > oppScore) return 'W'
      if (myScore < oppScore) return 'L'
      return 'D'
    })
  }, [allMatches, myTeamId])

  const nextMatch = useMemo(() => {
    return allMatches
      .filter(
        (m) =>
          m.competitors?.some((c) => String(c.teamId) === String(myTeamId) || String(c.participantId) === String(myTeamId)) &&
          m.status === 'PROGRAMADO'
      )
      .sort((a, b) => new Date(a.startAt || 0) - new Date(b.startAt || 0))[0]
  }, [allMatches, myTeamId])

  const nextOpponent = nextMatch?.competitors?.find(
    (c) => String(c.teamId) !== String(myTeamId) && String(c.participantId) !== String(myTeamId)
  )

  if (!myTeamId) return null

  return (
    <Card
      sx={{
        bgcolor: '#1a1a1a',
        border: '1px solid',
        borderColor: 'divider',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        transition: 'border-color 0.2s ease',
        '&:hover': { borderColor: '#00e676' },
        ...sx,
      }}
      onClick={() => navigate(`/team/${myTeamId}`)}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <CompetitorPhoto logoURL={team?.logoURL} displayName={team?.name} size={60} />
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.25 }} noWrap>
              {team?.name || 'Mi equipo'}
            </Typography>
            {last5.length > 0 && (
              <Stack direction="row" spacing={0.75} sx={{ mt: 1 }}>
                {last5.map((r, i) => (
                  <Box
                    key={i}
                    sx={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      bgcolor: WDL_COLORS[r],
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#000',
                      fontWeight: 700,
                      fontSize: '0.7rem',
                    }}
                  >
                    {r}
                  </Box>
                ))}
              </Stack>
            )}
            {nextMatch && nextOpponent && (
              <Box sx={{ mt: 1.25 }}>
                <Typography variant="caption" sx={{ color: 'grey.300', display: 'block', lineHeight: 1.35 }} noWrap>
                  Próximo: vs {nextOpponent.displayNameSnapshot || nextOpponent.teamId}
                </Typography>
                {nextMatch.startAt && (
                  <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', lineHeight: 1.35 }}>
                    {new Date(nextMatch.startAt).toLocaleString('es-AR', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default TournamentTeamCard
