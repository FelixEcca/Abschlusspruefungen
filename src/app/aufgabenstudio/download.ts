export function downloadStudioFile(
  filename: string,
  source: string,
  type: string,
) {
  const url = URL.createObjectURL(new Blob([source], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
