import { clamp, ease, noise, type Pen, tau } from './api'
import { cracks, type Curve, flash, glow, gold, ice, impact, scarlet, shock, sparks, star, stroke, sweep, white } from './impact'

function shards(c: Pen, t: number, count: number, color: string) {
  if (t < 0 || t >= 1) return
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const a = noise(i + 48) * tau
    const r = (38 + noise(i + 31) * 161) * ease(t * 1.42)
    const size = (5 + noise(i + 17) * 16) * (1 - t)
    c.save()
    c.translate(r * Math.cos(a), r * Math.sin(a) + 98 * t * t)
    c.rotate(a + (i % 2 ? 8 : -7) * t)
    c.globalAlpha = alpha * (1 - t ** 2)
    c.beginPath()
    c.moveTo(0, -size)
    c.lineTo(size * .49, size * .62)
    c.lineTo(-size * .23, size)
    c.lineTo(-size * .43, 0)
    c.closePath()
    c.fillStyle = i % 4 ? '#171e27' : color
    c.fill()
    stroke(c, color, 1)
    c.beginPath()
    c.moveTo(0, -size)
    c.lineTo(size * .49, size * .62)
    stroke(c, white, 1.4)
    c.restore()
  }
}

export function tornado(c: Pen, t: number) {
  // One and a half clockwise turns with a rising centre of mass.
  const heel: Curve = u => {
    const a = -Math.PI * .85 + 1.5 * tau * u
    const r = 62 + 121 * u
    return [Math.cos(a) * r, Math.sin(a) * r * (.51 + .23 * u) + 102 - u * 202]
  }
  const hit = (t - .36) / .64
  const head = t * 2.26
  c.save()
  c.rotate(-.21)
  glow(c, 0, 0, 148, '#cc280f')
  c.save()
  c.globalAlpha *= .68
  star(c, 0, 0, 56 + ease(t * 3) * 75, t * 2, '#e35326')
  c.restore()
  for (let i = 0; i < 3; i++) {
    const offset = i * .12
    const arc: Curve = u => {
      const [x, y] = heel(u)
      return [x * (1 - i * .088), y + i * 7]
    }
    sweep(c, arc, head - offset, .37, i === 0 ? 23 : 6, i === 1 ? gold : scarlet)
  }
  for (let i = 0; i < 94; i++) {
    const u = head - noise(i) * .68
    if (u < 0 || u > 1) continue
    const [x, y] = heel(u)
    const drift = 1 + (noise(81 + i) - .5) * .67
    glow(c, x * drift, y * drift, 2 + 5 * noise(i + 23), i % 2 ? gold : scarlet)
  }
  flash(c, 0, 0, 28 + 9 * Math.sin(t * 19), gold)
  if (hit >= 0) {
    shock(c, hit, 242, scarlet, .87)
    impact(c, hit, gold, -.32)
    sparks(c, hit, 115, 251, scarlet, -.43, 2.47)
  }
  c.restore()
}

export function guyver(c: Pen, t: number) {
  const head = t * 2.4
  const hit = (t - .33) / .67
  const landing = (t - .53) / .47
  c.save()
  c.rotate(.13)
  // Leading foot rises, folds back over the pivot and snaps out. The second foot scissors underneath.
  const heel: Curve = u => {
    const a = Math.PI * (1.06 - u * 1.35)
    return [134 * Math.cos(a) + 24 - 92 * u ** 6, 156 * Math.sin(a) - 40 * u]
  }
  const counter: Curve = u => [178 - 334 * u, 94 - 236 * u ** 2 - 62 * Math.sin(4 * u)]
  glow(c, 0, 0, 122, '#1769c2')
  c.save()
  c.globalAlpha *= .69 * (1 - clamp(landing))
  for (let i = -3; i <= 3; i++) {
    const w = 126 - Math.abs(i) * 17
    c.beginPath()
    c.moveTo(-w, i * 23)
    c.lineTo(w, i * 23)
    c.moveTo(i * 23, -w)
    c.lineTo(i * 23, w)
    stroke(c, '#8ed8ff85', 1.7)
  }
  c.restore()
  sweep(c, heel, head, .58, 18, ice)
  sweep(c, counter, head - .14, .73, 22, '#bbecff')
  flash(c, 0, 0, 32, ice, -.91)
  if (hit >= 0) {
    cracks(c, hit, ice)
    impact(c, hit, ice, -.92)
    shards(c, hit, 49, ice)
  }
  if (landing >= 0) {
    c.translate(0, 93)
    shock(c, landing, 206, ice, .23)
    flash(c, 0, 0, 65 * (1 - landing), ice)
    sparks(c, landing, 82, 189, ice, -Math.PI / 2, Math.PI)
  }
  c.restore()
}

