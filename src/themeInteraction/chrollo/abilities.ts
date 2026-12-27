import {
  book,
  clamp,
  closed,
  glint,
  glow,
  gold,
  ivory,
  jade,
  line,
  noise,
  out,
  page,
  palm,
  phase,
  red,
  ribbon,
  ring,
  spider,
  tau,
  violet,
  type Pen
} from './art'

const cold = '#79baff'
const solar = '#ff8125'
const crescent = new Path2D('M7 -16A18 18 0 1 0 7 16Q-14 0 7 -16Z')

function mark(p: Pen, sun: boolean, t: number) {
  const color = sun ? solar : cold
  glow(p, 0, 0, 42, color)
  p.fillStyle = '#110c1e'
  p.beginPath()
  p.arc(0, 0, 21, 0, tau)
  p.fill()
  ring(p, 21, color, 1.3)
  if (sun) {
    ring(p, 14, gold, 2.2)
    p.save()
    p.rotate(t * tau)
    for (let i = 0; i < 12; i++) {
      p.rotate(tau / 12)
      line(p, 15, 0, i % 2 ? 19 : 25, 0, gold, 1.6)
    }
    p.restore()
    line(p, 0, -8, 0, 8, ivory, 3.6)
  } else {
    p.fillStyle = '#b2dcff'
    p.fill(crescent)
  }
  line(p, sun ? -8 : -3, 0, sun ? 8 : 13, 0, ivory, 3.6)
}

export function burst(p: Pen, t: number, color: string, second: string, count: number) {
  p.save()
  p.globalCompositeOperation = 'lighter'
  p.globalAlpha *= (1 - clamp(t)) ** 1.3
  const r = out(t)
  glow(p, 0, 0, 75 * r, color, 0.8)
  ring(p, 95 * r, ivory, 1.8)
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + 0.14 * t
    const d = (41 + noise(i) * 86) * r
    const x = Math.cos(a)
    const y = Math.sin(a)
    const tail = Math.max(0, d - (8 + noise(i + 71) * 55) * (1 - t))
    const ink = i % 2 ? color : second
    line(p, tail * x, tail * y, d * x, d * y, ink, 0.45 + noise(i + 5) * 1.2)
    if (i % 5 === 0) glint(p, d * x, d * y, 2 + noise(i) * 4, ink)
  }
  p.restore()
}

