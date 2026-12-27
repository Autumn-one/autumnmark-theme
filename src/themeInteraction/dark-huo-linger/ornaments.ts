export type Pen = CanvasRenderingContext2D
export const tau = 2 * Math.PI
export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const rise = (x: number) => 1 - (1 - clamp(x)) ** 3
export const noise = (seed: number) => (((Math.sin(seed * 131.71 + 53.5) * 8137.713) % 1) + 1) % 1

export function glow(c: Pen, x: number, y: number, r: number, color: string, opacity = 1, stretch = 1) {
  if (r <= 0 || opacity <= 0) return
  c.save()
  c.translate(x, y)
  c.scale(r, r * stretch)
  c.globalAlpha *= clamp(opacity)
  const light = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  light.addColorStop(0, color)
  light.addColorStop(0.24, color + '85')
  light.addColorStop(0.62, color + '24')
  light.addColorStop(1, color + '00')
  c.fillStyle = light
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}

export function flare(c: Pen, x: number, y: number, r: number, color = '#ff6521') {
  glow(c, x, y, r, color, 0.86)
  glow(c, x, y, r * 1.9, color, 0.9, 0.025)
  glow(c, x, y, r * 0.68, '#fff4bc', 1, 0.076)
  glow(c, x, y, r * 0.27, '#fffbd8')
}

export function arc(c: Pen, r: number, start: number, sweep: number, color: string, width = 1) {
  c.beginPath()
  c.arc(0, 0, r, start, start + sweep, sweep < 0)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

const plumes = new Map<string, HTMLCanvasElement>()
export function feather(c: Pen, x: number, y: number, angle: number, length: number, cold = false, width = 1) {
  const key = cold ? 'jade' : 'fire'
  let art = plumes.get(key)
  if (!art) {
    art = document.createElement('canvas')
    art.width = 384
    art.height = 116
    const p = art.getContext('2d')!
    const vane = new Path2D(
      'M4 73 Q68 -9 180 12 Q282 35 380 9 Q306 52 230 52 L270 56 Q222 83 131 69 L166 79 Q72 103 4 73Z'
    )
    const g = p.createLinearGradient(0, 72, 360, 0)
    g.addColorStop(0, cold ? '#0e6267' : '#db3315')
    g.addColorStop(0.25, '#231321')
    g.addColorStop(0.58, cold ? '#12343f' : '#460e1a')
    g.addColorStop(0.85, cold ? '#249998' : '#ec5220')
    g.addColorStop(1, '#fff1a9')
    p.fillStyle = g
    p.fill(vane)
    p.strokeStyle = cold ? '#99f5dc' : '#ffba58'
    p.lineWidth = 2.8
    p.stroke(vane)
    p.save()
    p.clip(vane)
    for (let i = 0; i < 43; i++) {
      const u = i * 7
      p.strokeStyle = i % 4 ? '#ffdf9a48' : '#ffbf428c'
      p.lineWidth = i % 4 ? 1 : 2.2
      p.beginPath()
      p.moveTo(u + 70, -8)
      p.quadraticCurveTo(u + 15, 15, u, 52)
      p.quadraticCurveTo(u + 24, 89, u + 90, 90)
      p.stroke()
    }
    p.restore()
    const vein = new Path2D('M4 73 Q83 39 171 42 Q305 49 380 9 M33 63 Q109 9 161 32 Q111 23 33 63')
    p.strokeStyle = '#fff2af'
    p.lineWidth = 3
    p.stroke(vein)
    plumes.set(key, art)
  }
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 384, (length / 384) * width)
  c.drawImage(art, 0, -73)
  c.restore()
}

export function sparks(c: Pen, t: number, n: number, r: number, inward = false, cold = false) {
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < n; i++) {
    const u = clamp((t - 0.24 * noise(i)) * 1.38)
    if (!u || u >= 1) continue
    const a = tau * noise(i + 210) + (inward ? -u * 1.3 : u * 0.21)
    const d = (0.32 + 0.67 * noise(i + 422)) * r * (inward ? 1 - u ** 2 : rise(u))
    const x = d * Math.cos(a)
    const y = d * Math.sin(a) - u * u * r * 0.15
    c.save()
    c.translate(x, y)
    c.rotate(a + (inward ? 0.42 : -0.12))
    c.globalAlpha *= Math.min(1, u * 14, (1 - u) * 2)
    c.fillStyle = i % 4 ? (cold ? '#53eade' : '#ff7532') : '#fff1aa'
    c.fillRect(0, 0, (i % 5 ? 3 : 13) * (1 - u), 0.7 + noise(i + 55) * 1.9)
    c.restore()
  }
  c.restore()
}

const jewel = new Path2D('M0 -12 L5 -1 L0 9 L-5 -1Z M0 -6 L-2 0 L0 5 L2 0Z')
const crest = new Path2D('M-10 -4 Q-2 -4 0 9 Q2 -4 10 -4 M-7 -8 L0 -3 L7 -8 M0 -13 L0 -6')

export function seal(c: Pen, r: number, turn: number, open: number, cold = false) {
  if (open <= 0 || r < 1) return
  c.save()
  c.rotate(turn)
  c.scale(r / 100, r / 100)
  const gold = cold ? '#8effe6' : '#ffe290'
  const light = cold ? '#32d0c3' : '#ff4b1d'
  arc(c, 98, 0, tau * open, light + '3b', 8)
  arc(c, 101, 0, tau * open, gold, 1.25)
  arc(c, 94, 0, tau * open, light, 2)
  arc(c, 78, 0, tau * open, gold)
  for (let i = 0; i < 24 * open; i++) {
    c.save()
    c.rotate((tau * i) / 24)
    c.translate(0, -86)
    c.fillStyle = gold
    c.strokeStyle = gold
    if (i % 3 === 0) {
      c.fill(jewel, 'evenodd')
      c.translate(0, 20)
      c.lineWidth = 1.4
      c.stroke(crest)
    } else {
      c.scale(0.64, 0.57)
      c.stroke(crest)
    }
    c.restore()
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4 - 2.5 * turn
    arc(c, 107, a, open * 1.24, light, 2.2)
    arc(c, 111, a, open * 0.9, gold)
    glow(c, 101 * Math.cos(a), 101 * Math.sin(a), 10, light, open)
  }
  c.restore()
}
