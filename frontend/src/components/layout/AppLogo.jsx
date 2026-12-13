import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import logoCup from '../../assets/logo-cup.svg'

// Logo solo (copa SVG), para usar cuando no se necesita el texto de la marca.
export function CupIcon({ size = 26, sx = {} }) {
  return (
    <Box
      component="img"
      src={logoCup}
      alt="CopaHub"
      sx={{
        width: size,
        height: size,
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        objectFit: 'contain',
        ...sx,
      }}
    />
  )
}

// Logo completo (copa + nombre "CopaHub"), para el navbar, login y registro.
export default function AppLogo({ size = 28, showText = true, sx = {} }) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.2, ...sx }}>
      <CupIcon size={size} />
      {showText && (
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, letterSpacing: 1, color: '#00e676', lineHeight: 1 }}
        >
          CopaHub
        </Typography>
      )}
    </Box>
  )
}
