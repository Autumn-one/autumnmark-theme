import { clamp, ease, noise, type Pen, tau } from './api'
import { flash, glow, gold, gradient, ice, impact, scarlet, sparks, star, stroke, white } from './impact'

function brass(c: Pen, w: number) {
  return gradient(c, -w, w, '#773618', '#e49234', '#fffbd2', '#e6a852', '#9b4a1d', '#fee692', '#713616')
}

function disc(c: Pen, r: number, color: string, thickness: number) {
  c.beginPath()
  c.arc(0, 0, r, 0, tau)
  stroke(c, color, thickness)
}

export function gong(c: Pen, t: number) {
  const q = clamp((t - .19) / .81)
  const scale = .42 + .58 * ease(t * 5.5) + .08 * Math.sin(q * 54) * (1 - q) ** 3
  c.save()
  c.rotate(-.09)
  c.scale(scale, scale)
  glow(c, 0, 0, 171, '#e06418')
  for (let i = 0; i < 3; i++) {
    const p = q * 1.4 - i * .2
    if (p < 0 || p > 1) continue
    c.save()
    c.globalAlpha *= 1 - p
    disc(c, 88 + p * 115, i === 1 ? white : gold, (1 - p) * 4)
    c.restore()
  }
  c.beginPath()
  c.arc(0, 0, 95, 0, tau)
  c.fillStyle = brass(c, 98)
  c.fill()
  stroke(c, '#572c19', 3)
  for (let i = 0; i < 15; i++) disc(c, 92 - i * 3, i % 3 ? '#55290447' : '#ffebaa94', .95)
  disc(c, 79, '#622714', 4)
  disc(c, 76, white, 1)
  disc(c, 55, '#9a4e1e', 2)
  disc(c, 52, gold, 4)
  c.beginPath()
  c.arc(0, 0, 47, 0, tau)
  c.fillStyle = '#321d18'
  c.fill()
  star(c, 0, 0, 46, 0, '#ffda92')
  c.save()
  c.translate(146, 115)
  c.rotate(-.3 + .72 * (1 - ease(t / .19)) + .38 * Math.abs(Math.sin(q * 12)) * (1 - q))
  c.fillStyle = brass(c, 16)
  c.fillRect(-6, -141, 12, 161)
  c.fillStyle = '#802918'
  c.fillRect(-9, -36, 18, 58)
  c.translate(0, -128)
  c.beginPath()
  c.roundRect(-28, -18, 56, 36, 7)
  c.fillStyle = brass(c, 28)
  c.fill()
  stroke(c, '#4d2115', 2)
  c.restore()
  c.translate(92, -6)
  sparks(c, q, 47, 126, gold, -.68, 2.73)
  flash(c, 0, 0, 69 * (1 - q) ** 3, gold)
  c.restore()
}

export function ropes(c: Pen, t: number, close = false) {
  const u = close ? 1 - ease(t) : ease(t * 2.6)
  const x = 204 * u
  c.save()
  c.rotate(close ? .13 : -.12)
  for (let k = -1; k <= 1; k++) {
    const y = k * 33
    const snap = Math.sin(t * 26 + k * .56) * 42 * (1 - t) ** 2
    const rope = gradient(c, -x, x, '#bd221a00', '#e94224', '#ffd3a4', ice, '#398bd100')
    c.beginPath()
    c.moveTo(-x, y)
    c.quadraticCurveTo(0, y + snap, x, y)
    c.strokeStyle = rope
    c.lineWidth = 5
    c.stroke()
    stroke(c, '#fff4c293', 1)
    for (const s of [-1, 1]) {
      flash(c, s * x * .72, y + snap * .2, 10, s < 0 ? scarlet : ice)
    }
  }
  star(c, 0, 0, (35 + 32 * u), t * .26)
  c.restore()
}

