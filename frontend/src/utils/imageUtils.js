/**
 * Comprime y redimensiona una imagen en el cliente (máx. 400x400 px)
 * devolviendo un Data URL JPEG liviano listo para guardar/enviar.
 *
 * @param {File} file
 * @param {Object} [options]
 * @param {number} [options.maxDim=400]
 * @param {number} [options.quality=0.85]
 * @returns {Promise<string>}
 */
export function processImageFile(file, { maxDim = 400, quality = 0.85 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('El archivo seleccionado no es una imagen válida.'))
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        let { width, height } = img
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width)
            width = maxDim
          } else {
            width = Math.round((width * maxDim) / height)
            height = maxDim
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = () => reject(new Error('Error al decodificar la imagen.'))
      img.src = e.target.result
    }
    reader.onerror = () => reject(new Error('Error al leer el archivo.'))
    reader.readAsDataURL(file)
  })
}
