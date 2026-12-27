import { frost, glow, pulse, seed, star, tau, type Pen } from './ink'

// Blur a reduced copy of the transparent effect layer so the light cannot bleed from the document.
const buffers = new WeakMap<Pen, Pen>()

export function bloom(c: Pen, w: number, h: number) {
  let buffer = buffers.get(c)
  if (!buffer) {
    const small = document.createElement('canvas').getContext('2d')
    if (!small) return
    buffer = small
    buffers.set(c, buffer)
  }
  const ratio = Math.min(0.27, 384 / Math.max(w, h))
  const sw = Math.max(1, Math.ceil(w * ratio))
  const sh = Math.max(1, Math.ceil(h * ratio))
  if (buffer.canvas.width !== sw || buffer.canvas.height !== sh) {
    buffer.canvas.width = sw
    buffer.canvas.height = sh
  }
  buffer.clearRect(0, 0, sw, sh)
  buffer.filter = 'blur(1.9px)'
  buffer.drawImage(c.canvas, 0, 0, sw, sh)
  c.save()
  c.globalCompositeOperation = 'screen'
  c.globalAlpha = 0.69
  c.drawImage(buffer.canvas, 0, 0, w, h)
  c.restore()
}

export function vortex(c: Pen, r: number, t: number, color: string, spin = 1) {
  if (r <= 1) return
  c.save()
  const alpha = c.globalAlpha
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 66; i++) {
    const a = seed(i + 3) * tau + t * spin * (1 + seed(i + 13))
    const p = (seed(i) + t * 1.35) % 1
    const d = r * (0.69 + 0.86 * (spin < 0 ? 1 - p : p))
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    c.globalAlpha = alpha * pulse(p)
    if (i % 5 === 0) glow(c, x, y, r * 0.29, color, 0.32)
    else if (i % 3 === 0) star(c, x, y, r * 0.016, color)
    else {
      c.fillStyle = i % 2 ? color : frost
      const size = (0.004 + 0.009 * seed(i + 53)) * r
      c.fillRect(x, y, size, size)
    }
  }
  for (let j = 0; j < 18; j++) {
    const offset = j * tau / 18 + t * spin * 2.7
    const d = r * (0.72 + seed(j) * 0.49)
    const length = 0.34 + seed(j + 5) * 1.28
    const x = d * Math.cos(offset)
    const y = d * Math.sin(offset)
    const tail = offset - spin * length
    const g = c.createLinearGradient(x, y, d * Math.cos(tail), d * Math.sin(tail))
    g.addColorStop(0, frost)
    g.addColorStop(0.27, color)
    g.addColorStop(1, color + '00')
    c.globalAlpha = alpha * (0.28 + 0.69 * seed(j + 27))
    c.strokeStyle = g
    c.lineWidth = r * (0.002 + 0.018 * seed(j + 8) ** 4)
    c.beginPath()
    for (let k = 0; k <= 32; k++) {
      const p = k / 32
      const wave = Math.sin(p * 12 + t * 8 + j) + 0.8 * Math.sin(p * 19 - t * 16)
      const radius = d * (1 + p * 0.23 * -spin + 0.025 * wave * p)
      const a = offset - spin * length * p
      c.lineTo(Math.cos(a) * radius, Math.sin(a) * radius)
    }
    c.stroke()
  }
  c.restore()
}
