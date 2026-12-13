import { useState, useMemo } from 'react'
import {
  Box, Typography, Stack, IconButton, Grid,
} from '@mui/material'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { useTeam } from '../../hooks/useTeams'
import { useMatchesByTournament } from '../../hooks/useMatches'
import MatchCard from './match/MatchCard'
import TournamentTeamCard from './TournamentTeamCard'
import { findMyParticipation } from '../../utils/participant'

function RoundSelector({ rounds, selected, onChange }) {
  const currentIndex = rounds.findIndex((r) => r.roundNumber === selected)
  const prevRounds = rounds.filter((r) => r.roundNumber < selected)
  const nextRounds = rounds.filter((r) => r.roundNumber > selected)

  return (
    <Stack direction="row" alignItems="center" justifyContent="center" spacing={2} sx={{ mt: 2, mb: 3 }}>
      <IconButton
        onClick={() => onChange(prevRounds[prevRounds.length - 1]?.roundNumber)}
        disabled={!prevRounds.length}
        sx={{ color: prevRounds.length ? '#00e676' : 'grey.700' }}
      >
        <ChevronLeftIcon />
      </IconButton>
      <Typography variant="h6" sx={{ fontWeight: 600, minWidth: 160, textAlign: 'center' }}>
        {rounds.find((r) => r.roundNumber === selected)?.roundName || `Ronda ${selected}`}
      </Typography>
      <IconButton
        onClick={() => onChange(nextRounds[0]?.roundNumber)}
        disabled={!nextRounds.length}
        sx={{ color: nextRounds.length ? '#00e676' : 'grey.700' }}
      >
        <ChevronRightIcon />
      </IconButton>
    </Stack>
  )
}

function TournamentGeneral({ tournament, user }) {
  const allMatches = useMatchesByTournament(tournament._id)
  const rounds = tournament.rounds || []

  const myTeamId = useMemo(() => findMyParticipation(tournament, user), [user, tournament])

  const myTeam = useTeam(myTeamId)

  const currentRound = useMemo(() => {
    return rounds.find((r) => r.status === 'IN_PROCESS')
      || rounds.filter((r) => r.status === 'SCHEDULED')[0]
      || rounds[rounds.length - 1]
  }, [rounds])

  const [selectedRound, setSelectedRound] = useState(currentRound?.roundNumber || 1)

  const roundMatches = useMemo(() => {
    return allMatches.filter((m) => m.round?.number === selectedRound)
  }, [allMatches, selectedRound])

  if (!tournament) return null

  return (
    <Box sx={{ mt: 4 }}>
      <RoundSelector
        rounds={rounds}
        selected={selectedRound}
        onChange={setSelectedRound}
      />

      <Grid container spacing={3}>
        {myTeamId && (
          <Grid item xs={12} md={4}>
            <TournamentTeamCard team={myTeam} myTeamId={myTeamId} allMatches={allMatches} />
          </Grid>
        )}
        <Grid item xs={12} md={myTeamId ? 8 : 12}>
          <Stack spacing={1}>
            {roundMatches.length === 0 && (
              <Typography sx={{ color: 'grey.500', textAlign: 'center', py: 4 }}>
                No hay partidos en esta ronda
              </Typography>
            )}
            {roundMatches.map((match) => (
              <MatchCard key={match._id} match={match} myTeamId={myTeamId} />
            ))}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  )
}

export default TournamentGeneral
