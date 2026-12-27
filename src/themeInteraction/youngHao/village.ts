import { amber, arc, bolt, cream, fade, filament, flare, halo, inscription, jade, leaf, out, ramp, sparks, tau, wave, type Pen } from './ink'
import { relic } from './rituals'

export function bough(c: Pen, length: number, angle: number, time: number, growth: number, count = 10) {
  c.save()
  c.rotate(angle)
  const path = new Path2D()
  path.moveTo(0, 0)
  for (let i = 1; i <= count; i++) {
    const u = i / count
    const x = length * u * growth
    const y = length * (0.44 * u * u + 0.052 * Math.sin(6 * u + time)) * growth
    path.lineTo(x, y)
    leaf(c, x, y, length * 0.2 * growth * (1 - u * 0.52),
      (i % 2 ? 0.42 : -0.91) + u * 0.56 + Math.sin(i + time) * 0.24, i % 3 ? jade : '#e2ef92')
    if (i % 4 === 2) halo(c, x, y, 13, jade)
  }
  filament(c, path, Math.max(0.8, length / 176), jade)
  c.restore()
}

export function guard(c: Pen, t: number, r: number) {
  const extent = out(t * 2.7)
  halo(c, 0, 0, r, jade, 0.46)
  for (let i = 0; i < 5; i++) {
    const angle = i * tau / 5 - 0.79 - 0.7 * extent
    bough(c, r * 0.79, angle, t * 5, extent, 9)
    arc(c, r * extent, angle, 1.05, 1.2, jade)
  }
  flare(c, 0, 0, 39, cream)
  sparks(c, t, r * 1.26, 34, jade)
}

function shatter(c: Pen, t: number, r: number) {
  const spread = out(t * 1.75)
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4
    const d = r * spread * (0.3 + wave(i) * 0.89)
    c.save()
    c.translate(Math.cos(a) * d, Math.sin(a) * d * 0.67 + r * t * t * 0.69)
    c.rotate(a + t * 9)
    const scale = (0.3 + wave(i * 4) * 0.87) * r / 142
    c.scale(scale, scale)
    c.fillStyle = '#664a3d'
    c.strokeStyle = '#ffcc76'
    c.lineWidth = 1.1
    const chip = new Path2D('M-6 -4L3 -7 7 3 1 9 -8 6Z')
    c.fill(chip)
    c.stroke(chip)
    c.fillStyle = '#e29946'
    c.fill(new Path2D('M-6 -4L3 -7 0 2Z'))
    c.restore()
  }
  sparks(c, t, r * 1.32, 57, amber, r * 0.53)
}

export function quake(c: Pen, t: number, r: number) {
  c.save()
  c.scale(1, 0.51)
  for (let i = 0; i < 10; i++) {
    const a = i * tau / 10
    const d = r * (0.65 + wave(i) * 0.62) * out(t * 3.2)
    bolt(c, { x: 0, y: 0 }, { x: d * Math.cos(a), y: d * Math.sin(a) }, i, 1.2)
  }
  arc(c, r * 1.43 * out(t * 1.6), 0, tau, 3, amber, 1 - t)
  c.restore()
  shatter(c, t, r)
  flare(c, 0, 0, r * (1 - t), amber)
}

export function cauldron(c: Pen, t: number, r: number) {
  const fall = ramp(t, 0.04, 0.35)
  const hit = ramp(t, 0.35, 1)
  const y = r * (-2.45 * (1 - fall * fall) + 0.04 - Math.sin(hit * 21) * (1 - out(hit * 2)) * 0.11)
  c.save()
  c.translate(0, 0.61 * r)
  c.save()
  c.scale(1, 0.37)
  inscription(c, r * 1.12, t * 1.4, amber)
  c.restore()
  if (hit > 0) quake(c, hit, r * 1.48)
  c.restore()
  halo(c, 0, y, r, '#ff8c1a')
  relic(c, 'ding', 0, y, r * 1.39)
  flare(c, -0.51 * r, y - 0.32 * r, 0.27 * r, cream)
}

