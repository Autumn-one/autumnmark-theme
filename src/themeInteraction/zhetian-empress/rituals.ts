import { arc, beam, blossom, clamp, ease, fire, flash, glow, gold, ice, ivory, jade, petal, pulse, rose, seed, spark, tau, type Pen } from './ink'

function veil(c: Pen, r: number, color: string, t: number) {
  const a = ease(t * 5)
  glow(c, 0, 0, r * 3.6, '#06080f', 0.94 * a)
  glow(c, 0, 0, r * 1.94, color, 0.36 * a)
}

export function reign(c: Pen, r: number, t: number, origin: number, full: boolean) {
  veil(c, r, '#913654', t)
  const open = ease((t - 0.055) * 2.9)
  const lift = ease((t - 0.44) * 1.55)
  const turn = origin + 1.7 * t
  c.save()
  c.rotate(origin)
  for (let i = 0; i < 3; i++) {
    const progress = ease(t * 3.6 - i * 0.15)
    const d = r * (0.28 + progress * (0.81 + i * 0.12) + lift * 0.36)
    arc(c, d, i === 1 ? '#fff2baaf' : '#ffaab362', i === 1 ? 1.6 : 0.85, 0, progress * tau)
    spark(c, Math.cos(progress * tau) * d, Math.sin(progress * tau) * d, pulse(progress) * 15)
  }
  c.restore()
  c.save()
  c.rotate(turn)
  c.globalAlpha *= 0.64 * open
  for (let i = 0; i < 48; i++) {
    c.rotate(tau / 48)
    const d = r * (1.12 + lift * 0.36)
    if (i % 6 === 0) {
      c.beginPath()
      c.moveTo(d * 0.38, 0)
      c.bezierCurveTo(d * 0.54, -d * 0.4, d, -d * 0.27, d * 1.33, 0)
      c.bezierCurveTo(d, d * 0.27, d * 0.54, d * 0.4, d * 0.38, 0)
      c.strokeStyle = gold
      c.lineWidth = 1.1
      c.stroke()
    }
    beam(c, d, 0, d + (i % 3 === 0 ? 11 : 4), 0, gold, 1.3)
  }
  c.restore()

  for (let i = 0; i < (full ? 84 : 42); i++) {
    const p = (t * 1.3 + seed(i)) % 1
    const a = turn + i * 2.4 + p * 0.52
    const d = r * (0.59 + p * 2.83)
    c.save()
    c.rotate(a)
    c.translate(d, 0)
    c.rotate(p * 0.45)
    c.globalAlpha *= pulse(p) * open * 0.68
    beam(c, -p * 21, 0, 0, 0, i % 2 ? gold : rose, 0.7)
    c.fillStyle = ivory
    c.fillRect(0, 0, 1.6, 1.6)
    c.restore()
  }
  for (let i = 0; i < (full ? 128 : 69); i++) {
    const p = clamp((t - 0.075 - 0.36 * seed(i + 10)) * 1.72)
    const a = origin + i * 2.4 + p * (1.25 + seed(i))
    const d = r * (0.09 + (1.47 + seed(i + 94) * 1.65) * p ** 0.75)
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d * 0.82 - r * p * p * 0.44
    if (i % 3) spark(c, x, y, (1.4 + seed(i) ** 2 * 5) * pulse(p), gold)
    else petal(c, x, y, r * (0.08 + seed(i) * 0.24) * pulse(p), a + p * 9, Math.sin(i + p * 10), rose)
  }

  for (let i = 0; i < 8; i++) {
    const p = clamp((t - 0.14 - i * 0.034) * 2.7)
    const a = turn + i * tau / 8
    const d = r * (1.19 + lift * 0.36)
    c.save()
    c.translate(Math.cos(a) * d, Math.sin(a) * d)
    blossom(c, r * (0.16 + 0.095 * (i % 2)) * p, p, a + t, 1)
    c.restore()
  }
  blossom(c, r * open * (1.08 - lift * 0.23), open, turn * 0.58, full ? 4 : 3)
  flash(c, 0, 0, r * (0.42 + 1.97 * pulse((t - 0.14) * 2.1)))
}

