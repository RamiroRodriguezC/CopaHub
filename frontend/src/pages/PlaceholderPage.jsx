import { Box, Container, Button } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import AuthNavbar from '../components/layout/AuthNavbar'
import Footer from '../components/layout/Footer'
import UnderConstruction from '../components/UnderConstruction'

export default function PlaceholderPage({ title = 'Página' }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#0a0a0a' }}>
      <AuthNavbar />
      <Container
        maxWidth="md"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 6,
        }}
      >
        <UnderConstruction
          feature={title}
          status="development"
          message="Esta página está en construcción."
          size="lg"
        />
        <Button
          component={RouterLink}
          to="/"
          variant="outlined"
          color="primary"
          startIcon={<ArrowBackIcon />}
          sx={{ mt: 2, textTransform: 'none', fontWeight: 600 }}
        >
          Volver al inicio
        </Button>
      </Container>
      <Footer />
    </Box>
  )
}
