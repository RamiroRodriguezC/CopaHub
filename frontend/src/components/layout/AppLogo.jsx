import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

export function CupIcon({ size = 26, sx = {} }) {
  return (
    <Box
      component="svg"
      viewBox="56 68 400 380"
      sx={{
        width: size,
        height: size,
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        ...sx,
      }}
    >
      <defs>
        <linearGradient id="appLogoCopaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FFA3" />
          <stop offset="50%" stopColor="#00E676" />
          <stop offset="100%" stopColor="#00B048" />
        </linearGradient>
        <linearGradient id="appLogoHandleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FFA3" />
          <stop offset="100%" stopColor="#00A040" />
        </linearGradient>
        <linearGradient id="appLogoLusterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
        </linearGradient>
        <linearGradient id="appLogoGoldStar" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CCFFE6" />
        </linearGradient>
      </defs>

      <g>
        {/* Left Handle */}
        <path
          d="M 162 136 C 96 136 74 176 74 218 C 74 270 114 300 170 302 L 170 268 C 134 266 110 246 110 218 C 110 186 126 168 162 168 Z"
          fill="url(#appLogoHandleGrad)"
        />
        {/* Right Handle */}
        <path
          d="M 350 136 C 416 136 438 176 438 218 C 438 270 398 300 342 302 L 342 268 C 378 266 402 246 402 218 C 402 186 386 168 350 168 Z"
          fill="url(#appLogoHandleGrad)"
        />
        {/* Base Pedestal Bottom */}
        <rect x="172" y="402" width="168" height="28" rx="14" fill="url(#appLogoCopaGrad)" />
        {/* Base Pedestal Top */}
        <path d="M 200 368 L 312 368 L 302 402 L 210 402 Z" fill="url(#appLogoCopaGrad)" />
        {/* Stem */}
        <path d="M 238 298 L 274 298 L 268 368 L 244 368 Z" fill="url(#appLogoCopaGrad)" />
        {/* Stem Collar Ring */}
        <rect x="228" y="324" width="56" height="12" rx="6" fill="#00FFA3" />
        {/* Chalice Bowl */}
        <path
          d="M 156 100 L 356 100 C 356 100 358 210 318 262 C 284 302 256 306 256 306 C 256 306 228 302 194 262 C 154 210 156 100 156 100 Z"
          fill="url(#appLogoCopaGrad)"
        />
        {/* Chalice Luster */}
        <path
          d="M 156 100 L 256 100 C 256 100 256 306 256 306 C 228 302 194 262 194 262 C 154 210 156 100 156 100 Z"
          fill="url(#appLogoLusterGrad)"
        />
        {/* Top Rim */}
        <rect x="144" y="86" width="224" height="22" rx="11" fill="#00FFA3" />
        {/* Star */}
        <path
          d="M 256 148 L 264.5 168.5 L 286.5 168.5 L 269 181 L 275.5 201.5 L 256 189 L 236.5 201.5 L 243 181 L 225.5 168.5 L 247.5 168.5 Z"
          fill="url(#appLogoGoldStar)"
        />
      </g>
    </Box>
  )
}

function AppLogo({ size = 28, showText = true, sx = {} }) {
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

export default AppLogo
