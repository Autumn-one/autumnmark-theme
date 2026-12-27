import {
  arc, clamp, cut, ease, fade, glint, glow, gold, guard, ice, ink, jade, katana, lightning,
  mint, noise, ramp, red, sparks, steel, tau, violet, white, type Pen
} from './blade'

export function onigiri(c: Pen, t: number, combo = false) {
  const colors = combo ? [red, gold, mint] : [mint, ice, white]
  for (let i = 0; i < 3; i++) {
    const p = ramp(t, i * 0.075, 0.82 + i * 0.09)
    if (p <= 0 || p >= 1) continue
    const sweep = ease(p * 3.8)
    c.save()
    c.globalAlpha *= fade(p, 0.23)
    c.rotate([-0.86, 0.84, -0.1][i])
    c.translate(0, (i === 2 ? 12 : -8) * p)
    cut(c, 0, (combo ? 205 : 122) * sweep, (i - 1) * 17, 13 * (1 - p), colors[i])
    glint(c, (sweep * 2 - 1) * 102, 0, 12 * (1 - p), colors[i])
    if (combo) lightning(c, 0, 178 * sweep, p, red)
    c.restore()
  }
  glint(c, 0, 0, 42 * Math.sin(Math.PI * clamp((t - 0.12) * 2)), white)
  sparks(c, t - 0.08, combo ? 52 : 23, combo ? 232 : 130, colors[0])
}

export function drawSword(c: Pen, t: number, twin = false) {
  const p = ramp(t, 0.21, 1)
  const d = ease(p * 3.8)
  c.save()
  c.rotate(twin ? -0.52 : -0.1)
  c.globalAlpha *= fade(t, 0.51)
  if (twin) {
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, side)
      c.translate(-48 * (1 - d), -22 + d * 9)
      cut(c, 0.04, 52 + 173 * d, 57 * d, 18 * (1 - p), ice)
      glint(c, d * 167, 10, 28 * (1 - p), ice)
      c.restore()
    }
  } else {
    c.save()
    c.globalAlpha *= fade(t * 2.1, 0.55)
    c.translate(68 + d * 91, 7)
    c.rotate(Math.PI)
    katana(c, 0, 0.88, true)
    c.restore()
    glint(c, 67 - d * 290, 7 - d * 3, 12 + 32 * clamp(t * 5) * (1 - p), gold)
    if (p > 0) {
      cut(c, 0, 328 * d, 4, 14 * (1 - p), gold)
      cut(c, 0.025, 286 * d, -11, 2 * (1 - p), white)
      for (let i = 0; i < 10; i++) {
        c.save()
        c.scale(i % 2 ? 1 : -1, i % 3 ? 1 : -1)
        c.translate(0, -p * 34 * noise(i))
        cut(c, 0, 220 * noise(i) * d, (12 + 65 * noise(i + 2)) * d, 1.4 * (1 - p), gold)
        c.restore()
      }
    }
  }
  sparks(c, p, 39, 226, twin ? ice : gold, 0)
  c.restore()
}

export function worlds(c: Pen, t: number) {
  const spin = ease(t * 1.28) * tau * 1.6
  const strike = ramp(t, 0.5, 1)
  c.save()
  c.globalAlpha *= ramp(t, 0, 0.09) * fade(t * 1.35, 0.65)
  c.scale(0.68 + 0.32 * ease(t * 5), 1)
  glow(c, 0, 0, 206, gold, 0.36)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * (68 - strike * 150), 3)
    c.scale(side, 1)
    c.rotate(spin)
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5
      arc(c, 114 - 5 * i, a, 1.03, 4 - i * 0.7, i % 2 ? red : gold)
      arc(c, 119, a, 0.8, 1, white)
    }
    c.translate(19, 0)
    katana(c, side === 1 ? 1 : 2, 0.63)
    c.restore()
  }
  c.translate(-55, 5)
  katana(c, 0, 0.72)
  c.restore()
  if (!strike) return
  const d = ease(strike * 4)
  cut(c, -0.44, 435 * d, -6, 37 * (1 - strike), gold)
  cut(c, 0.33, 390 * d, 38, 18 * (1 - strike), red)
  glint(c, 0, 0, 98 * (1 - strike), white)
  sparks(c, strike, 72, 323, gold, -0.44)
}