function horizon(c: Pen, d: number, t: number, full: boolean) {
  glow(c, 0, 0, d * 1.87, fire, 0.75)
  const corona = c.createRadialGradient(0, 0, 0, 0, 0, d * 1.34)
  corona.addColorStop(0, '#010105')
  corona.addColorStop(0.66, '#08020a')
  corona.addColorStop(0.72, '#69202a')
  corona.addColorStop(0.744, '#fff2b4')
  corona.addColorStop(0.769, '#ff9f43')
  corona.addColorStop(0.85, '#e2380980')
  corona.addColorStop(1, '#f4400000')
  c.fillStyle = corona
  c.fillRect(-d * 1.4, -d * 1.4, d * 2.8, d * 2.8)
  for (let i = 0; i < (full ? 67 : 36); i++) {
    const a = i * 2.4 - t * (3.4 + 5 * seed(i))
    const radius = d * (0.96 + 0.3 * seed(i + 61))
    arc(c, radius, i % 3 ? '#ff791672' : '#fff1c493', 0.4 + seed(i) * 2.1, a, 0.05 + 0.45 * seed(i + 42))
  }
}

// Split the tilted accretion disk at its near horizon so the vessel sits inside the current.
function spiral(c: Pen, r: number, t: number, front: boolean, full: boolean) {
  c.save()
  c.rotate(-0.23)
  const start = front ? 0 : Math.PI
  c.save()
  c.globalAlpha *= 0.67
  for (let i = 0; i < 28; i++) {
    const orbit = i / 28
    const radius = r * (1.23 + 1.84 * orbit)
    const a = start + (i * 1.1 - t * 8 + tau * 2) % Math.PI
    const light = c.createLinearGradient(-radius, 0, radius, 0)
    light.addColorStop(0, '#f8621000')
    light.addColorStop(0.25, '#ff9813ca')
    light.addColorStop(0.5, front ? '#ff52143d' : '#fffcd8')
    light.addColorStop(0.75, '#ff9a36cd')
    light.addColorStop(1, '#ff572500')
    const ratio = 0.19 + 0.06 * Math.cos(i * 2.4 + t * 6)
    arc(c, radius, light, 0.56 + (1 - orbit) * 1.6, start, Math.PI, ratio)
    arc(c, radius, '#ffdda3ab', 1, a, Math.min(0.25, start + Math.PI - a), ratio)
  }
  c.restore()
  const count = full ? 240 : 136
  for (let i = 0; i < count; i++) {
    const p = (seed(i) + t * (1.75 + 0.56 * seed(i + 2))) % 1
    const a = i * 2.4 - p * (1.83 + p * 4.47)
    const y = Math.sin(a)
    if ((y > 0) !== front) continue
    const ratio = 0.18 + seed(i + 12) ** 3 * 0.39
    const dist = r * (0.26 + 3.2 * (1 - p) ** 1.6)
    const color = i % 4 ? fire : gold
    c.save()
    c.globalAlpha *= pulse(p) * (front && dist < 0.55 * r ? 0.39 : 0.95)
    c.translate(0, (seed(i + 47) - 0.5) * r * 0.21)
    const da = 0.06 + 0.31 * seed(i + 44)
    arc(c, dist, i % 3 ? '#f84916a1' : '#ffc26eb0', 0.45 + seed(i + 7) * 2.15, a, da, ratio)
    const x = Math.cos(a) * dist
    const top = y * dist * ratio
    if (i % 5 === 0) spark(c, x, top, 2.5 + seed(i + 66) * 4, color)
    else {
      c.fillStyle = i % 3 ? color : ivory
      c.fillRect(x, top, 2.1, 1.3)
    }
    c.restore()
  }
  c.restore()
}

function relic(c: Pen, image: HTMLImageElement, y: number, size: number) {
  if (size <= 0 || !image.naturalWidth) return
  const w = size * image.naturalWidth / image.naturalHeight
  c.drawImage(image, -w / 2, y, w, size)
}

