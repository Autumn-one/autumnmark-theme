import {
  type Pen,
  tau,
  PI,
  cos,
  sin,
  seed,
  ease,
  clamp,
  gold,
  white,
  ice,
  jade,
  ruby,
  gradient,
  line,
  orbit,
  wash,
  streak,
  scatter,
  oval
} from './art'

function shard(
  c: Pen,
  x: number,
  y: number,
  angle: number,
  size: number,
  hue: string,
  phase: number
) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(0.58 + 0.44 * cos(phase), 1)
  c.beginPath()
  c.moveTo(-0.36 * size, -size * 0.22)
  c.lineTo(size * 0.17, -size)
  c.lineTo(size * 0.35, size * 0.28)
  c.lineTo(-size * 0.1, size * 0.84)
  c.closePath()
  c.fillStyle = gradient(c, -size, size, white, hue + 'da', '#150c2aeb', hue + '71')
  c.fill()
  line(c, hue, 1.4)
  c.beginPath()
  c.moveTo(-0.36 * size, -size * 0.22)
  c.lineTo(size * 0.35, size * 0.28)
  c.lineTo(size * 0.17, -size)
  c.lineTo(-size * 0.1, size * 0.84)
  line(c, white, 0.79, 0.88)
  c.restore()
}

export function glass(c: Pen, r: number, t: number, twin = false) {
  const a = 0.5 - t
  c.save()
  c.rotate(a)
  c.scale(0.78, 1)
  const radius = r * ease(t * 3.6)
  wash(c, 0, 0, radius * 1.5, ice, 0.42)
  oval(
    c,
    0,
    0,
    radius,
    radius,
    gradient(c, -radius, radius, '#7cebe5aa', '#28395fa8', '#221424a8', '#ed97c6b0')
  )
  orbit(c, radius, gold, 2)
  orbit(c, radius * 1.08, ice)
  for (let i = 0; i < 6; i++) {
    orbit(c, radius * 1.16, gold, 2, 0.93, (tau * i) / 6 - t * 2, 0.35)
    c.rotate(tau / 6)
    streak(c, 0, radius, r * 0.26, white)
  }
  if (twin) {
    shard(c, 0, 0, -a, r * 0.6, jade, 0)
    streak(c, 0, 0, r, ice)
  }
  c.restore()
}

export function charge(c: Pen, radius: number, seconds: number, power: number) {
  const r = radius * (0.6 + 0.4 * power)
  wash(c, 0, 0, r * 1.32, '#171229')
  for (let i = 0; i < 22; i++) {
    const progress = (seconds * 0.78 + seed(i)) % 1
    const a = i * 2.4 + seconds + progress * 1.65
    const d = r * (1.38 - progress)
    c.save()
    c.globalAlpha *= sin(PI * progress)
    const hue = i % 3 ? ice : ruby
    orbit(c, d, hue, 1.1, 0.64, a - 0.52, 0.52)
    shard(
      c,
      d * cos(a),
      d * sin(a),
      a - 0.6,
      r * (0.04 + seed(i + 72) * 0.11),
      hue,
      seconds * 5 + i
    )
    c.restore()
  }
  orbit(c, r * 0.73, ice, 1.1, 0.48)
  orbit(c, r * 0.73, gold, 3, 1, -PI / 2, tau * power)
  const gem = r * (0.21 + 0.024 * sin(seconds * 10))
  wash(c, 0, 0, r * 0.57, ruby)
  shard(c, 0, 0, 0, gem * 1.8, ruby, 0.56 * sin(seconds * 5))
  streak(c, 0, 0, gem * (1.4 + power * 1.5), ruby)
}