export function charge(c: Pen, seconds: number, power: number) {
  glow(c, 0, 0, 135, violet, 0.24 + power * 0.42)
  const spin = seconds * 1.8 + power * 1.45
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(i * tau / 3 + spin)
    const lit = clamp(power * 3 - i)
    arc(c, 83, -1, 1.86, 2, '#434751')
    arc(c, 83, -1, 1.86 * lit, 3, mint)
    arc(c, 89, -1, 1.86 * lit, 1, white)
    for (let k = 0; k < 10; k++) {
      const angle = 0.2 * k + 1
      const r = 61 + (1 - (seconds + noise(k)) % 1) * 81
      glow(c, Math.cos(angle) * r, Math.sin(angle) * r, 3.5, steel[i], 0.7)
    }
    c.translate(-28, -53)
    katana(c, i, 0.51)
    if (lit > 0) {
      glow(c, 39, -1, 30, mint, lit * 0.8)
      glint(c, 82, -10, lit * (10 + Math.sin(seconds * 8) * 4), mint)
      if (lit === 1) lightning(c, -0.12, 78, seconds * 2, mint)
    }
    c.restore()
  }
  c.save()
  c.rotate(-spin * 0.34)
  guard(c, 22 + 12 * power, gold)
  c.restore()
}

const dragon = new Path2D('M-115 12Q-82 -17 -116 -46L-52 -26 -83 -66 -19 -33 8 -35 25 -19 61 -12 77 -23 73 3 52 9 41 22 34 8 0 9 29 31 62 24 50 40 10 52 -37 25 -72 44 -56 21 -94 39Z')
const horn = new Path2D('M-11 -29Q-64 -55 -99 -110L-64 -82 -76 -117 -43 -67 -2 -39Z')

function dragonHead(c: Pen) {
  c.fillStyle = ink
  c.strokeStyle = mint
  c.lineJoin = 'round'
  c.lineWidth = 3
  c.fill(dragon)
  c.stroke(dragon)
  c.fillStyle = gold
  c.fill(horn)
  c.fillStyle = jade
  c.fill(new Path2D('M-94 -37L-8 -12 -64 2 -31 2 -57 21 -22 17 -14 28 -72 44 -56 21 -94 39 -61 -4Z'))
  c.fillStyle = white
  c.fill(new Path2D('M-18 -19L18 -11 0 -7ZM36 8L39 18 47 7ZM55 -6L68 -14 65 -4Z'))
  for (const side of [1, -1]) {
    c.beginPath()
    c.moveTo(57, -4)
    c.bezierCurveTo(95, -62 * side, 128, 54 * side, 183, -22 * side)
    c.lineWidth = 1.7
    c.strokeStyle = gold
    c.stroke()
  }
  glint(c, 5, -12, 20, red)
}

export function dragonStrike(c: Pen, t: number, power: number) {
  c.save()
  c.rotate(-0.34)
  const size = 0.56 + 0.55 * power
  c.scale(size, size)
  const hit = ramp(t, 0.39, 1)
  const x = -208 + 385 * ease(t * 1.42) + hit * 230
  c.globalAlpha *= ramp(t, 0, 0.12)
  c.save()
  c.globalAlpha *= fade(t * 1.26, 0.57)
  for (let i = 42; i >= 0; i--) {
    const d = i / 42
    const y = Math.sin(d * tau * 1.54 - t * 9) * 75 * Math.sin(d * Math.PI)
    const r = (1 - d) * 44 + 3
    c.save()
    c.translate(x - i * 10, y)
    c.rotate(Math.sin(d * 13 - t * 8) * 0.52)
    glow(c, 0, 0, r * 1.8, jade, 0.5)
    c.fillStyle = ink
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.fill()
    arc(c, r, 0.6, 1.8, 2, mint)
    arc(c, r * 0.75, -1.8, 2.4, 1, gold)
    cut(c, 0.8, r * (1.45 + noise(i) * 0.92), -r, r * 0.38, mint)
    c.restore()
  }
  c.translate(x, 0)
  dragonHead(c)
  c.restore()
  if (hit > 0) {
    const blast = ease(hit * 4)
    for (let i = -1; i <= 1; i++) {
      cut(c, 0.12 * i, (446 - i * 66) * blast, 85 * i, 34 * (1 - hit), i === 0 ? mint : jade)
    }
    for (let i = 0; i < 5; i++) lightning(c, i * tau / 5 + 0.1, (180 + i * 35) * blast, hit, i % 2 ? violet : red)
    sparks(c, hit, 85, 398, mint)
    glint(c, 0, 0, 135 * (1 - hit), mint)
  }
  c.restore()
}