export function straight(c: Pen, t: number, angle: number, color: string) {
  c.save()
  c.rotate(angle)
  const end = ease(t * 3.2)
  for (let i = -7; i <= 7; i++) {
    const x = 205 * end - 210
    const y = i * 6.3
    c.beginPath()
    c.moveTo(-192 + noise(i + 4) * 92, y)
    c.lineTo(x, y * .24)
    c.lineTo(-136, y + (i % 3 ? 3.4 : 10))
    c.fillStyle = i % 3 ? color + 'ad' : white
    c.fill()
  }
  flash(c, 205 * end - 210, 0, 31 * (1 - t), color)
  if (t > .14) impact(c, (t - .14) / .86, color, 0)
  c.restore()
}

export function backswing(c: Pen, t: number) {
  const hook: Curve = u => [164 - 326 * u, -87 + Math.sin(u * 3.42) * 102]
  c.rotate(.33)
  sweep(c, hook, t * 1.66, .72, 25, ice)
  sweep(c, u => [164 - 320 * u, -37 + Math.sin(u * 3.45) * 86], t * 1.66 - .12, .6, 9, gold)
  if (t > .23) {
    const q = (t - .23) / .77
    cracks(c, q, '#96d4ec', 128)
    impact(c, q, ice)
  }
}

export function windUp(c: Pen, time: number) {
  const t = clamp(time)
  const angle = time * 6
  const ring = 137 - t * 46
  glow(c, 0, 0, 97 + t * 41, '#b32a10')
  for (let i = 0; i < 32; i++) {
    const a = i * tau / 32 - Math.PI / 2
    c.beginPath()
    c.arc(0, 0, ring + 16, a, a + .133)
    stroke(c, i / 32 < t ? (i % 4 ? gold : white) : '#a66250b5', i % 4 ? 8 : 15)
    const pos = (noise(i) + time * 1.83) % 1
    const r = 197 - 162 * pos
    glow(c, r * Math.cos(a - pos), r * Math.sin(a - pos), 4 + 5 * pos, scarlet)
  }
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(angle + tau * i / 3)
    const wrap: Curve = u => [ring * Math.cos(1.73 * u), ring * .73 * Math.sin(1.73 * u)]
    sweep(c, wrap, 1, 1, 9 + 6 * t, i === 1 ? scarlet : gold)
    c.restore()
  }
  star(c, 0, 0, 31 + t * 24 + 3 * Math.sin(angle * 2))
  flash(c, 0, 0, 14 + 10 * t, scarlet)
}

export function knockout(c: Pen, t: number) {
  const q = (t - .12) / .88
  c.rotate(-.145)
  straight(c, clamp(t * 1.57), 0, scarlet)
  if (q < 0) return
  cracks(c, q, gold)
  shards(c, q, 51, '#f99442')
  shock(c, q, 232, gold, .92)
  const scale = .76 + .92 * Math.exp(-q * 11)
  c.scale(scale, scale)
  c.transform(1, 0, -.21, 1, 0, 0)
  c.font = '900 139px Impact, Bahnschrift, sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.lineJoin = 'round'
  c.lineWidth = 13
  c.strokeStyle = '#240f0c'
  c.strokeText('K.O.', 0, 7)
  c.lineWidth = 5
  c.strokeStyle = '#ffe1a2'
  c.strokeText('K.O.', 0, 0)
  const type = c.createLinearGradient(0, -56, 0, 65)
  type.addColorStop(0, '#ffe8b9')
  type.addColorStop(.49, '#ff8034')
  type.addColorStop(.51, '#ef3019')
  type.addColorStop(1, '#871611')
  c.fillStyle = type
  c.fillText('K.O.', 0, 0)
  flash(c, 116, -44, 46 * (1 - q), gold)
}