export function devour(c: Pen, r: number, t: number, full: boolean, jar: HTMLImageElement) {
  veil(c, r, '#c23622', t)
  const scale = ease(t * 4.4) * (1 - 0.99 * ease((t - 0.72) * 5.1))
  c.save()
  c.globalAlpha *= ease(t * 8)
  spiral(c, r * scale, t, false, full)
  const d = Math.max(1, r * scale * (0.91 + 0.052 * Math.sin(t * 19)))
  horizon(c, d, t, full)
  for (let i = 0; i < (full ? 100 : 60); i++) {
    const p = (seed(i) + 1.65 * t) % 1
    const a = i * 2.4 - p * p * 3.3
    const dist = d * (1 + (1 - p) ** 2 * 2.1)
    const x = Math.cos(a) * dist
    const y = Math.sin(a) * dist
    c.save()
    c.translate(x, y)
    c.rotate(a - p * 0.88)
    c.globalAlpha *= pulse(p)
    if (i % 6) beam(c, 0, 0, 6 + p * 14, 0, i % 2 ? gold : fire, 1.25)
    else {
      c.fillStyle = '#2b1520'
      c.strokeStyle = '#ff9e5c'
      const size = d * seed(i) * 0.13
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(size, -size * 0.44)
      c.lineTo(1.3 * size, 0)
      c.lineTo(size * 0.42, size * 0.6)
      c.fill()
      c.stroke()
    }
    c.restore()
  }
  const height = r * 1.04 * ease((t - 0.1) * 4) * (1 - ease((t - 0.76) * 5))
  const top = -height * (0.51 + 0.047 * Math.sin(t * 11))
  glow(c, 0, top * 0.4, height * 0.82, fire, 0.63)
  relic(c, jar, top, height)
  flash(c, 0, top + 0.13 * height, height * 0.39, fire)
  spiral(c, r * scale, t, true, full)
  c.restore()
  flash(c, 0, 0, 2.8 * r * pulse((t - 0.79) / 0.19), gold)
}

export function seal(c: Pen, r: number, t: number, vessel: HTMLImageElement) {
  veil(c, r, '#337d8b', t)
  const rise = ease(t * 4)
  const h = r * rise * 1.48
  const y = -h * 0.4
  const touch = y + h * 0.04
  c.save()
  c.translate(0, y + h)
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4 + 3 * t
    const d = h * (0.44 + i * 0.11)
    arc(c, d, '#87edd898', 0.9, 0, tau, 0.19)
    arc(c, d, ivory, 1.7, a, 0.52, 0.19)
  }
  c.restore()
  glow(c, 0, 0, h * 0.92, jade, 0.59)
  relic(c, vessel, y, h)
  for (const side of [-1, 1]) {
    const color = side < 0 ? gold : ice
    const p = clamp((t - 0.08) * 1.58) ** 1.5
    const q = 1 - p
    const dx = side * r * (1.72 * q ** 3 + 3 * p * q * (0.95 * q + 0.57 * p))
    const dy = touch - r * (0.53 * q ** 3 + 3 * p * q * (1.74 * q + 0.27 * p))
    for (let i = 0; i < 11; i++) {
      const bend = r * (0.7 + seed(i) * 0.5)
      const start = t * 1.7 + seed(i)
      c.save()
      c.globalAlpha *= (1 - p) * rise
      c.beginPath()
      c.moveTo(side * r * 1.72, touch - r * 0.53)
      c.bezierCurveTo(side * bend, touch - r * 1.74, side * bend * 0.6, touch + r * (0.23 - seed(i)), 0, touch)
      c.setLineDash([r * 0.35, r * 0.51])
      c.lineDashOffset = -start * r * 2
      c.strokeStyle = color
      c.lineWidth = 0.5 + seed(i) * 1.9
      c.stroke()
      c.restore()
    }
    const size = rise * r * (1 - p) ** 0.5 * 0.29
    glow(c, dx, dy, size * 2.2, color)
    c.save()
    c.beginPath()
    c.arc(dx, dy, size, 0, tau)
    if (side > 0) {
      c.clip()
      c.moveTo(dx + size * 1.26, dy - size * 0.25)
      c.arc(dx + size * 0.4, dy - size * 0.25, size * 0.86, 0, tau, true)
    }
    c.fillStyle = side < 0 ? ivory : ice
    c.fill('evenodd')
    c.restore()
  }
  flash(c, 0, touch, r * rise * (0.33 + 1.64 * pulse((t - 0.28) * 1.9)), jade)
  for (let i = 0; i < 42; i++) {
    const p = (t + seed(i)) % 1
    const a = t * 12 + i * 2.4
    spark(c, Math.cos(a) * r * (1 - p), touch - (1 - p) * r * 1.3, 4.3 * pulse(p), i % 2 ? gold : jade)
  }
}