export function tornado(c: Pen, t: number) {
  const grow = ease(t * 2.65)
  const lift = 342 * grow
  const spin = t * tau * 2.25
  c.save()
  c.translate(0, 120 * grow - 45 * ramp(t, 0.65, 1))
  glow(c, 0, -lift * 0.47, 225 * grow, jade, 0.25)
  c.save()
  c.scale(1, 0.25)
  for (let i = 0; i < 4; i++) arc(c, (105 + 28 * i) * grow, spin + i * 1.5, 4, 6 - i, i % 2 ? jade : mint)
  c.restore()
  for (let i = 0; i < 29; i++) {
    const p = (i + (t * 26) % 1) / 29
    const r = (22 + 206 * p ** 1.7) * grow
    const a = spin - p * 9
    c.save()
    c.globalAlpha *= Math.min(1, (1 - p) * 11)
    c.translate(Math.sin(p * 6 - spin * 0.7) * 34 * p, -lift * p)
    c.rotate(-0.18 + p * 0.26)
    c.scale(1, 0.235)
    arc(c, r, a, tau, 45, '#031310d9')
    arc(c, r + 6, a, 3.9, 12, jade)
    arc(c, r, a + 0.5, 2.65, 3.5, white)
    if (i % 3 === 0) {
      arc(c, r * 1.35, a + Math.PI, 4.5, 7, mint)
      arc(c, r * 1.41, a + Math.PI, 2.9, 3, white)
      glint(c, r * Math.cos(a), r * Math.sin(a), 21, ice)
    }
    c.restore()
  }
  for (let i = 0; i < 66; i++) {
    const p = (noise(i + 10) + t * 1.5) % 1
    const a = i * 0.78 + spin * (1 + noise(i))
    const r = grow * (53 + p * 210 + 64 * noise(80 + i))
    c.save()
    c.translate(r * Math.cos(a), 0.2 * r * Math.sin(a) - p * lift)
    c.rotate(a)
    c.fillStyle = i % 3 ? mint : gold
    c.fillRect(-5, -1, 2 + 14 * noise(33 + i), 1 + 3 * noise(i))
    c.restore()
  }
  glint(c, 0, 0, 63 * grow, ice)
  c.restore()
}

export function asura(c: Pen, t: number) {
  const turn = -ease(t * 1.52) * Math.PI * 0.84
  const hit = ramp(t, 0.53, 1)
  const close = ramp(t, 0.42, 0.63) ** 2
  const expand = ease(t * 4)
  const r = (206 - 150 * close) * expand
  glow(c, 0, 0, 262 * expand, violet, 0.36)
  c.save()
  c.rotate(turn)
  c.globalAlpha *= fade(t * 1.49, 0.84)
  for (let i = 0; i < 3; i++) {
    c.rotate(tau / 3)
    arc(c, r + 31, -0.76, 1.68, 3, gold)
    arc(c, r + 41, -0.6, 1.36, 1, violet)
    for (let j = -1; j <= 1; j++) {
      c.save()
      c.rotate(j * 0.49)
      c.translate(r + (j ? 0 : 16), 0)
      c.rotate(Math.PI)
      const k = j + 1
      glow(c, 35, 0, 48, steel[k], 0.52)
      katana(c, k, expand * (j ? 0.81 : 0.98))
      glint(c, 5, 0, 12, gold)
      c.restore()
    }
  }
  guard(c, 43 * expand, gold)
  c.restore()
  if (hit > 0) {
    for (let i = 0; i < 9; i++) {
      const a = (i % 3) * tau / 3 + (Math.floor(i / 3) - 1) * 0.18
      const p = ramp(hit, i * 0.018, 1)
      if (!p) continue
      const l = ease(p * 4) * (i % 2 ? 249 : 319)
      cut(c, a - 0.35, l, 19, 16 * (1 - p), i % 3 === 1 ? red : violet)
      if (i % 3 === 0) lightning(c, a, l, hit, red)
    }
    glint(c, 0, 0, 131 * (1 - hit), violet)
    sparks(c, hit, 84, 342, violet)
  }
}
