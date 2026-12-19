// Verkleinert ein Foto für den KI-Upload (JPEG, weißer Hintergrund).
// Handschriftliche Rechenwege brauchen etwas mehr Auflösung als Chatbilder.

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () =>
      reject(new Error('Datei konnte nicht gelesen werden.'))
    reader.readAsDataURL(file)
  })
}

export async function prepareImageForUpload(
  file: File,
  {
    maxEdge = 2000,
    quality = 0.85,
  }: { maxEdge?: number; quality?: number } = {},
) {
  const original = await readFileAsDataUrl(file)

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = () =>
        reject(new Error('Bild konnte nicht geladen werden.'))
      element.src = original
    })

    const scale = Math.min(1, maxEdge / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))

    const context = canvas.getContext('2d')
    if (!context) return original

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    return canvas.toDataURL('image/jpeg', quality)
  } catch {
    return original
  }
}
