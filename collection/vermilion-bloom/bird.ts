import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, blood, burst, ember, flare, glow, gold, light, orb, ramp, shape, star, swirl, trace, wisps } from './paint'

const plume = new Path2D('M0 0C21-5 16-23 57-25L50-18Q61-24 76-25L70-19Q88-26 100-42C93-14 82-11 71-8L78-8Q65 1 49 1L54 3Q27 11 0 0')
const shaft = new Path2D('M-2 0C34-12 65-4 96-35Q78-8 34-4Z')
const barbs = new Path2D('M24-6L43-20L33-7L59-15L50-9L63-10L38-4L49 1L26-4Z')

export function feather(c: Pen, x: number, y: number, angle: number, size: number, bright = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 100, size / 100)
  const ink = bright
    ? ramp(c, 18, 4, 95, -35, '#dd3519', '#ff8021', '#ffda50', light)
    : ramp(c, 3, 3, 93, -35, '#920e28', '#e21a19', '#ff670f', '#ffbd27')
  shape(c, plume, ink, '#fff0ab', 1.1)
  shape(c, barbs, '#ffde5e9c')
  shape(c, shaft, bright ? '#fffdd9' : '#ffdd70')
  c.restore()
}

function wing(c: Pen, side: number, spread: number, lift: number, time: number) {
  c.save()
  c.scale(side * (.17 + .83 * spread), 1)
  c.rotate(lift)
  for (let i = 0; i < 10; i++) {
    const f = i / 9
    const angle = -1.18 + f * 1.97 * spread + .07 * Math.sin(time * 19 - 3 * f)
    feather(c, 9 + f * 24, -3 - 22 * f, angle, 169 - f * 88 + Math.sin(f * 4.4) * 48, i % 4 === 0)
  }
  for (let i = 0; i < 7; i++) feather(c, 2, 0, -.88 + i * .266 * spread, 112 - i * 7, i % 2 === 1)
  for (let i = 0; i < 5; i++) feather(c, 3, 0, -.64 + i * .31 * spread, 72 - i * 8, true)
  c.restore()
}

const neck = new Path2D('M-2 66Q-7 23-20 9Q-38-11-16-36Q-3-54-21-62L-46-55Q-44-67-32-69C-29-85-4-75 22-94L10-78L46-89L17-63L39-64Q11-54 16-43C22-24 28-16 20 5Q3 27-2 66')
const breast = new Path2D('M-33-68C12-76 10-56-5-30Q-21-12-5 8L3-14L0 34Q26-1 11-38Q4-52 17-67Q-6-61 1-69Q-13-77-33-68')
const crest = new Path2D('M-22-74C9-97 29-79 54-128Q48-85 16-77Q54-80 67-98Q51-67 6-66Z')
const beak = new Path2D('M-47-54Q-48-69-30-70L-24-64Q-39-63-47-54')
const tail = new Path2D('M0 5C92 82-86 105 8 196C-117 127 46 79 0 5M-6 14C23 83-87 112-37 166Q-78 134-37 77Z')

export function vermilion(c: Pen, t: number) {
  const rise = ease((t - .06) * 3)
  const far = clamp((t - .73) * 3.8) ** 2
  const size = .13 + .87 * rise + .22 * far
  glow(c, 0, 0, 224 * size, '#ff8b13')
  c.save()
  c.translate(0, 48 * (1 - rise) - 170 * far + Math.sin(13 * t) * 9)
  c.scale(size, size)
  for (let i = -2; i <= 2; i++) {
    c.save()
    c.rotate(.32 * i + .19 * Math.sin(t * 13 + i))
    c.scale(i % 2 ? -1 : 1, 1 - .11 * Math.abs(i))
    shape(c, tail, ramp(c, 0, 0, 0, 196, '#a81526', '#ff6221', '#ffbd15', '#ff572600'), light, .85)
    c.restore()
  }
  const lift = .5 * Math.sin(t * 14 + 1.42) - .06
  for (const side of [-1, 1]) wing(c, side, rise, lift, t)
  shape(c, crest, ramp(c, 0, -67, 53, -114, '#ff5513', gold, light), '#ff8215')
  shape(c, neck, ramp(c, 17, -73, 0, 41, '#ff9917', '#d51c18', '#aa0e27', '#ff780c'), light, 2)
  shape(c, breast, ramp(c, 0, -70, 0, 25, '#fff87f', gold, '#ff5423'))
  shape(c, beak, '#ffbf23', light)
  trace(c, new Path2D('M-30-72L-19-68L-9-73'), '#741735', 2.6)
  orb(c, -20, -71, 2.35, '#ffffea')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 4; i++) feather(c, 0, i * 9, -.16 + i * .13, 56 - i * 8, i === 0)
    c.restore()
  }
  flare(c, 0, 1, 28 + 12 * Math.cos(t * 21))
  c.restore()
}

