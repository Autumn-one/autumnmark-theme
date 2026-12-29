type Point = readonly [number, number]

// Clip in artwork coordinates so the same reflection survives cropping, rotation and shattering.
export function reflection(
  c: CanvasRenderingContext2D,
  surface: Path2D,
  [x, y]: Point,
  [u, v]: Point,
  center: number,
  shade: string,
  highlight: string
) {
  const dx = u - x
  const dy = v - y
  const startX = x + center * dx
  const startY = y + center * dy
  const a = .42 * dx + .28 * dy
  const b = .42 * dy - .28 * dx
  const shine = c.createLinearGradient(startX - a, startY - b, startX + a, startY + b)
  shine.addColorStop(0, 'transparent')
  shine.addColorStop(.22, shade)
  shine.addColorStop(.39, 'transparent')
  shine.addColorStop(.48, highlight)
  shine.addColorStop(.51, '#ffffffeb')
  shine.addColorStop(.54, highlight)
  shine.addColorStop(.64, 'transparent')
  shine.addColorStop(.79, shade)
  shine.addColorStop(1, 'transparent')
  c.save()
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = shine
  c.fill(surface)
  c.restore()
}
