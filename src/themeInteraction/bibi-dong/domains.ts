import { arc, burst, clamp, ease, gate, glow, gold, jade, jewel, lilac, line, petal, pulse, purple, ring, ruby, seed, star, stroke, tau, type Pen } from './ink'
import { vortex } from './light'
import { coronet, cortege, fang, scythe, slash, spider, web } from './relics'

function fissures(c: Pen, r: number, t: number, color: string, count = 18) {
  c.save()
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    const reach = r * ease(3 * t - seed(i)) * (0.55 + seed(i + 56) * 0.5)
    if (reach < 2) continue
    c.beginPath()
    c.moveTo(0, 0)
    for (let j = 1; j <= 10; j++) {
      const y = reach * (seed(i * 10 + j) - 0.5) * 0.11
      c.lineTo(j * reach / 10, y)
      if (j === 6) {
        c.lineTo(0.73 * reach, y + 0.11 * reach)
        c.moveTo(0.6 * reach, y)
      }
    }
    stroke(c, color + '42', 4)
    stroke(c, color, 0.85)
  }
  c.restore()
}

export function domain(c: Pen, r: number, t: number) {
  const bloom = ease(t * 3.8)
  const fall = gate(t, 0.76, 1)
  const radius = r * bloom * (1 - fall ** 2 * 0.44)
  glow(c, 0, 0, radius * 1.84, '#130322')
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8 + t
    glow(c, Math.cos(a) * radius * 0.7, Math.sin(a) * radius * 0.7, radius * 0.67, purple, 0.46)
  }
  c.save()
  c.scale(1.18, 0.9)
  web(c, radius * 1.21, 1.1 * bloom + t * 0.3, pulse(t), 7, 16)
  c.restore()
  vortex(c, radius, t, purple)
  ring(c, radius, t * 1.6, lilac, 24)
  ring(c, radius * 0.75, -t * 1.75, gold, 9)
  const rise = gate(t, 0.12, 0.5)
  spider(c, r * 0.91 * ease(rise) * (1 - fall * 0.48), rise - fall * 0.6, t)
  burst(c, r * 1.65, gate(t, 0.24, 0.93), lilac, 79)
  if (fall > 0) burst(c, r * 1.4, fall, gold, 36, true)
}

export function eternal(c: Pen, r: number, t: number) {
  const draw = ease(t * 3.4)
  const cut = gate(t, 0.34, 0.57)
  const impact = gate(t, 0.415, 1)
  glow(c, 0, 0, r * 1.7, '#021b22')
  glow(c, 0, 0, r * (0.87 + impact), '#0ec59e', 0.78)
  c.save()
  vortex(c, r * draw, t, jade, -1)
  c.rotate(-t * 4.3)
  for (let i = 0; i < 11; i++) {
    c.rotate(tau / 11)
    const d = r * (1.31 - ((t * 2 + i * 0.39) % 1)) * draw
    c.beginPath()
    c.moveTo(d, 0)
    c.bezierCurveTo(0.8 * d, -d * 0.5, -0.4 * d, -0.6 * d, 0, 0)
    stroke(c, '#35ffbc48', r * 0.027)
    stroke(c, jade, 1)
    star(c, d, 0, 0.038 * r, jade)
  }
  c.restore()
  burst(c, r * 1.45, gate(t, 0, 0.56), jade, 78, true)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    const angle = (1 - draw) * 1.8 - 0.9 + cut * 2.08
    c.translate(r * (0.82 - 0.28 * draw - 0.89 * cut), r * (0.45 - 0.8 * draw + cut * 0.84))
    c.scale(-1, 1)
    scythe(c, r * 0.81 * draw * (1 - ease(impact)), jade, angle)
    c.restore()
  }
  if (impact <= 0) return
  c.save()
  c.globalAlpha *= pulse(impact ** 0.58)
  fissures(c, r * 1.25, impact * 1.8, jade, 14)
  arc(c, r * 1.48 * ease(impact * 1.8), '#95ffdb99', 3 * (1 - impact))
  c.restore()
  for (const side of [-1, 1]) {
    slash(c, r * 1.64, side * 0.59, impact)
    slash(c, r * 1.34, side * 0.69, gate(impact, 0.1, 0.84), '#adffe4')
  }
  burst(c, r * 1.76, impact, jade, 90)
  star(c, 0, 0, 0.28 * r * pulse(impact ** 0.36), jade)
}

export function rift(c: Pen, r: number, t: number) {
  const torn = pulse(t) ** 1.8
  c.save()
  c.rotate(0.37)
  glow(c, 0, 0, r * 1.6, '#080519')
  vortex(c, r * torn, t, jade, -1)
  fissures(c, r * 1.1, t, '#43cec7', 11)
  c.scale(torn * 0.39 + 0.014, 1)
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.moveTo(0, -1.41 * r)
    for (const side of [1, -1]) {
      for (let j = 1; j <= 26; j++) {
        const width = r * pulse(j / 26) * (1.23 - i * 0.16 + seed(j + side) * 0.15)
        c.lineTo(width * side, r * (j / 13 - 1) * 1.41 * side)
      }
    }
    c.closePath()
    c.fillStyle = ['#15ffee55', '#bcffef', '#04020c'][i]
    c.fill()
  }
  glow(c, 0, 0, r * 0.7, '#780fff', 0.48)
  c.restore()
  for (let i = 0; i < 54; i++) {
    const p = (seed(i) + 1.85 * t) % 1
    const a = i * 2.4 - p * 2.7
    const d = r * (1.46 - p * 1.35)
    c.save()
    c.translate(Math.cos(a) * d, Math.sin(a) * d * 0.83)
    c.rotate(a + p)
    c.globalAlpha *= pulse(p)
    fang(c, r * (0.05 + seed(i + 33) * 0.19), r * 0.025, i % 2 ? jade : lilac)
    c.restore()
  }
}