function sunwheel(c: Pen, a: number, r: number) {
  c.save()
  c.rotate(a)
  arc(c, r, 0, tau, '#b42b12aa', 3.3)
  arc(c, r - 3, 0, tau, '#ffcc3e', 2)
  arc(c, r - 17, 0, tau, '#de580e')
  for (let i = 0; i < 48; i++) {
    c.rotate(tau / 48)
    if (i % 6 === 0) {
      star(c, r, 0, 21, '#ed5719', Math.PI / 2)
      star(c, r, 0, 15)
    } else {
      c.fillStyle = '#ec6b20b0'
      c.fillRect(r - 13, -1, i % 3 ? 6 : 10, 2)
    }
  }
  c.restore()
}

export function ascension(c: Pen, t: number) {
  const open = ease(t * 4)
  const a = 8.7 * t
  glow(c, 0, 0, 242 * open, '#ff8023')
  wisps(c, t, 200 * open, 1)
  sunwheel(c, a * .28, 18 + 142 * open)
  for (let i = 0; i < 4; i++) {
    swirl(c, a + i * Math.PI / 2, 189 * open, 32, 1, i % 2 ? '#f43212' : '#ff891c')
  }
  vermilion(c, t)
  burst(c, Math.max(0, t - .14), 109, 251)
  flare(c, 0, 0, 88 * (1 - ease(t * 2.7)))
}

export function ward(c: Pen, t: number) {
  const spread = ease(t * 4)
  c.save()
  c.scale(spread, spread)
  glow(c, 0, 0, 195)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 7; i++) feather(c, 0, 111 - i * 18, -1.19 + i * .19 * spread, 168 - i * 4, i % 3 === 0)
    c.restore()
  }
  const shield = new Path2D('M0-110Q36-57 84-62Q76 52 0 118Q-80 42-84-62Q-28-55 0-110')
  shape(c, shield, ramp(c, 0, -90, 0, 121, '#ffb416', '#db251ed4', '#7d0c24'), light, 4)
  c.scale(.89, .89)
  trace(c, shield, gold, 2)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    const line = new Path2D('M0 91Q50 42 67-41Q42-32 13-67M32-21L46-27L39-8M23 48L37 29L38 11')
    trace(c, line, '#ffe284', 1.7)
    star(c, 0, -79, 13, light)
    c.restore()
  }
  blood(c, 0, 0, 48 + 8 * Math.sin(t * 11))
  c.restore()
  burst(c, t, 53, 207)
}

export function charge(c: Pen, t: number) {
  const p = ease(t)
  const r = 70 + 96 * p
  sunwheel(c, 2 * t, r)
  for (let i = 0; i < 6; i++) {
    const a = tau * i / 6 - t * 3
    feather(c, r * Math.cos(a), r * Math.sin(a), a + 1.91, 43 + p * 40, i % 2 === 1)
  }
  for (let i = 0; i < 66; i++) {
    const u = (noise(i) + t * .97) % 1
    const d = 207 * (1 - u)
    const a = i * 2.4 + u * 2.4
    star(c, d * Math.cos(a), d * Math.sin(a), 8 * u, i % 2 ? ember : gold, a)
  }
  blood(c, 0, 0, 26 + p * 42 + 5 * Math.sin(16 * t))
  if (t > 1) flare(c, 0, 16, 21 + 6 * Math.cos(16 * t))
}

export function firefall(c: Pen, t: number) {
  const hit = clamp((t - .21) / .79)
  const spread = ease(hit * 2.4)
  for (let i = -6; i <= 6; i++) {
    const p = clamp(t * 4.2 - Math.abs(i) * .139)
    if (p <= 0 || p >= 1) continue
    c.save()
    c.translate(i * 19 * (2 - p), -310 * (1 - p * p) + 3 * i)
    c.rotate(-i * .087)
    const meteor = new Path2D('M-4 8L-14-155L0-259L14-165L4 8Z')
    shape(c, meteor, ramp(c, 0, -230, 0, 3, '#ff621100', ember, gold, light))
    flare(c, 0, 0, i ? 19 : 53)
    c.restore()
  }
  if (!hit) return
  glow(c, 0, -46, 196 * spread)
  for (let i = 0; i < 32; i++) {
    const f = (i - 16) / 16
    const u = (noise(i + 11) + 1.8 * hit) % 1
    const x = f * 178 * (.55 + u * .66)
    const y = -u * spread * (201 + 97 * noise(i + 53) - Math.abs(f) * 114)
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x * .7, y * .38, f * 62, 1)
    c.strokeStyle = ramp(c, x, y, f * 62, 0, '#ff431cff', '#ffa40088', '#ffb83400')
    c.lineWidth = 1 + 2 * noise(i)
    c.stroke()
    star(c, x, y, Math.sin(Math.PI * u) * 8, i % 2 ? gold : ember, f * .4)
  }
  c.save()
  c.scale(1, .31)
  for (let i = 0; i < 3; i++) {
    const r = 246 * ease(hit * 1.55 - i * .15)
    arc(c, r, 0, tau, i === 1 ? light : gold, 6 - i * 2)
  }
  c.restore()
  for (let i = -11; i <= 11; i++) {
    const f = 1 - Math.abs(i) / 13
    const length = spread * (216 * f + 37) * (.65 + .35 * Math.sin(t * 16 + i))
    feather(c, i * 12 * spread, 9, -1.2 + i * .11, length, i % 2 === 0)
  }
  flare(c, 0, 0, 135 * (1 - hit))
  burst(c, hit, 86, 249)
}