export function rupture(c: Pen, r: number, t: number, power: number) {
  const pulse = ease(t * 2.35)
  const radius = r * (0.56 + 0.44 * power)
  wash(c, 0, 0, radius * pulse, '#4161bb', 0.76)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate((PI * i) / 3 + t)
    c.scale(1, 0.31 + t * 0.4)
    orbit(c, radius * pulse, ice, 6, 0.23)
    orbit(c, radius * pulse, white, 1.7)
    c.restore()
  }
  for (let i = 0; i < 58; i++) {
    const a = i * 2.4 + t * 0.54
    const d = radius * (0.26 + seed(i)) * ease(t * 1.65)
    shard(
      c,
      d * cos(a),
      d * sin(a),
      a + PI / 2 + t * (seed(i + 1) - 0.45) * 6,
      radius * (0.04 + seed(i + 8) * 0.12) * (1 - t),
      i % 3 ? ice : ruby,
      i + 8 * t
    )
  }
  for (let i = 0; i < 5; i++) {
    c.rotate(tau / 5)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-r * 0.1, -r * pulse, r * 0.47, -r * 0.25, r * 0.72, -r * pulse)
    line(c, ruby, 7 * (1 - t), 0.39)
    line(c, white, 1.3)
  }
  streak(c, 0, 0, r * (1.3 - t), ice)
  scatter(c, radius * 1.4, t, gold, 124)
}

export function abyss(c: Pen, radius: number, t: number, origin: number) {
  const gather = ease(t * 2.2)
  const collapse = clamp((t - 0.32) / 0.18) ** 2
  const blast = ease((t - 0.49) * 2.5)
  const r = radius * (0.42 + 0.58 * gather)
  const heart = r * (0.46 - collapse * 0.39 + blast * 0.24)
  c.save()
  c.rotate(origin - t * 4.4)
  wash(c, 0, 0, r * 1.46, '#390928', 0.94)
  for (let i = 0; i < 9; i++) {
    c.rotate(-tau / 9)
    c.save()
    c.scale(r, r)
    c.beginPath()
    c.moveTo(0, -0.18)
    c.bezierCurveTo(0.92, -0.6, -0.3, -1.18, -0.82, -0.66)
    c.bezierCurveTo(-0.14, -1.09, 0.74, -0.51, 0, -0.18)
    c.fillStyle = gradient(c, 0, -1, '#ff8c82', '#bd072aaf', '#ff155013')
    c.fill()
    line(c, ruby, 0.008, 0.87)
    c.restore()
  }
  for (let i = 0; i < 43; i++) {
    const a = (tau * i) / 43 - 0.95 * gather + 2.2 * blast * seed(i)
    const spread = seed(i) * 0.44 + 0.68
    const d = radius * spread * (1.5 - 0.5 * gather - 0.93 * collapse + 1.25 * blast)
    const size = radius * (0.07 + 0.16 * seed(i + 56)) * (1 - blast * 0.47)
    shard(c, d * cos(a), d * sin(a), a + 0.58 + blast * i, size, i % 5 ? ruby : gold, i + t * 8)
  }
  c.restore()
  wash(c, 0, 0, heart * 1.68, ruby)
  oval(c, 0, 0, heart, heart, gradient(c, -heart, heart, '#480820', '#090315', '#2b0615'))
  orbit(c, heart, ruby, 8, 0.4)
  orbit(c, heart, '#ffdeba', 1.7)
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12 - t * 4
    orbit(c, heart * (1.1 + seed(i) * 0.3), i % 2 ? ruby : gold, 1.2, 0.95, a, 0.34)
    streak(c, heart * cos(a), heart * sin(a), heart * (i % 3 ? 0.16 : 0.48), ruby)
  }
  const split = clamp((t - 0.19) / 0.28)
  c.save()
  c.rotate(-0.23)
  c.beginPath()
  c.moveTo(0, -heart * split)
  for (let i = 1; i <= 10; i++) {
    const x = (seed(i) - 0.5) * heart * 0.2
    const y = (i / 5 - 1) * heart * split
    c.lineTo(x, y)
    if (i % 3 === 0) {
      c.lineTo(x + sin(i * 2) * heart * 0.5, y + 0.15 * heart)
      c.moveTo(x, y)
    }
  }
  line(c, ruby, 5, split * 0.7)
  line(c, white, 1.35, split)
  c.scale(0.08 + 0.22 * blast, 1)
  wash(c, 0, 0, heart + radius * blast, ruby, split)
  c.restore()
  const flash = clamp(1 - 6.2 * Math.abs(t - 0.515))
  streak(c, 0, 0, radius * (0.19 + 1.2 * flash), ruby)
  if (blast) {
    orbit(c, radius * blast * 1.35, gold, 2, 1 - blast)
    scatter(c, radius * 1.46, (t - 0.49) * 1.95, ruby, 192, -1.55)
  }
}
