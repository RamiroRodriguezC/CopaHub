import { useState, useEffect, useMemo } from 'react'
import {
  Paper, Box, Typography, Stack, TextField, Button,
  Chip, Alert, CircularProgress, Divider,
} from '@mui/material'
import CheckIcon from '@mui/icons-material/Check'
import SaveIcon from '@mui/icons-material/Save'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer'
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball'
import SportsHandballIcon from '@mui/icons-material/SportsHandball'
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter'

import { useSports } from '../../hooks/useSportsConfig'
import { syncSports } from '../../data/sportsConfig'
import { updateUserProfile } from '../../data/users'
import UserAvatar from '../shared/UserAvatar'
import ImageUploadControls from '../shared/ImageUploadControls'

// Formateo amigable de nombres de deportes
function formatSportName(name = '') {
  const map = {
    FUTBOL_7: 'Fútbol 7',
    FUTBOL_5: 'Fútbol 5',
    FUTBOL_11: 'Fútbol 11',
    BASQUETBALL: 'Básquet',
    HANDBALL: 'Handball',
    PADEL: 'Pádel',
    VOLEY: 'Vóley',
    TENIS: 'Tenis',
  }
  return map[name] || name.replace(/_/g, ' ')
}

// Icono correspondiente a cada disciplina
function getSportIcon(name = '') {
  if (name.includes('FUTBOL')) return <SportsSoccerIcon fontSize="small" />
  if (name.includes('BASQUET')) return <SportsBasketballIcon fontSize="small" />
  if (name.includes('HANDBALL')) return <SportsHandballIcon fontSize="small" />
  return <FitnessCenterIcon fontSize="small" />
}

