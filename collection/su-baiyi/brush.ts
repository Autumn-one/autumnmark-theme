import { clamp, ease, noise, tau, type Pen } from './api'

export const blue = '#1866b2'
export const night = '#123357'
export const cyan = '#60e7ff'
export const gold = '#e9a744'
export const red = '#c33826'
export const ivory = '#fff7da'
export const brush = 'STKaiti,KaiTi,"Songti SC","Noto Serif CJK SC",Georgia,serif'

export function ramp(c: Pen, x: number, y: number, u: number, v: number, ...stops: string[]) {
  const fill = c.createLinearGradient(x, y, u, v)
  stops.forEach((color, i) => fill.addColorStop(i / (stops.length - 1), color))
  return fill
}

export function stroke(c: Pen, color: string | CanvasGradient, width: number) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function line(c: Pen, x: number, y: number, u: number, v: number, color: string | CanvasGradient, width = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  stroke(c, color, width)
}

export function poly(c: Pen, color: string | CanvasGradient, ...coords: number[]) {
  c.beginPath()
  c.moveTo(coords[0], coords[1])
  for (let i = 2; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1])
  c.closePath()
  c.fillStyle = color
  c.fill()
}

export function ring(c: Pen, r: number, color: string, width: number, start = 0, sweep = tau) {
  c.beginPath()
  c.arc(0, 0, Math.max(.01, r), start, start + sweep, sweep < 0)
  stroke(c, color, width)
}

export function glow(c: Pen, x: number, y: number, r: number, hue: string, alpha = 1) {
  if (r < .05 || alpha <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, hue)
  g.addColorStop(.48, hue + '8a')
  g.addColorStop(1, hue + '00')
  const previous = c.globalAlpha
  c.globalAlpha *= clamp(alpha)
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
  c.globalAlpha = previous
}

export function flare(c: Pen, x: number, y: number, r: number, hue = cyan) {
  if (r < .1) return
  glow(c, x, y, r * 1.45, hue)
  poly(c, '#ffffff', x, y - r, x + r * .11, y - r * .11, x + r * 1.35, y, x + r * .12, y + r * .1,
    x, y + r, x - r * .11, y + r * .11, x - r * 1.35, y, x - r * .12, y - r * .12)
}

export function crystal(c: Pen, x: number, y: number, size: number, angle: number, warm = false) {
  if (size < .08) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  poly(c, warm ? red : blue, -.24, .16, 0, -1, .26, .26, -.07, .7)
  poly(c, warm ? gold : cyan, -.23, .16, 0, -.85, .02, .34, -.07, .68)
  poly(c, ivory, 0, -.97, .23, .26, 0, .15)
  c.restore()
}

export function flake(c: Pen, x: number, y: number, r: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.beginPath()
  for (let i = 0; i < 6; i++) {
    c.moveTo(0, 0)
    c.lineTo(0, -r)
    for (const h of [.44, .73]) {
      c.moveTo(-r * .2, -r * (h + .15))
      c.lineTo(0, -r * h)
      c.lineTo(r * .2, -r * (h + .15))
    }
    c.rotate(tau / 6)
  }
  stroke(c, '#2066a0', r * .078 + .73)
  stroke(c, '#c2fcff', r * .041 + .38)
  c.restore()
}

export function burst(c: Pen, t: number, count: number, radius: number, warm = false, spin = .28) {
  if (t <= 0 || t >= 1) return
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const p = clamp((t - noise(i + 73) * .19) * 1.25)
    if (p === 0 || p === 1) continue
    const a = i * 2.4 + spin * (1 - (1 - p) ** 2)
    const r = (.39 + noise(i + 7) * .64) * radius * ease(p * .89)
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r + p ** 2 * 19
    const size = .9 + 3.65 * noise(i + 2)
    c.globalAlpha = alpha * Math.sin(p * Math.PI) ** .58
    if (i % 7 === 0) flare(c, x, y, size * 1.5, warm ? gold : cyan)
    else if (i % 3 === 1) crystal(c, x, y, size * 1.8, a + p * 6, warm)
    else {
      const f = .72 + p * .26
      line(c, x * f, y * f, x, y, warm ? '#b03423' : '#2b86cd', size * .47)
      line(c, x * f, y * f, x, y, warm ? '#ffdf70' : '#cefdff', size * .23)
    }
  }
  c.restore()
}

// A tapered brush with a broken dry edge, swept in radians around the current origin.
export function ribbon(c: Pen, radius: number, head: number, sweep: number, width: number, warm = false) {
  const tint = warm ? '#ed4d22' : '#148ee2'
  const core = warm ? '#fff29f' : '#bdfdff'
  const length = Math.max(8, Math.ceil(Math.abs(sweep) * 12))
  c.save()
  c.rotate(head)
  for (let k = 0; k < 4; k++) {
    const d = radius + [0, .14, -.67, .86][k] * width
    const thick = width * [1, .28, .16, .08][k]
    c.beginPath()
    for (const side of [1, -1]) {
      for (let j = 0; j <= length; j++) {
        const u = side === 1 ? j / length : 1 - j / length
        const a = -sweep * u
        const r = d + width * (.21 * Math.sin(7 * u) + .07 * noise(j + k) - .6 * u) +
          thick * side * .5 * Math.sin(Math.PI * u) ** .52 * (1.23 - u)
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
    }
    c.fillStyle = [ramp(c, -radius, 0, radius, 0, night, tint, core, tint), '#fffef0', tint, gold][k]
    c.fill()
  }
  flare(c, radius, 0, width * .86, warm ? gold : cyan)
  c.restore()
}

export function cut(c: Pen, t: number, angle: number, width: number, warm = false) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.rotate(angle)
  const tip = (ease(t * 3.1) * 2 - 1) * width
  const tail = (clamp((t - .48) * 1.97) ** 3 * 2 - 1) * width
  const mid = (tip + tail) * .5
  c.globalAlpha *= 1 - t ** 3
  const color = warm ? '#f55b27' : '#1e98ff'
  const h = 8 * (1 - t) + 1
  for (let i = 3; i >= 0; i--) {
    const size = [.85, 2, h, h * 2.6][i]
    poly(c, ['#ffffff', warm ? '#fff89c' : '#abfeff', color + 'be', color + '32'][i],
      tail, 0, mid, -size, tip, 0, mid, size)
  }
  for (let i = 0; i < 14; i++) {
    const y = (i % 2 ? -1 : 1) * (h + noise(i) * 18 * t)
    const x = tail + (tip - tail) * noise(i + 7)
    line(c, x, y, Math.min(tip, x + 34 * noise(i + 4)), y * .9, i % 3 ? color : gold, .58)
  }
  flare(c, tip, 0, h * 1.74, warm ? gold : cyan)
  c.restore()
}