export function eclipse(p: Pen, t: number, origin: number) {
  const strike = phase(t, 0.51, 1)
  const spiral = phase(t, 0, 0.53)
  const radius = (1 - spiral ** 5) * (46 + 29 * out(t * 9))
  glow(p, 0, 0, 120, '#170c2a', 0.93)
  p.save()
  p.globalAlpha *= 1 - phase(t, 0.49, 0.56)
  for (const sign of [1, -1]) {
    const sun = sign > 0
    const color = sun ? solar : cold
    const head = origin + tau * (spiral * 0.85 + spiral ** 3 * 0.46) + (sun ? 0 : Math.PI)
    p.save()
    p.lineCap = 'round'
    let lastX = radius * Math.cos(head)
    let lastY = radius * Math.sin(head)
    for (let i = 1; i <= 48; i++) {
      const u = i / 48
      const a = head - u * Math.PI
      const r = radius + u * (26 + 11 * Math.sin(t * 32 + i * 0.29))
      const x = r * Math.cos(a)
      const y = r * Math.sin(a)
      p.save()
      p.globalAlpha *= (1 - u) ** 1.3
      glow(p, x, y, 14, color, 0.76)
      line(p, lastX, lastY, x, y, color, 8 * (1 - u))
      line(p, lastX, lastY, x, y, ivory, 2.1 * (1 - u))
      line(p, lastX * 1.14, lastY * 1.14, x * 1.14, y * 1.14, color, 1)
      const dx = 0.75 + noise(i) * 0.65
      if (i % 4 === 0) glint(p, x * dx, y * dx, 4, color)
      else line(p, x * dx, y * dx, x * dx + y * 0.15, y * dx - x * 0.15, color, 0.78)
      p.restore()
      lastX = x
      lastY = y
    }
    p.restore()
    p.save()
    p.translate(radius * Math.cos(head), radius * Math.sin(head))
    mark(p, sun, t)
    p.restore()
  }
  p.restore()
  if (strike <= 0) return
  burst(p, strike, solar, cold, 106)
  p.save()
  const r = out(strike * 1.7)
  p.globalAlpha *= 1 - phase(strike, 0.48, 1)
  p.rotate(-0.25)
  p.save()
  p.scale(1.5, 0.26)
  ring(p, 87 * r, ivory, 3)
  glow(p, 0, 0, 112, gold)
  p.restore()
  p.save()
  p.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 38; i++) {
    const a = i * 2.4 - strike * 0.34
    const d = (42 + 82 * noise(i)) * r
    p.save()
    p.rotate(a)
    p.translate(d, 0)
    p.rotate(strike * 2)
    p.fillStyle = Math.sin(a) > 0 ? cold : solar
    p.beginPath()
    p.moveTo(-11 * noise(i), 0)
    p.lineTo(4, -1.2)
    p.lineTo(7, 1.4)
    p.fill()
    p.restore()
  }
  p.restore()
  for (let i = 0; i < 72; i++) {
    const a = (tau * i) / 72 + strike
    const x = 43 * r * Math.cos(a)
    const y = 43 * r * Math.sin(a)
    const color = y > 0 ? cold : solar
    glow(p, x, y, 9 + noise(i) * 20, color, 0.7)
    line(p, x, y, x * (1.1 + noise(i)), y * (1.1 + noise(i)), color, 0.73)
  }
  p.beginPath()
  p.arc(0, 0, 42 * r, 0, tau)
  p.fillStyle = '#110c1e'
  p.fill()
  ring(p, 42 * r, ivory, 1.9)
  ring(p, 40 * r, '#a4d6ff', 2, 0, Math.PI)
  ring(p, 40 * r, gold, 2, Math.PI, Math.PI)
  p.save()
  p.scale(r, r)
  p.fillStyle = '#a8d6ff'
  p.fill(new Path2D('M-35 12Q-20 35 22 17Q34 9 36 -4A36 36 0 0 1 -35 12'))
  p.restore()
  glow(p, 0, 0, 108, ivory, 1 - out(strike * 3.5))
  glint(p, 42 * r, 0, 12, cold)
  glint(p, -42 * r, 0, 12)
  p.restore()
}

export function capture(p: Pen, t: number, origin: number) {
  const seal = phase(t, 0.63, 0.79)
  const open = out(t * 6)
  glow(p, 0, 0, 120, '#170723')
  glow(p, 0, 0, 102, violet, 0.7 - 0.4 * seal)
  p.save()
  p.globalAlpha *= 1 - seal
  p.rotate(origin - t * tau)
  for (let i = 0; i < 12; i++) {
    p.rotate(-tau / 12)
    const r = 88 * open
    ring(p, r, i % 2 ? jade : violet, 1, 0, -0.42)
    line(p, r, 0, r + 9, 0, gold)
    glint(p, r + 9, 0, 3)
    const delay = ((i * 5) % 12) / 64
    const u = phase(t, delay, 0.52 + delay)
    p.save()
    p.rotate(-u * u * 3.2)
    const x = (104 - u ** 3 * 92) * open
    const h = Math.sin(u * Math.PI)
    p.globalAlpha *= clamp(h * 3)
    p.beginPath()
    p.moveTo(x, 0)
    p.bezierCurveTo(x, 37, x * 0.38, -29, 0, 0)
    p.strokeStyle = i % 2 ? '#84ffeda0' : '#bc85ffa0'
    p.lineWidth = 1
    p.stroke()
    ring(p, x, jade, 1.2, 0, 0.46)
    for (let j = 1; j < 5; j++) {
      const a = 0.18 * j
      glow(p, x * Math.cos(a), x * Math.sin(a), 6 - j, j % 2 ? jade : violet, 0.8)
    }
    glow(p, x, 0, 22, jade, 0.7)
    page(p, x, 0, h * 15, -u * tau, '#adfff6')
    p.restore()
  }
  p.restore()
  p.save()
  p.scale(1 - seal, 1)
  book(p, 0.82 * open, t * 9)
  p.restore()
  if (seal > 0) {
    p.save()
    p.scale(seal, 1)
    closed(p, 1.12)
    p.restore()
    const impact = phase(t, 0.76, 1)
    if (impact > 0) {
      burst(p, impact, red, gold, 48)
      p.save()
      p.globalAlpha *= 1 - impact
      palm(p, 29 + out(impact) * 40, ivory)
      p.restore()
    }
  }
}