export function rig(c: Pen, t: number, close = false) {
  const level = close ? 1 - ease(t * .97) : ease(t * 4)
  c.save()
  for (const s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    c.translate(-132 * level, -125 * level)
    c.rotate(.48 + .28 * Math.cos(t * 5))
    const color = s < 0 ? scarlet : ice
    const beam = c.createLinearGradient(0, 0, 0, 326)
    beam.addColorStop(0, color + '9f')
    beam.addColorStop(.6, color + '25')
    beam.addColorStop(1, color + '00')
    c.fillStyle = beam
    c.globalAlpha *= level
    c.beginPath()
    c.moveTo(-32, 0)
    c.lineTo(-95, 326)
    c.lineTo(95, 326)
    c.lineTo(32, 0)
    c.fill()
    for (let i = -2; i <= 2; i++) {
      glow(c, i * 16, 0, 22, color)
      glow(c, i * 16, 0, 11, white)
    }
    flash(c, 0, 0, 36, color)
    c.restore()
  }
  ropes(c, t, close)
  sparks(c, t, 54, 212, gold)
  c.restore()
}

export function chain(c: Pen, t: number) {
  const q = clamp((t - .31) / .69)
  c.save()
  c.rotate(-.24)
  const pull = .33 + .67 * ease(t * 3.3)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side * pull, 1)
    c.translate(215 * ease(q), -52 * q + 125 * q * q)
    c.rotate(q * 1.22)
    for (let i = 0; i < 7; i++) {
      const r = i % 2 ? 6 : 15
      c.save()
      c.translate(15 + i * 33, 0)
      c.beginPath()
      c.roundRect(-24, -r, 48, r * 2, r)
      stroke(c, '#080e16', 12)
      c.strokeStyle = gradient(c, -24, 24, '#5c7592', '#effaff', '#758797', '#24384f', '#a5d7e8')
      c.lineWidth = 8
      c.stroke()
      stroke(c, '#e6f7ff83', .85)
      c.restore()
    }
    c.restore()
  }
  if (q > 0) impact(c, q, ice)
  else flash(c, 0, 0, 55 * pull, ice)
  c.restore()
}

export function faith(c: Pen, t: number) {
  c.save()
  c.translate(0, -93 * (1 - ease(t * 3)))
  c.rotate(.36 * Math.sin(t * 13) * (1 - t))
  for (const s of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      c.beginPath()
      c.ellipse(s * i * 5, -68 - i * 7.5, 3.4, 6, s * .48, 0, tau)
      stroke(c, i % 2 ? gold : '#ffde9e', 1.8)
    }
  }
  glow(c, 0, -16, 139, '#b25813')
  c.beginPath()
  c.moveTo(-10, -65)
  for (const [x, y] of [[10,-65],[10,-28],[48,-28],[48,-9],[10,-9],[10,84],[-10,84],[-10,-9],[-48,-9],[-48,-28],[-10,-28]]) {
    c.lineTo(x, y)
  }
  c.closePath()
  c.fillStyle = brass(c, 19)
  c.fill()
  stroke(c, '#ffdf9e', 2)
  flash(c, 0, -18, 46 * Math.sin(Math.PI * t), gold)
  c.restore()
  for (let i = 0; i < 46; i++) {
    const y = 156 - ((noise(i + 9) + t * .64) % 1) * 304
    glow(c, (noise(i) - .5) * 254, y, 2 + 6 * noise(i + 26), gold)
  }
}

export function belt(c: Pen, t: number) {
  const r = .28 + .72 * ease(t * 3.5)
  c.save()
  c.scale(r, r)
  c.rotate(.11 - .22 * t)
  c.fillStyle = '#191417'
  c.beginPath()
  c.roundRect(-197, -34, 394, 68, 18)
  c.fill()
  stroke(c, '#c67935', 3)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * 114, 0)
    disc(c, 25, gold, 5)
    star(c, 0, 0, 19)
    for (let i = 0; i < 3; i++) glow(c, side * (38 + 12 * i), 0, 5, gold)
    c.restore()
  }
  c.scale(1.18, 1)
  c.beginPath()
  for (let i = 0; i < 8; i++) c.lineTo(84 * Math.cos(i * tau / 8), 84 * Math.sin(i * tau / 8))
  c.closePath()
  c.fillStyle = brass(c, 83)
  c.fill()
  stroke(c, '#ffe3a8', 2)
  disc(c, 68, '#743e1c', 3)
  c.beginPath()
  c.arc(0, 0, 58, 0, tau)
  c.fillStyle = gradient(c, -45, 45, '#501009', '#a22812', '#56150e')
  c.fill()
  star(c, 0, 0, 59, 0, '#ffe59a')
  flash(c, Math.sin((t - .42) * 4) * 76, -49, 29, gold, -.45)
  c.restore()
  sparks(c, t, 88, 224, gold, -Math.PI / 2, 4.9)
}