export default function EditProfileCard({ user }) {
  const sports = useSports()

  // Sincronizar catálogo completo de deportes desde el backend
  useEffect(() => {
    syncSports()
  }, [])

  // Estados locales editables
  const [photoURL, setPhotoURL] = useState(user?.url_profile_photo || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [name, setName] = useState(user?.name || '')
  const [lastName, setLastName] = useState(user?.lastName || '')
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '')
  const [selectedSports, setSelectedSports] = useState(() =>
    (user?.sportsInterests || []).map((id) => (typeof id === 'object' ? id._id : String(id)))
  )

  // Estados de feedback y guardado
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Reiniciar estados cuando cambie el usuario base (si no se está editando activamente)
  useEffect(() => {
    if (user) {
      setPhotoURL(user.url_profile_photo || '')
      setBio(user.bio || '')
      setName(user.name || '')
      setLastName(user.lastName || '')
      setPhoneNumber(user.phoneNumber || '')
      setSelectedSports(
        (user.sportsInterests || []).map((id) => (typeof id === 'object' ? id._id : String(id)))
      )
    }
  }, [user?._id])

  // Detectar si hubo cambios respecto a los datos originales
  const isDirty = useMemo(() => {
    if (!user) return false
    const origPhoto = user.url_profile_photo || ''
    const origBio = user.bio || ''
    const origName = user.name || ''
    const origLastName = user.lastName || ''
    const origPhone = user.phoneNumber || ''
    const origSports = (user.sportsInterests || []).map((id) =>
      typeof id === 'object' ? id._id : String(id)
    ).sort()

    const currentSports = [...selectedSports].sort()
    const sportsChanged =
      origSports.length !== currentSports.length ||
      origSports.some((id, idx) => id !== currentSports[idx])

    return (
      photoURL !== origPhoto ||
      bio !== origBio ||
      name !== origName ||
      lastName !== origLastName ||
      phoneNumber !== origPhone ||
      sportsChanged
    )
  }, [user, photoURL, bio, name, lastName, phoneNumber, selectedSports])

  // Toggle de selección de deportes de interés
  const handleToggleSport = (sportId) => {
    const idStr = String(sportId)
    setSelectedSports((prev) =>
      prev.includes(idStr) ? prev.filter((id) => id !== idStr) : [...prev, idStr]
    )
  }

  // Descartar cambios y volver a los valores originales
  const handleReset = () => {
    if (!user) return
    setPhotoURL(user.url_profile_photo || '')
    setBio(user.bio || '')
    setName(user.name || '')
    setLastName(user.lastName || '')
    setPhoneNumber(user.phoneNumber || '')
    setSelectedSports(
      (user.sportsInterests || []).map((id) => (typeof id === 'object' ? id._id : String(id)))
    )
    setErrorMsg('')
  }

  // Guardar perfil en backend y sincronizar Dexie
  const handleSave = async () => {
    if (!user?._id) return
    if (!name.trim() || !lastName.trim()) {
      setErrorMsg('El nombre y el apellido son requeridos.')
      return
    }
    if (name.trim().length > 60 || lastName.trim().length > 60) {
      setErrorMsg('El nombre y el apellido no pueden superar los 60 caracteres.')
      return
    }
    if (phoneNumber.trim() && !/^\d{6,20}$/.test(phoneNumber.trim())) {
      setErrorMsg('El teléfono debe contener solo números (entre 6 y 20 dígitos).')
      return
    }

    setSaving(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      const payload = {
        name: name.trim(),
        lastName: lastName.trim(),
        phoneNumber: phoneNumber.trim(),
        url_profile_photo: photoURL.trim(),
        bio: bio.trim(),
        sportsInterests: selectedSports,
      }

      await updateUserProfile(user._id, payload)
      setSuccessMsg('¡Perfil actualizado con éxito!')
      setTimeout(() => setSuccessMsg(''), 4500)
    } catch (err) {
      setErrorMsg(err.message || 'Ocurrió un error al guardar el perfil.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 3.5 },
        bgcolor: '#1a1a1a',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
      }}
    >
      {/* Encabezado del módulo */}
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
        <AccountCircleIcon sx={{ fontSize: 26, color: 'primary.main' }} />
        <Typography variant="h6" fontWeight={700}>
          Editar Perfil
        </Typography>
      </Stack>
      <Typography variant="body2" color="grey.400" sx={{ mb: 3 }}>
        Personalizá tu foto, tu biografía y tus deportes de interés para tu perfil público en CopaHub.
      </Typography>

      {/* Alertas de Feedback */}
      {successMsg && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMsg('')}>
          {successMsg}
        </Alert>
      )}
      {errorMsg && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorMsg('')}>
          {errorMsg}
        </Alert>
      )}

      <Stack spacing={3.5}>
        {/* ── 1. FOTO DE PERFIL ── */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.300', mb: 1.5 }}>
            Foto de Perfil
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2.5}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
          >
            {/* Avatar preview grande */}
            <UserAvatar
              src={photoURL}
              name={`${name} ${lastName}`}
              size={80}
              sx={{
                border: '2px solid',
                borderColor: 'primary.main',
                boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
              }}
            />

            {/* Acciones de foto */}
            <ImageUploadControls
              value={photoURL}
              onChange={setPhotoURL}
              onError={setErrorMsg}
              uploadLabel="Subir foto"
              removeLabel="Quitar foto"
              urlPlaceholder="https://ejemplo.com/mifoto.jpg"
            />
          </Stack>
        </Box>

        <Divider sx={{ borderColor: 'divider' }} />

        {/* ── 2. BIOGRAFÍA ── */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.300', mb: 1 }}>
            Biografía
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            placeholder="Contá un poco sobre vos, tu estilo de juego, tu experiencia o tus equipos..."
            value={bio}
            onChange={(e) => {
              if (e.target.value.length <= 300) {
                setBio(e.target.value)
              }
            }}
            helperText={`${bio.length} / 300 caracteres`}
            FormHelperTextProps={{
              sx: { textAlign: 'right', color: 'grey.500' },
            }}
          />
        </Box>

        <Divider sx={{ borderColor: 'divider' }} />

        {/* ── 3. DEPORTES DE INTERÉS ── */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.300', mb: 0.5 }}>
            Deportes de Interés
          </Typography>
          <Typography variant="body2" color="grey.500" sx={{ mb: 2 }}>
            Seleccioná los deportes que practicás o te gustaría seguir. Aparecerán destacados en tu perfil.
          </Typography>

          {(!sports || sports.length === 0) ? (
            <Stack direction="row" spacing={1} alignItems="center">
              <CircularProgress size={18} color="primary" />
              <Typography variant="body2" color="grey.500">
                Cargando disciplinas deportivas...
              </Typography>
            </Stack>
          ) : (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ gap: 1 }}>
              {sports.map((sport) => {
                const isSelected = selectedSports.includes(String(sport._id))
                return (
                  <Chip
                    key={sport._id}
                    icon={isSelected ? <CheckIcon /> : getSportIcon(sport.name)}
                    label={formatSportName(sport.name)}
                    clickable
                    color={isSelected ? 'primary' : 'default'}
                    variant={isSelected ? 'filled' : 'outlined'}
                    onClick={() => handleToggleSport(sport._id)}
                    sx={{
                      fontWeight: 600,
                      px: 0.5,
                      py: 2,
                      fontSize: '0.85rem',
                      borderColor: isSelected ? 'primary.main' : 'divider',
                      color: isSelected ? '#000' : 'grey.300',
                      bgcolor: isSelected ? 'primary.main' : 'transparent',
                      '&:hover': {
                        bgcolor: isSelected ? 'primary.light' : 'rgba(255,255,255,0.06)',
                      },
                      transition: 'all 0.15s ease-in-out',
                    }}
                  />
                )
              })}
            </Stack>
          )}
        </Box>

        <Divider sx={{ borderColor: 'divider' }} />

        {/* ── 4. DATOS PERSONALES (NOMBRE, APELLIDO Y TELÉFONO) ── */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.300', mb: 1.5 }}>
            Datos Personales
          </Typography>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Nombre"
                fullWidth
                size="small"
                value={name}
                onChange={(e) => setName(e.target.value)}
                inputProps={{ maxLength: 60 }}
                required
              />
              <TextField
                label="Apellido"
                fullWidth
                size="small"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                inputProps={{ maxLength: 60 }}
                required
              />
            </Stack>

            <TextField
              label="Teléfono de contacto (opcional)"
              fullWidth
              size="small"
              placeholder="Solo números (ej: 5491112345678)"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
              inputProps={{ maxLength: 20, inputMode: 'numeric' }}
            />
          </Stack>
        </Box>

        {/* ── BOTONES DE ACCIÓN ── */}
        <Stack
          direction="row"
          spacing={2}
          justifyContent="flex-end"
          sx={{ pt: 1 }}
        >
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<RestartAltIcon />}
            onClick={handleReset}
            disabled={!isDirty || saving}
            sx={{ textTransform: 'none', fontWeight: 600, color: 'grey.400' }}
          >
            Descartar
          </Button>

          <Button
            variant="contained"
            color="primary"
            startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
            onClick={handleSave}
            disabled={!isDirty || saving}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              px: 3,
              color: '#000',
              boxShadow: isDirty ? '0 4px 12px rgba(0, 230, 118, 0.3)' : 'none',
            }}
          >
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