export function unlock(p: Pen, t: number, power: number) {
  const k = out(t * 3.5)
  glow(p, 0, 0, 97, jade, 0.53)
  burst(p, t, jade, gold, 24 + Math.floor(power * 46))
  for (let i = 0; i < 4 + Math.floor(8 * power); i++) {
    const a = i * 2.4 + t
    const d = (48 + noise(i) * 54) * k
    page(p, Math.cos(a) * d, Math.sin(a) * d, 7 + noise(i) * 8, a + 4 * t)
  }
  book(p, k * (0.87 + power * 0.32), t * 4)
  glint(p, 0, 3, 15 + 8 * Math.cos(t * 10), jade)
}

export function charge(p: Pen, t: number) {
  const k = clamp(t)
  glow(p, 0, 0, 106, red, 0.28 + 0.42 * k)
  ring(p, 81, '#fcd4be70')
  ring(p, 81, gold, 2.5, -Math.PI / 2, tau * k)
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4
    const x = Math.cos(a) * 81
    const y = Math.sin(a) * 81
    const on = k * 4 >= i + 1
    glint(p, x, y, on ? 12 : 4, on ? jade : gold)
  }
  for (let i = 0; i < 28; i++) {
    const d = (noise(i) + t * 1.2) % 1
    const a = i * 2.4 + d
    const r = 110 - d * 66
    glow(p, r * Math.cos(a), r * Math.sin(a), 4, gold, Math.sin(d * Math.PI))
  }
  closed(p, 0.8 + 0.28 * k, k === 1 ? ivory : red)
}

export function doubleFace(p: Pen, t: number) {
  const split = out(phase(t, 0.21, 0.66))
  const angle = Math.sin(t * 8) * 0.09
  for (const sign of [-1, 1]) {
    const x = sign * 56 * split
    const sun = sign < 0
    glow(p, x, 0, 65, sun ? solar : cold, 0.6)
    page(p, x, 0, 44 * split, sign * (0.27 + angle))
    if (split > 0) {
      p.save()
      p.translate(x, 0)
      p.scale(split, split)
      mark(p, sun, t)
      p.restore()
    }
  }
  book(p, 0.73 * out(t * 9), t * 2)
  p.save()
  p.translate(0, -68 + (1 - out(t * 4)) * -55)
  ribbon(p, 126, Math.sin(t * 7) * 18)
  p.restore()
  glint(p, 0, -55, 9, red)
}

export function requiem(p: Pen, t: number) {
  for (let i = 0; i < 20; i++) {
    const x = (i - 9.5) * 9
    const h = (25 + noise(i) * 43 + (i === 9 ? 51 : 0)) * out(t * 5)
    glow(p, x, 47 - h, 26, solar, 0.55)
    p.fillStyle = '#170d20'
    p.fillRect(x, 47 - h, 9, h)
    line(p, x + 4, 47 - h, x + 4, 35 - h, red, 0.7)
    for (let j = 4; j < h; j += 5) {
      if (noise(i * j) < 0.48) continue
      p.fillStyle = gold
      p.fillRect(x + 3, 47 - j, 2.6, 1.8)
    }
    const a = (noise(i) + t) % 1
    glint(p, x + Math.sin(a * 8) * 8, 55 - a * 147, 4 * Math.sin(Math.PI * a), red)
  }
  spider(p, 0.78 * out(t * 4), t * 4)
  for (let i = 0; i < 9; i++) {
    const a = (noise(i) + t) % 1
    const x = (i - 4) * 24
    const y = 84 - 180 * a
    glow(p, x, y, 14, solar, Math.sin(a * Math.PI))
    page(p, x, y, 9 * Math.sin(a * Math.PI), a * 5, gold)
  }
}
