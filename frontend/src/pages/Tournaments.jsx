import { useEffect } from 'react'
import { Container, Typography, Stack, Button, Box } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import AddIcon from '@mui/icons-material/Add'
import Navbar from '../components/layout/Navbar'
import TournamentCard from '../components/tournament/TournamentCard'
import { useAuth } from '../hooks/useAuth'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { useTournamentsByUser } from '../hooks/useTournaments'

function Tournaments() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { refreshEnvironment } = useOnlineStatus()
  const tournaments = useTournamentsByUser(user?._id)

  useEffect(() => {
    refreshEnvironment?.()
  }, [refreshEnvironment])

  if (!user) return null

  return (
    <>
      <Navbar />
      <Container sx={{ pb: 8 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mt: { xs: 3, sm: 4, md: 6 },
            mb: { xs: 2.5, sm: 3, md: 4 },
            flexWrap: 'wrap',
            gap: 1.5,
          }}
        >
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 800,
              fontSize: { xs: '1.5rem', sm: '1.9rem', md: '2.4rem' },
              letterSpacing: -0.5,
            }}
          >
            Mis Torneos
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => navigate('/dashboard/tournaments/create')}
            sx={{
              fontWeight: 700,
              borderRadius: 2,
              whiteSpace: 'nowrap',
              py: { xs: 0.8, sm: 1 },
              px: { xs: 1.5, sm: 2 },
              fontSize: { xs: '0.82rem', sm: '0.875rem' },
            }}
          >
            Crear Torneo
          </Button>
        </Box>
        <Stack spacing={2} useFlexGap>
          {tournaments.map((t) => (
            <TournamentCard key={t._id} tournament={t} />
          ))}
          {tournaments.length === 0 && (
            <Typography variant="body1" color="grey.500" sx={{ textAlign: 'center', mt: 4 }}>
              No tenés torneos aún
            </Typography>
          )}
        </Stack>
      </Container>
    </>
  )
}

export default Tournaments