export function eclipse(c: Pen, r: number, t: number) {
  const p = ease(t * 3)
  const strike = gate(t, 0.55, 0.85)
  const sun = r * (0.56 - strike * 0.45) * p
  glow(c, 0, 0, r * 1.72, '#350725')
  glow(c, 0, 0, sun * 2.04, ruby)
  vortex(c, sun * 1.4, t, ruby)
  burst(c, r * 1.61, t, ruby, 70, true)
  c.save()
  c.rotate(t * 1.8)
  for (let i = 0; i < 52; i++) {
    c.rotate(tau / 52)
    arc(c, sun * (1 + 0.15 * seed(i)), i % 3 ? ruby : gold, 2.8 * seed(i), 0, 0.04 + 0.31 * seed(i + 2))
  }
  c.restore()
  c.beginPath()
  c.arc(0, 0, sun, 0, tau)
  c.fillStyle = '#10091d'
  c.fill()
  stroke(c, '#ffe5c4', 1.8)
  cortege(c, r * 0.85 * p * (1 - strike ** 2), 1.3 * p + t * 0.94 + strike ** 2 * 1.7, t * 2.32, lilac)
  star(c, sun * Math.cos(4 * t), -sun * Math.sin(4 * t), r * 0.13, ruby)
  burst(c, r * 1.53, gate(t, 0.68, 1), ruby, 78)
  slash(c, r * 1.51, -0.25, gate(t, 0.76, 1), ruby)
}

export function decree(c: Pen, r: number, t: number) {
  const drop = ease(t * 3.4)
  const hit = gate(t, 0.26, 1)
  glow(c, 0, 0, r * 1.72, '#311238')
  for (let i = -4; i <= 4; i++) {
    const x = r * i * 0.27
    const height = (1.7 - Math.abs(i) * 0.18) * ease(3.1 * t - Math.abs(i) * 0.24)
    const top = r * (0.66 - height)
    const w = 0.116 * r
    c.beginPath()
    c.moveTo(x - w, 0.66 * r)
    c.quadraticCurveTo(x - w, top + 0.05 * r, x, top)
    c.quadraticCurveTo(x + w, top + 0.05 * r, x + w, 0.66 * r)
    const g = c.createLinearGradient(0, top, 0, 0.67 * r)
    g.addColorStop(0, '#ffdb82aa')
    g.addColorStop(0.55, '#b94bff55')
    g.addColorStop(1, '#d187ff00')
    c.fillStyle = g
    c.fill()
    stroke(c, '#ffdf9988', 1.2)
    star(c, x, top, 0.044 * r, gold)
  }
  c.save()
  c.translate(0, r * 0.69)
  c.scale(1, 0.21)
  ring(c, r * 1.28 * ease(hit * 2), t, gold)
  c.restore()
  c.save()
  c.translate(0, -r * (1.5 - drop))
  line(c, '#552860', 0.062 * r, 0, 0, 0, r * 1.19)
  line(c, gold, 0.035 * r, 0, 0, 0, r * 1.19)
  for (const y of [0.23, 0.42, 1.08]) jewel(c, 0, y * r, 0.067 * r, purple)
  glow(c, 0, 0, r * 0.65, gold, 0.52)
  coronet(c, r * 0.45)
  c.restore()
  burst(c, r * 1.37, hit, gold)
}

export function dawn(c: Pen, r: number, t: number) {
  burst(c, r * 1.36, t, gold, 45)
  glow(c, 0, r * 0.15, r * 1.38, '#ad638c', 0.6)
  c.save()
  c.scale(1, 0.18)
  glow(c, 0, 0, r * 1.43, gold, pulse(t))
  c.restore()
  for (let i = 0; i < 65; i++) {
    const p = clamp(1.5 * t - 0.5 * seed(i))
    const a = 2.4 * i - 1.8 * p
    const d = r * (0.13 + 1.2 * seed(i + 32)) * ease(p)
    petal(c, Math.cos(a) * d + r * (p - 0.4), Math.sin(a) * d * 0.69 - r * 0.42 * p,
      r * (0.014 + 0.051 * seed(i)) * pulse(p), a * 2 + 6 * p)
  }
  c.save()
  c.translate(0, r * (0.26 - 0.59 * t))
  c.globalAlpha *= 1 - gate(t, 0.4, 0.76)
  coronet(c, r * 0.39 * ease(5 * t))
  c.restore()
  star(c, 0, 0, r * 0.29 * pulse(gate(t, 0.4, 0.96)), gold)
}
