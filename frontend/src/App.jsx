import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, createTheme, CssBaseline, Container } from '@mui/material'
import ErrorDisplay from './components/ErrorDisplay'
import ProtectedRoute from './components/ProtectedRoute'
import { OnlineProvider } from './contexts/OnlineContext'
import PullToRefresh from './components/layout/PullToRefresh'
import HomePage from './pages/HomePage'
import Login from './pages/Login'
import Register from './pages/Register'
import Tournaments from './pages/Tournaments'
import CreateTournament from './pages/CreateTournament'
import Teams from './pages/Teams'
import Team from './pages/Team'
import Profile from './pages/Profile'
import Config from './pages/Config'
import TournamentPage from './pages/TournamentPage'
import MatchDetailPage from './pages/MatchDetailPage'
import ExploreTournaments from './pages/ExploreTournaments'
import InscriptionPage from './pages/InscriptionPage'
import TournamentApplicationsPage from './pages/TournamentApplicationsPage'
import TournamentFieldsPage from './pages/TournamentFieldsPage'
import PlaceholderPage from './pages/PlaceholderPage'

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00e676',
    },
    secondary: {
      main: '#ff6d00',
    },
    background: {
      default: '#0a0a0a',
      paper: '#121212',
    },
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
  },
})

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        {/* OnlineProvider detecta online/offline y expone el estado global */}
        <OnlineProvider>
          <PullToRefresh>
            <Routes>
              <Route index element={<HomePage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Rutas públicas */}
              <Route path="/torneos" element={<ExploreTournaments />} />
              <Route path="/tournament/:id" element={<TournamentPage />} />
              <Route path="/user/:userId" element={<Profile />} />
              <Route path="/terminos" element={<PlaceholderPage title="Términos" />} />
              <Route path="/privacidad" element={<PlaceholderPage title="Privacidad" />} />
              <Route path="/contacto" element={<PlaceholderPage title="Contacto" />} />

              {/* Rutas protegidas que requieren autenticación */}
              <Route path="/profile" element={<ProtectedRoute><Navigate to="/dashboard/profile" replace /></ProtectedRoute>} />
              <Route path="/config" element={<ProtectedRoute><Navigate to="/dashboard/config" replace /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><Navigate to="/dashboard/tournaments" replace /></ProtectedRoute>} />
              <Route path="/dashboard/tournaments" element={<ProtectedRoute><Tournaments /></ProtectedRoute>} />
              <Route path="/dashboard/tournaments/create" element={<ProtectedRoute><CreateTournament /></ProtectedRoute>} />
              <Route path="/dashboard/teams" element={<ProtectedRoute><Teams /></ProtectedRoute>} />
              <Route path="/dashboard/teams/:id" element={<ProtectedRoute><Team /></ProtectedRoute>} />
              <Route path="/dashboard/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/dashboard/config" element={<ProtectedRoute><Config /></ProtectedRoute>} />
              <Route path="/torneos/:id/inscripcion" element={<ProtectedRoute><InscriptionPage /></ProtectedRoute>} />
              <Route path="/torneos/:id/solicitudes" element={<ProtectedRoute><TournamentApplicationsPage /></ProtectedRoute>} />
              <Route path="/torneos/:id/canchas" element={<ProtectedRoute><TournamentFieldsPage /></ProtectedRoute>} />
              <Route path="/match/:id" element={<ProtectedRoute><MatchDetailPage /></ProtectedRoute>} />
              <Route path="/team/:id" element={<ProtectedRoute><Team /></ProtectedRoute>} />

              <Route path="*" element={<Container maxWidth="md"><ErrorDisplay type="PAGE_NOT_FOUND" size="lg" /></Container>} />
            </Routes>
          </PullToRefresh>
        </OnlineProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
