import { clamp, ease, noise, tau, type Pen } from './api'
import { disc, feather, flare, glow, gull, light, path, polygon, ramp, ripple, teal } from './paint'

export function sea(c: Pen, t: number) {
  const d = 164 * ease(t * 3)
  glow(c, 0, 0, 222, '#32adbf', light)
  c.save()
  c.beginPath()
  c.arc(0, 0, d, 0, tau)
  c.clip()
  c.fillStyle = ramp(c, 0, -161, 0, 10, '#17618a', '#81ddeb', '#fff5ca')
  c.fillRect(-170, -170, 340, 190)
  const y = 5 - 52 * ease(3 * t)
  disc(c, 0, y, 43, '#fff9cf')
  glow(c, 0, y, 72, '#ffce59', light)
  c.fillStyle = ramp(c, 0, 7, 0, 166, '#087184', '#1dacab', '#124871')
  c.fillRect(-170, 7, 340, 170)
  for (let i = 0; i < 105; i++) {
    const f = (noise(i) + .41 * t) % 1
    const h = f * 159 + 8
    const x = (noise(i + 19) - .5) * (i % 3 ? 333 : 27 + 75 * f)
    const w = (5 + 29 * noise(i + 5)) * Math.sin(f * Math.PI)
    polygon(c, i % 3 ? '#adf4efaf' : '#fff9bc', x - w, h, x, h - 1.9, x + w, h, x, h + 2)
  }
  c.restore()
  ripple(c, 0, 0, d, d, teal, 2.5)
  for (let i = 0; i < 6; i++) {
    const f = (t + noise(i)) % 1
    gull(c, f * 390 - 195, -122 + i * 27 + 31 * Math.sin(4 * f), (54 + 19 * i) * Math.sin(f * Math.PI), i + t * 12)
  }
  flare(c, 0, 7, 37)
}

export function farewell(c: Pen, t: number) {
  glow(c, 0, 12, 166, '#56bdcc', '#d9f3ec')
  const fall = ease(t * 1.55)
  for (let i = 0; i < 4; i++) {
    const f = clamp((t - i * .1 - .22) * 2)
    const d = 190 * f
    ripple(c, 0, 56, d, .26 * d, i % 2 ? teal : light, 4 * (1 - f) + .1)
  }
  feather(c, 46 * Math.sin(fall * 6), 171 * fall - 132, 2.7 * fall - 2.9, 166)
  flare(c, -49, 47, 32 * Math.sin(fall * Math.PI))
}

export function leaf(c: Pen, x: number, y: number, angle: number, w: number, green = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(w / 40, w / 40)
  const p = new Path2D('M-19 2Q-11 -15 20 -3Q6 13 -19 2Z')
  c.fillStyle = green ? '#559348' : '#c9521e'
  c.fill(p)
  polygon(c, green ? '#abc642' : '#ffa932', -18, 2, 18, -3, -6, 7)
  path(c, new Path2D('M-26 4L11 -2'), green ? '#305830' : '#832c1a', 1.7)
  c.restore()
}

export function hill(c: Pen, t: number) {
  const f = ease(t * 3)
  glow(c, 0, 0, 223 * f, '#f39b44', '#fffcce')
  disc(c, 37, -20, 114 * f, ramp(c, 0, -135, 0, 70, '#ff9c3f', '#ffe097', light))
  c.scale(f, f)
  const trunk = new Path2D('M-63 86Q-29 69 -28 20L-32 -10L-79 -42L-119 -48L-68 -49L-43 -35L-56 -73L-32 -40L-18 -35L-21 -78L-52 -99L-12 -86L-1 -32L57 -90L26 -42L96 -61L13 -25L-4 0Q-9 69 56 73L12 82L47 96Z')
  c.fillStyle = ramp(c, -18, 0, 22, 0, '#392636', '#9e4c23', '#552727')
  c.fill(trunk)
  const ground = new Path2D('M-193 122Q-2 16 196 116Q47 151 -193 122Z')
  c.fillStyle = ramp(c, 0, 63, 0, 128, '#8b5428', '#faaf3c', '#73352100')
  c.fill(ground)
  for (let i = 0; i < 128; i++) {
    const a = tau * noise(i)
    const r = Math.sqrt(noise(i + 33))
    const x = 137 * Math.cos(a) * r - 10
    const y = 54 * Math.sin(a) * r - 88 - 12 * Math.cos(x * .034)
    disc(c, x, y, 7 + 19 * noise(i + 4), ['#ad4224', '#dc5d26', '#ef8529', '#ffba45'][i % 4])
    leaf(c, x, y, i + t * 2, 26)
  }
  for (let i = 0; i < 23; i++) {
    const u = (noise(i) + t) % 1
    leaf(c, 246 * noise(i + 4) - 96 + 38 * Math.sin(i + u * 6), -112 + 254 * u, i + 7 * u, 33 * Math.sin(u * Math.PI))
  }
  flare(c, 48, 27, 53)
}
