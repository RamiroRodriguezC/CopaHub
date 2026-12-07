import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container, Typography, Box, TextField, Button,
  FormControl, FormLabel, FormControlLabel, Checkbox, Select, MenuItem, Alert,
  Card, Stack, Grid,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import Navbar from '../components/layout/Navbar'
import { useAuth } from '../hooks/useAuth'
import { useSports } from '../hooks/useSportsConfig'
import { createTournament, putTournament } from '../data/tournaments'

const StyledCard = styled(Card)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: 'auto',
  [theme.breakpoints.up('sm')]: {
    maxWidth: '700px',
  },
}))

const FORMATS = [
  { value: 'ROUND_ROBIN', label: 'Todos contra todos (Liga - Recomendado)' },
  { value: 'SINGLE_ELIMINATION', label: 'Eliminación Simple' },
  { value: 'DOUBLE_ELIMINATION', label: 'Doble Eliminación' },
  { value: 'SWISS', label: 'Suizo' },
]

function CreateTournament() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const sports = useSports()
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    sportConfigId: '',
    format: 'ROUND_ROBIN',
    isOnline: false,
    city: '',
    country: '',
    maxRegistrations: '',
    startDate: '',
    endDate: '',
    entryFee: '',
    prizes: '',
    contactMail: '',
    contactPhone: '',
    registrationCloseAt: '',
    manifestInstructions: '',
    manifestDigitalDoc: false,
    manifestPhysicalDoc: false,
  })

  const [fieldErrors, setFieldErrors] = useState({})

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => ({ ...prev, [field]: false }))
  }

  const validate = () => {
    const errs = {}
    const title = form.title.trim()
    if (!title) errs.title = 'El título es requerido'
    else if (title.length < 3) errs.title = 'El título debe tener al menos 3 caracteres'
    else if (title.length > 100) errs.title = 'El título no puede superar los 100 caracteres'

    if (form.description.trim().length > 1000) errs.description = 'La descripción no puede superar los 1000 caracteres'
    if (form.city.trim().length > 80) errs.city = 'La ciudad no puede superar los 80 caracteres'
    if (form.country.trim().length > 80) errs.country = 'El país no puede superar los 80 caracteres'
    if (form.prizes.trim().length > 300) errs.prizes = 'Los premios no pueden superar los 300 caracteres'
    if (form.manifestInstructions.trim().length > 500) errs.manifestInstructions = 'Las instrucciones no pueden superar los 500 caracteres'

    if (!form.sportConfigId) errs.sportConfigId = 'Seleccioná un deporte'

    if (form.startDate && form.endDate && new Date(form.startDate) > new Date(form.endDate)) {
      errs.endDate = 'La fecha de fin debe ser posterior o igual al inicio'
    }
    if (form.registrationCloseAt && form.startDate && new Date(form.registrationCloseAt) > new Date(form.startDate)) {
      errs.registrationCloseAt = 'El cierre de inscripción no puede ser posterior al inicio'
    } else if (form.registrationCloseAt && form.endDate && new Date(form.registrationCloseAt) > new Date(form.endDate)) {
      errs.registrationCloseAt = 'El cierre de inscripción no puede ser posterior al fin del torneo'
    }

    if (form.maxRegistrations !== '') {
      const maxReg = Number(form.maxRegistrations)
      if (!Number.isInteger(maxReg) || maxReg < 0) {
        errs.maxRegistrations = 'El cupo debe ser un número entero mayor o igual a 0'
      } else if (maxReg === 1) {
        errs.maxRegistrations = 'El cupo debe ser 0 (sin límite) o al menos 2 participantes'
      }
    }

    if (form.entryFee !== '') {
      const fee = Number(form.entryFee)
      if (!Number.isFinite(fee) || fee < 0) {
        errs.entryFee = 'El costo de inscripción no puede ser negativo'
      }
    }

    if (form.contactMail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactMail.trim())) {
      errs.contactMail = 'Ingresá un email válido'
    }

    if (form.contactPhone.trim() && !/^\d{6,20}$/.test(form.contactPhone.trim())) {
      errs.contactPhone = 'El teléfono debe contener solo números (entre 6 y 20 dígitos)'
    }

    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    if (!user) return

    setLoading(true)
    setError(null)

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        sportConfigId: form.sportConfigId,
        organizerId: user._id,
        rules: { format: form.format },
        location: { city: form.city.trim(), country: form.country.trim() },
        startDate: form.startDate || undefined,
        endDate: form.endDate || undefined,
        entryFee: form.entryFee ? Number(form.entryFee) : 0,
        prizes: form.prizes.trim(),
        contactMail: form.contactMail.trim(),
        contactPhone: form.contactPhone.trim(),
        maxRegistrations: form.maxRegistrations ? Number(form.maxRegistrations) : 0,
        registrationCloseAt: form.registrationCloseAt || undefined,
        manifestInscripcion: {
          instructions: form.manifestInstructions.trim(),
          requiresDigitalDoc: form.manifestDigitalDoc,
          requiresPhysicalDoc: form.manifestPhysicalDoc,
        },
      }

      const tournament = await createTournament(payload)
      await putTournament(tournament)
      navigate(`/tournament/${tournament._id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <Container>
        <Stack spacing={2} sx={{ mt: { xs: 3, sm: 4, md: 6 }, mb: { xs: 2.5, sm: 3, md: 4 } }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              textAlign: 'center',
              fontWeight: 800,
              fontSize: { xs: '1.5rem', sm: '1.9rem', md: '2.4rem' },
              letterSpacing: -0.5,
            }}
          >
            Crear Torneo
          </Typography>

          <StyledCard variant="outlined" component="form" onSubmit={handleSubmit}>
            {error && <Alert severity="error">{error}</Alert>}

            <Typography variant="h6">Información básica</Typography>

            <FormControl>
              <FormLabel>Título</FormLabel>
              <TextField
                value={form.title}
                onChange={handleChange('title')}
                error={!!fieldErrors.title}
                helperText={fieldErrors.title || `${form.title.length} / 100 caracteres`}
                inputProps={{ maxLength: 100 }}
                placeholder="Nombre del torneo"
                fullWidth
                variant="outlined"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Descripción</FormLabel>
              <TextField
                value={form.description}
                onChange={handleChange('description')}
                error={!!fieldErrors.description}
                helperText={fieldErrors.description || `${form.description.length} / 1000 caracteres`}
                inputProps={{ maxLength: 1000 }}
                placeholder="Descripción del torneo"
                fullWidth
                multiline
                rows={3}
                variant="outlined"
              />
            </FormControl>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Deporte</FormLabel>
                  <Select
                    value={form.sportConfigId}
                    onChange={handleChange('sportConfigId')}
                    error={!!fieldErrors.sportConfigId}
                    displayEmpty
                  >
                    <MenuItem value="" disabled>Seleccioná un deporte</MenuItem>
                    {sports.map((s) => (
                      <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>
                    ))}
                  </Select>
                  {fieldErrors.sportConfigId && (
                    <Typography variant="caption" color="error">{fieldErrors.sportConfigId}</Typography>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Formato</FormLabel>
                  <Select value={form.format} onChange={handleChange('format')}>
                    {FORMATS.map((f) => (
                      <MenuItem key={f.value} value={f.value}>{f.label}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Typography variant="h6" sx={{ mt: 2 }}>Ubicación</Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Ciudad</FormLabel>
                  <TextField
                    value={form.city}
                    onChange={handleChange('city')}
                    error={!!fieldErrors.city}
                    helperText={fieldErrors.city}
                    inputProps={{ maxLength: 80 }}
                    placeholder="Ciudad"
                    fullWidth
                    variant="outlined"
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>País</FormLabel>
                  <TextField
                    value={form.country}
                    onChange={handleChange('country')}
                    error={!!fieldErrors.country}
                    helperText={fieldErrors.country}
                    inputProps={{ maxLength: 80 }}
                    placeholder="País"
                    fullWidth
                    variant="outlined"
                  />
                </FormControl>
              </Grid>
            </Grid>

            <Typography variant="h6" sx={{ mt: 2 }}>Fechas</Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Fecha de inicio</FormLabel>
                  <TextField
                    value={form.startDate}
                    onChange={handleChange('startDate')}
                    type="date"
                    fullWidth
                    variant="outlined"
                    InputLabelProps={{ shrink: true }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Fecha de fin</FormLabel>
                  <TextField
                    value={form.endDate}
                    onChange={handleChange('endDate')}
                    type="date"
                    fullWidth
                    variant="outlined"
                    InputLabelProps={{ shrink: true }}
                    error={!!fieldErrors.endDate}
                    helperText={fieldErrors.endDate}
                  />
                </FormControl>
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Cierre de inscripción</FormLabel>
                  <TextField
                    value={form.registrationCloseAt}
                    onChange={handleChange('registrationCloseAt')}
                    type="date"
                    fullWidth
                    variant="outlined"
                    InputLabelProps={{ shrink: true }}
                    error={!!fieldErrors.registrationCloseAt}
                    helperText={fieldErrors.registrationCloseAt}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Cupo máximo</FormLabel>
                  <TextField
                    value={form.maxRegistrations}
                    onChange={handleChange('maxRegistrations')}
                    type="number"
                    inputProps={{ min: 0, step: 1 }}
                    error={!!fieldErrors.maxRegistrations}
                    helperText={fieldErrors.maxRegistrations}
                    placeholder="0 = sin límite (mín. 2)"
                    fullWidth
                    variant="outlined"
                  />
                </FormControl>
              </Grid>
            </Grid>

            <Typography variant="h6" sx={{ mt: 2 }}>Contacto</Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Email de contacto</FormLabel>
                  <TextField
                    value={form.contactMail}
                    onChange={handleChange('contactMail')}
                    placeholder="email@ejemplo.com"
                    type="email"
                    inputProps={{ maxLength: 120 }}
                    error={!!fieldErrors.contactMail}
                    helperText={fieldErrors.contactMail}
                    fullWidth
                    variant="outlined"
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Teléfono</FormLabel>
                  <TextField
                    value={form.contactPhone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '')
                      setForm((prev) => ({ ...prev, contactPhone: digits }))
                      setFieldErrors((prev) => ({ ...prev, contactPhone: false }))
                    }}
                    inputProps={{ maxLength: 20, inputMode: 'numeric' }}
                    error={!!fieldErrors.contactPhone}
                    helperText={fieldErrors.contactPhone}
                    placeholder="Solo números (ej: 5491112345678)"
                    fullWidth
                    variant="outlined"
                  />
                </FormControl>
              </Grid>
            </Grid>

            <Typography variant="h6" sx={{ mt: 2 }}>Requisitos de inscripción</Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={<Checkbox checked={form.manifestDigitalDoc} onChange={handleChange('manifestDigitalDoc')} />}
                  label="Requiere documentación digital"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={<Checkbox checked={form.manifestPhysicalDoc} onChange={handleChange('manifestPhysicalDoc')} />}
                  label="Requiere documentación física"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <FormLabel>Instrucciones para quienes se inscriban</FormLabel>
                  <TextField
                    value={form.manifestInstructions}
                    onChange={handleChange('manifestInstructions')}
                    error={!!fieldErrors.manifestInstructions}
                    helperText={fieldErrors.manifestInstructions || `${form.manifestInstructions.length} / 500 caracteres`}
                    inputProps={{ maxLength: 500 }}
                    placeholder="Ej: completar ficha médica, llevar DNI, etc."
                    fullWidth
                    multiline
                    rows={3}
                    variant="outlined"
                  />
                </FormControl>
              </Grid>
            </Grid>

            <Typography variant="h6" sx={{ mt: 2 }}>Extras</Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Costo de inscripción</FormLabel>
                  <TextField
                    value={form.entryFee}
                    onChange={handleChange('entryFee')}
                    type="number"
                    inputProps={{ min: 0, step: 'any' }}
                    error={!!fieldErrors.entryFee}
                    helperText={fieldErrors.entryFee}
                    placeholder="0 = gratuito"
                    fullWidth
                    variant="outlined"
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormLabel>Premios</FormLabel>
                  <TextField
                    value={form.prizes}
                    onChange={handleChange('prizes')}
                    error={!!fieldErrors.prizes}
                    helperText={fieldErrors.prizes}
                    inputProps={{ maxLength: 300 }}
                    placeholder="Descripción de premios"
                    fullWidth
                    variant="outlined"
                  />
                </FormControl>
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
              <Button onClick={() => navigate('/dashboard/tournaments')} variant="outlined">
                Cancelar
              </Button>
              <Button type="submit" variant="contained" color="primary" disabled={loading}>
                {loading ? 'Creando…' : 'Crear Torneo'}
              </Button>
            </Box>
          </StyledCard>
        </Stack>
      </Container>
    </Box>
  )
}

export default CreateTournament
