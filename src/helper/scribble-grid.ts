// Karierte Hilfslinien für Scribble-Flächen (wie Rechenpapier, ca. 5 mm).
// Nur für die Anzeige: Exporte an die KI bleiben ohne Raster, damit Linien
// nicht als Schrift gelesen werden.

export const SCRIBBLE_GRID_CSS_PX = 20

export function drawScribbleGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dpr: number,
) {
  const step = SCRIBBLE_GRID_CSS_PX * dpr
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.lineWidth = Math.max(1, dpr * 0.75)
  ctx.strokeStyle = '#dbe4f0'
  ctx.globalAlpha = 1
  ctx.beginPath()
  // Halbe Pixel für scharfe 1-px-Linien.
  for (let x = step; x < width; x += step) {
    const px = Math.round(x) + 0.5
    ctx.moveTo(px, 0)
    ctx.lineTo(px, height)
  }
  for (let y = step; y < height; y += step) {
    const py = Math.round(y) + 0.5
    ctx.moveTo(0, py)
    ctx.lineTo(width, py)
  }
  ctx.stroke()
  ctx.restore()
}
