import { api, clamp, ease, noise, tau, type Pen } from './api'
import { foam, glow, gold, oval, pearl, ribbon } from './ink'
import { effects } from './techniques'

export const qinglong = api.layer === 'interaction' || api.layer === 'gallery' ? new Image() : undefined
if (qinglong) qinglong.src = api.media['qinglong.webp']

// Keep the mask off the scene canvas so the water and petals show through the trailing edge.
let mask: OffscreenCanvasRenderingContext2D | null = null

function emergingBody(image: HTMLImageElement, span: number) {
  if (span >= 1) return image
  mask ??= new OffscreenCanvas(960, 960).getContext('2d')
  if (!mask) return image
  const size = mask.canvas.width
  const edge = (1 - span) * 1.12
  // The gap between the chin and tail lies on the positive x axis.
  const wash = mask.createConicGradient(0, size / 2, size / 2)
  wash.addColorStop(clamp(edge - .12), 'transparent')
  wash.addColorStop(clamp(edge), '#fff')
  mask.globalCompositeOperation = 'copy'
  mask.drawImage(image, 0, 0, size, size)
  mask.globalCompositeOperation = 'destination-in'
  mask.fillStyle = wash
  mask.fillRect(0, 0, size, size)
  return mask.canvas
}

function spray(c: Pen, t: number, angle: number, span: number) {
  const alpha = c.globalAlpha
  c.save()
  for (let i = 0; i < 44; i++) {
    const u = (noise(i + 14) + t * 3.7) % 1
    const a = angle - tau * span * noise(i + 35)
    const radius = 94 + 13 * noise(i) + u * 14
    const tangent = u * (12 + 28 * noise(i + 21))
    const x = radius * Math.cos(a) - tangent * Math.sin(a)
    const y = radius * Math.sin(a) + tangent * Math.cos(a) + 20 * u * u
    const r = .42 + .94 * noise(i + 1)
    c.globalAlpha = alpha * Math.sin(u * Math.PI) * .8
    oval(c, x, y, r, r, '#a6f3eb9e', '#186b8288', .25)
    oval(c, x - .27 * r, y - .35 * r, r * .4, r * .35, pearl)
  }
  c.restore()
}

export function azureDragon(c: Pen, t: number) {
  if (!qinglong?.naturalWidth || t <= 0 || t >= 1) return
  const approach = (1 - clamp(t / .42)) ** 2
  const dive = clamp((t - .68) / .32) ** 2
  const span = 1 - approach - dive
  // At 1.40 s the dragon faces forward, leaving the blade clear of its whiskers.
  const angle = (t - 1400 / effects.clockwise[0]) * .83 - tau * approach + 1.8 * dive
  const size = ease(t * 3.1) * (1 - .48 * dive)
  c.save()
  c.scale(size, size)
  spray(c, t, angle, span)
  c.rotate(angle)
  c.drawImage(emergingBody(qinglong, span), -108.5, -108.5, 217, 217)
  const crest = -span * tau
  ribbon(c, crest, 1.45, 94, 6 * (1 - span), '#75e8e898')
  ribbon(c, crest, 1.22, 93, 2 * (1 - span), pearl)
  glow(c, 91 * Math.cos(crest), 91 * Math.sin(crest), 18 * (1 - span), foam)
  const glint = 5 * Math.sin(Math.PI * clamp((t - .34) / .25))
  glow(c, 67.5, -44.6, glint, gold)
  glow(c, 91.2, -44.5, glint * .76, gold)
  c.restore()
}