export function stele(c: Pen, t: number, r: number) {
  const rise = out(t * 3.6)
  c.save()
  c.scale(r / 140, r / 140)
  halo(c, 0, 0, 192, '#ab79ff', 0.79)
  inscription(c, 117, -t * 1.6, '#c197ff')
  c.translate(0, 152 * (1 - rise))
  c.globalCompositeOperation = 'source-over'
  const stone = new Path2D('M-45 112V-95L-27 -113H25L45 -92V112Z')
  const shade = c.createLinearGradient(-45, 0, 45, 0)
  shade.addColorStop(0, '#79638d')
  shade.addColorStop(0.23, '#392e49')
  shade.addColorStop(1, '#1a152f')
  c.fillStyle = shade
  c.fill(stone)
  filament(c, stone, 2, amber)
  c.strokeStyle = '#d38d4e'
  c.strokeRect(-37, -89, 74, 192)
  c.font = 'bold 32px KaiTi, STKaiti, serif'
  c.textAlign = 'center'
  for (const [i, char] of Array.from('最爱吃兽奶').entries()) {
    const appear = ramp(t - i * 0.065, 0.19, 0.29)
    const y = i * 36 - 55
    c.save()
    c.globalAlpha *= appear
    halo(c, 0, y - 11, 24, amber, 0.5)
    c.fillStyle = cream
    c.fillText(char, 0, y)
    c.restore()
  }
  flare(c, 0, 114, 84, amber)
  shatter(c, ramp(t, 0.09, 0.97), 156)
  c.restore()
}

export function milk(c: Pen, t: number, r: number, splash: boolean) {
  c.save()
  c.translate(0, -r * (0.68 + 0.14 * Math.sin(t * tau)))
  c.scale(r / 54, r / 54)
  halo(c, 0, 0, 69, '#ffc976', 0.67)
  c.globalCompositeOperation = 'source-over'
  const bowl = new Path2D('M-39 0Q-30 36 0 35Q30 36 39 0Z')
  c.fillStyle = '#834326'
  c.fill(bowl)
  filament(c, bowl, 1.1, amber)
  c.fillStyle = '#fff4db'
  c.beginPath()
  c.ellipse(0, 0, 39, 9, 0, 0, tau)
  c.fill()
  for (let i = 0; i < 11; i++) {
    const p = splash ? t : (t * 2 + wave(i)) % 1
    const x = (wave(i * 5) - 0.5) * (45 + p * 60)
    const y = -Math.sin(Math.PI * p) * (17 + wave(i) * 47)
    c.beginPath()
    c.ellipse(x, y, 3.2 * fade(p), 4.7 * fade(p), x * 0.026, 0, tau)
    c.fill()
  }
  c.restore()
}

export function peaks(c: Pen, width: number, height: number, shift: number) {
  c.save()
  for (let k = 0; k < 3; k++) {
    const path = new Path2D()
    for (let i = 0; i <= 115; i++) {
      const u = i / 115
      const a = u * 24 + k * 4 + shift * (k + 1)
      const y = height * (0.69 + k * 0.088 - 0.076 * Math.sin(a) - 0.06 * Math.cos(1.6 * a) - 0.064 * wave(i * 2.44 + k))
      path.lineTo(width * u, y)
    }
    filament(c, path, 0.74, k === 0 ? amber : jade, 0.45)
    path.lineTo(width, height)
    path.lineTo(0, height)
    path.closePath()
    c.fillStyle = ['#359a9440', '#1643459c', '#092126d4'][k]
    c.fill(path)
  }
  c.restore()
}

export function passage(c: Pen, t: number, w: number, h: number, kind: 'open' | 'leave' | 'arrival' | 'departure') {
  const entering = kind === 'open' || kind === 'arrival'
  const grow = entering ? out(t * 2.8) : 1 - out(t)
  const r = Math.min(w, h)
  if (kind === 'open') {
    flare(c, w * 0.66, h * (0.8 - grow * 0.2), r * 0.41, amber)
    peaks(c, w, h, grow * 0.5)
  }
  if (kind === 'leave') {
    c.save()
    c.translate(w / 2, h / 2)
    inscription(c, r * (0.1 + grow * 0.58), t * 2, jade)
    halo(c, 0, 0, r * (0.42 - grow * 0.12), jade, 0.74)
    c.restore()
  }
  if (entering) {
    for (const side of [-1, 1]) {
      c.save()
      c.translate(side === 1 ? -2 : w + 2, -12)
      c.scale(side, 1)
      for (let i = 0; i < 7; i++) bough(c, r * (0.31 + wave(i) * 0.31), i * 0.2 - 0.24, t * 5 + i, grow)
      c.restore()
    }
  }
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4 + t * 1.09
    const x = w * (0.5 + Math.cos(a) * (0.32 + 0.28 * wave(i)) * (entering ? 1 : grow))
    const y = h * (0.5 + Math.sin(a) * 0.57 * (entering ? 1 : grow))
    if (i % 3 === 0) leaf(c, x, y, 11 + 15 * wave(i), a, jade)
    else flare(c, x, y, 4 + 7 * wave(i), amber, a)
  }
}
