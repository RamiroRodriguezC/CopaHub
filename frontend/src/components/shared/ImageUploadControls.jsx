import { useState, useRef } from 'react'
import { Stack, Button, TextField, Typography } from '@mui/material'
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera'
import LinkIcon from '@mui/icons-material/Link'
import DeleteIcon from '@mui/icons-material/Delete'
import { processImageFile } from '../../utils/imageUtils'

/**
 * Controles reutilizables para subir una imagen (con compresión client-side),
 * pegar un enlace opcional o quitar la imagen actual.
 */
export default function ImageUploadControls({
  value = '',
  onChange,
  onError,
  uploadLabel = 'Subir imagen',
  removeLabel = 'Quitar',
  urlPlaceholder = 'https://ejemplo.com/imagen.png',
  helperText = 'Formatos recomendados: JPG, PNG o WebP. Se optimiza automáticamente.',
  disabled = false,
}) {
  const fileInputRef = useRef(null)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [tempUrl, setTempUrl] = useState('')

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    onError?.('')
    try {
      const compressedDataUrl = await processImageFile(file)
      onChange(compressedDataUrl)
      setShowUrlInput(false)
      setTempUrl('')
    } catch (err) {
      onError?.(err.message || 'Error al procesar la imagen seleccionada')
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleApplyUrl = () => {
    if (!tempUrl.trim()) return
    onChange(tempUrl.trim())
    setTempUrl('')
    setShowUrlInput(false)
  }

  const handleRemove = () => {
    onChange('')
    setShowUrlInput(false)
    setTempUrl('')
  }

  return (
    <Stack spacing={1} sx={{ flexGrow: 1 }}>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ gap: 1 }}>
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
          disabled={disabled}
        />
        <Button
          variant="outlined"
          size="small"
          startIcon={<PhotoCameraIcon />}
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {uploadLabel}
        </Button>

        <Button
          variant="text"
          size="small"
          startIcon={<LinkIcon />}
          onClick={() => setShowUrlInput((v) => !v)}
          disabled={disabled}
          sx={{ textTransform: 'none', color: 'grey.300' }}
        >
          Pegar enlace
        </Button>

        {value && (
          <Button
            variant="text"
            color="error"
            size="small"
            startIcon={<DeleteIcon />}
            onClick={handleRemove}
            disabled={disabled}
            sx={{ textTransform: 'none' }}
          >
            {removeLabel}
          </Button>
        )}
      </Stack>

      {showUrlInput && (
        <Stack direction="row" spacing={1} sx={{ mt: 1, maxWidth: 450 }}>
          <TextField
            size="small"
            placeholder={urlPlaceholder}
            value={tempUrl}
            onChange={(e) => setTempUrl(e.target.value)}
            disabled={disabled}
            fullWidth
            sx={{ '& .MuiInputBase-input': { fontSize: '0.875rem' } }}
          />
          <Button
            variant="contained"
            size="small"
            onClick={handleApplyUrl}
            disabled={disabled || !tempUrl.trim()}
            sx={{ textTransform: 'none' }}
          >
            Aplicar
          </Button>
        </Stack>
      )}

      {helperText && (
        <Typography variant="caption" color="grey.500">
          {helperText}
        </Typography>
      )}
    </Stack>
  )
}
