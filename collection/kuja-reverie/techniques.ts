import type { Pen } from './api'
import { arc, arrow, beam, ease, fragments, glitter, glow, gold, heart, ice, light, noise, petal, petrify, pulse, rose, serpent, star, step, stroke, tau } from './art'

export function kiss(c: Pen, t: number, passes = 1) {
  for (let i = 0; i < passes; i++) {
    const q = step(t, i * .09, 1 - (passes - 1 - i) * .09)
    if (!q || q === 1) continue
    const flight = step(q, 0, .31)
    const hit = step(q, .28, 1)
    c.save()
    c.rotate((i - (passes - 1) / 2) * .94 - .29)
    c.globalAlpha *= 1 - hit ** 1.6
    const x = -142 * (1 - flight)
    glow(c, x, 0, 60 + 33 * hit, rose, .7)
    const trace = new Path2D()
    trace.moveTo(x - 89 * (1 - hit), 0)
    trace.lineTo(x, 0)
    beam(c, trace, rose, 4)
    heart(c, x, 0, 13 + 18 * pulse(hit), -.95 + hit, rose, true)
    if (hit > 0) {
      heart(c, 0, 0, 30 + 95 * ease(hit), .28, rose)
      star(c, 0, 0, 95 * pulse(hit ** .42), light, .3)
      glitter(c, hit, 15, 106)
    }
    c.restore()
  }
}

export function bow(c: Pen, power: number, time: number) {
  const r = 46 + 53 * power
  glow(c, 0, 0, r * 1.85, rose, .58)
  heart(c, 0, 0, r, -Math.PI / 2)
  const string = new Path2D()
  string.moveTo(-.3 * r, -r)
  string.lineTo(-(power + .25) * r, 0)
  string.lineTo(-.3 * r, r)
  beam(c, string, gold, 2.5)
  for (let i = -2; i <= 2; i++) {
    const a = i * .21
    const x = (1.3 - power * .75) * r
    arrow(c, x, Math.sin(a) * r * 1.65, a, r * 1.94, 15 - Math.abs(i) * 2, i ? rose : gold)
  }
  for (let i = 0; i < 26; i++) {
    const q = (noise(i) + time * 1.5) % 1
    const a = i * 2.4 + q * .75
    const d = r * (2.2 - q * 1.5)
    star(c, d * Math.cos(a), d * Math.sin(a), pulse(q) * 7, i % 2 ? light : '#ffb0d9')
  }
  arc(c, r * 1.23, -Math.PI / 2, power * tau, gold, 2)
}

export function volley(c: Pen, t: number, power: number) {
  const draw = step(t, 0, .16)
  const n = 3 + Math.round(power * 5)
  c.save()
  c.globalAlpha *= 1 - step(t, .12, .44)
  bow(c, power * (1 - draw), t)
  c.restore()
  for (let i = -n; i <= n; i++) {
    const p = step(t, .08 + .13 * noise(i), .84 + noise(i + 34) * .16)
    if (!p || p === 1) continue
    const a = i / n * .64
    const d = (p * (341 + 139 * noise(i + 56)) + 58) * (.73 + power * .27)
    c.save()
    c.globalAlpha *= 1 - p ** 2
    arrow(c, Math.cos(a) * d, Math.sin(a) * (d + 48), a, 130 + p * 70, 10 + 7 * pulse(p), i % 3 ? rose : gold)
    c.restore()
  }
  glitter(c, t, 28, 178)
}

export function mellow(c: Pen, t: number, origin: number) {
  const sweep = ease(step(t, 0, .48))
  const a = origin + sweep * tau
  const impact = step(t, .66, 1)
  const freeze = step(t, .32, .69)
  glow(c, 0, 0, 240, rose, .87 * pulse(t))
  c.save()
  c.globalAlpha *= (1 - step(t, .55, .85))
  serpent(c, 151, a, sweep * tau * .94, 13)
  star(c, 151 * Math.cos(a), 151 * Math.sin(a), 33 * pulse(sweep))
  c.restore()
  for (let i = 0; i < 5; i++) {
    const q = step(t, .045 + i * .09, .61 + i * .09)
    if (q === 0 || q === 1) continue
    const radius = 30 + (q ** 1.45) * 238
    c.save()
    c.globalAlpha *= pulse(q) ** .63
    heart(c, 0, 0, radius, 0, i > 2 ? '#ff8ecf' : rose)
    for (const sign of [-1, 1]) {
      star(c, sign * radius * .74, -radius * .74, 12 + q * 8, '#fff3fa')
    }
    c.restore()
  }
  if (!impact) {
    petrify(c, 68 * ease(t * 5) + 7 * pulse(t * 1.4), freeze)
  } else {
    glow(c, 0, 0, 180, ice, 1 - impact)
    fragments(c, impact, 44, 165)
    glitter(c, impact, 46, 224, ice)
  }
  glitter(c, t, 52, 211)
}

export function ninefold(c: Pen, t: number, origin: number) {
  const spin = ease(step(t, 0, .51))
  const strike = step(t, .41, 1)
  const radius = 172 * ease(t * 6) + 16 * Math.sin(t * 13)
  glow(c, 0, 0, 219, '#a04dff', pulse(t) * .72)
  c.save()
  c.globalAlpha *= 1 - step(t, .47, .76)
  const a = origin - tau * spin
  arc(c, radius, origin, -tau * spin, '#a665ff', 3)
  arc(c, radius + 14, origin, -tau * spin, gold, 1.5)
  const focus = step(t, .11, .47)
  const target = 77 * pulse(focus)
  glow(c, 0, 0, target * 1.65, rose, .49)
  glitter(c, t * 1.67, 45, 195, '#ffbff2')
  for (let i = 0; i < 3; i++) {
    const start = -a + i * tau / 3
    arc(c, target, start, 1.74, '#ff78c3', 2)
    star(c, Math.cos(start) * target, Math.sin(start) * target, target * .18)
  }
  heart(c, 0, 0, target * .49, 0, '#ff77dc', true)
  for (let i = 0; i < 9; i++) {
    const q = a + i * tau / 9
    const ready = ease(step(t, i * .023, .29 + i * .023))
    const x = Math.cos(q) * radius
    const y = Math.sin(q) * radius
    c.save()
    c.translate(x, y)
    c.rotate(q + Math.PI)
    const r = ready * 27
    heart(c, 0, 0, r, -Math.PI / 2, '#ff4cbd')
    const string = new Path2D()
    string.moveTo(-r * .25, r)
    string.lineTo(-r, 0)
    string.lineTo(-r * .25, -r)
    beam(c, string, gold, 1.2)
    c.restore()
    const inward = step(t, .32 + i * .009, .5 + i * .009)
    const d = (radius - 38) * (1 - inward)
    arrow(c, d * Math.cos(q), d * Math.sin(q), q + Math.PI, 82, 12 * ready)
  }
  c.restore()
  if (strike > 0) {
    const flash = pulse(step(t, .41, .74))
    glow(c, 0, 0, 171 * flash, '#fff4f0')
    star(c, 0, 0, flash * 160, light, .6)
    for (let i = 0; i < 36; i++) {
      const q = step(strike, .18 + .18 * noise(i), 1)
      if (!q) continue
      const angle = origin + i * tau / 36 - .5 * ease(q)
      const d = (245 + noise(i + 21) * 165) * q
      c.save()
      c.globalAlpha *= 1 - q ** 2
      arrow(c, Math.cos(angle) * d, Math.sin(angle) * d, angle - .16, 41 + 95 * q, 6 + 8 * pulse(q), i % 4 ? rose : gold)
      c.restore()
    }
    glitter(c, strike, 55, 250, '#ffc5ed')
  }
}

const sweepEdge = new Path2D('M-220 22 Q-4 -68 220 20 Q-13 -22 -220 22Z')
const sweepCore = new Path2D('M-192 12 Q-3 -47 205 15 Q-7 -29 -192 12Z')

export function kick(c: Pen, t: number, heavy = false) {
  const impact = step(t, .34, 1)
  if (!impact) petrify(c, ease(t * 8) * 58, step(t, .05, .32))
  else {
    fragments(c, impact, heavy ? 47 : 28, heavy ? 199 : 134)
    glitter(c, impact, 35, 167, ice)
  }
  for (let i = 0; i < (heavy ? 3 : 1); i++) {
    const q = step(t, .1 + .11 * i, .65 + .11 * i)
    if (!q || q === 1) continue
    c.save()
    c.rotate(i === 1 ? .75 : -.52 - i * .12)
    c.translate((q - .45) * 118, 33 - 80 * (q - .45))
    c.scale(pulse(q) ** .7, pulse(q))
    c.globalAlpha *= pulse(q) ** .5
    glow(c, 0, 0, 121, rose, .88)
    c.fillStyle = rose
    c.fill(sweepEdge)
    stroke(c, sweepEdge, '#ff7bba7f', 8)
    c.fillStyle = '#fff9ee'
    c.fill(sweepCore)
    c.translate(56, -21)
    c.rotate(-.32)
    c.save()
    c.scale(.18, 1)
    star(c, 0, 0, 81, '#fff9ee')
    c.restore()
    c.scale(1, .13)
    c.rotate(Math.PI / 2)
    star(c, 0, 0, 102, '#fff9ee')
    c.restore()
  }
}

function lightning(c: Pen, seed: number, reach: number, t: number, width: number) {
  const points = [{ x: 0, y: 0 }]
  const bolt = new Path2D()
  bolt.moveTo(0, 0)
  for (let i = 1; i <= 13; i++) {
    const n = seed * 39 + i
    const x = reach * (i + (i % 3 === 0 ? -1.39 : noise(n) * .9)) / 13
    const y = (noise(n + 23) - .5) * reach * .21 + Math.sin(n + t * 34) * 4
    points.push({ x, y })
    bolt.lineTo(x, y)
  }
  for (let i = 12; i >= 0; i--) {
    const { x, y } = points[i]
    bolt.lineTo(x, y + width * (1 - i / 13) * (.6 + noise(i + seed)))
  }
  bolt.closePath()
  stroke(c, bolt, '#fe174c3d', width * 1.6)
  stroke(c, bolt, '#fe1247', width * .42)
  c.fillStyle = '#15061c'
  c.fill(bolt)
}

export function conqueror(c: Pen, t: number) {
  const q = ease(t * 2.4)
  const fade = 1 - step(t, .45, 1)
  c.save()
  c.globalAlpha *= fade
  glow(c, 0, 0, 295 * q, '#fb0034', .92)
  for (let i = 0; i < 10; i++) {
    c.save()
    c.rotate(i * tau / 10 + .24 * Math.cos(i * 2))
    const reach = q * (173 + noise(i) * 145)
    lightning(c, i, reach, t, 7 + noise(i + 55) * 6)
    c.translate(reach * .42, 0)
    c.rotate(i % 2 ? .64 : -.54)
    lightning(c, i + 23, reach * .53, t, 4)
    c.restore()
  }
  for (let i = 0; i < 68; i++) {
    c.save()
    c.rotate(i * 2.4)
    const d = (noise(i) + t * 1.35) % 1
    c.translate(0, 39 + d * 247)
    c.scale(.06, 1)
    star(c, 0, 0, pulse(d) * (26 + noise(i + 9) * 27), i % 3 ? '#ff6295' : light)
    c.restore()
  }
  const radius = 101 * q
  glow(c, 0, 0, radius * 1.2, '#170613')
  glow(c, 0, 0, 74, '#fe013e', .94)
  c.scale(1, .33 + pulse(t) * .24)
  arc(c, radius, 0, tau, gold, 4)
  arc(c, radius + 14, -t * 10, Math.PI, rose, 6)
  c.save()
  c.scale(.14, 1)
  star(c, 0, 0, radius * 1.64, light)
  c.restore()
  c.scale(1, .15)
  c.rotate(Math.PI / 2)
  star(c, 0, 0, radius * 1.92, '#fffaf4')
  c.restore()
  glitter(c, t, 52, 240)
}

export function regalia(c: Pen, t: number, small = false) {
  const q = ease(t * 2.2)
  const a = q * Math.PI * .89
  const radius = (small ? 64 : 111) * q
  glow(c, 0, 0, 1.9 * radius, '#fd512f', .68 * pulse(t))
  for (let i = 0; i < 36; i++) {
    const k = i * tau / 36 + t * .21
    c.save()
    c.rotate(k)
    const length = (i % 3 ? .19 : .47) * radius * pulse(t)
    c.scale(.32, 1)
    star(c, 0, radius * 1.39, length, '#ffca78')
    c.restore()
  }
  arc(c, radius * 1.2, 0, tau * q, '#ffd193', 1.2)
  for (const sign of [-1, 1]) {
    serpent(c, radius, Math.PI / 2 + sign * a, sign * a, small ? 11 : 15)
  }
  heart(c, 0, 0, radius * .54, 0, rose, true)
  glitter(c, t, 32, radius * 1.46)
}

export function blossom(c: Pen, t: number, r: number) {
  const opening = ease(t * 3.1)
  const drift = step(t, .55, 1)
  glow(c, 0, 0, r * 1.9, rose, pulse(t) * .8)
  for (let i = 0; i < 15; i++) {
    const angle = i * tau / 5 + (i > 4 ? .55 : 0) + t * .63
    const d = r * ((i < 5 ? .64 : i < 10 ? .36 : 1.2) * opening + drift * noise(i) * 1.5)
    const scale = r * opening * (i < 5 ? .064 : i < 10 ? .042 : .009)
    petal(c, d * Math.sin(angle), -d * Math.cos(angle) - drift ** 2 * r, angle + drift * 3, scale,
      i < 5 ? '#f2335d' : i < 10 ? '#ff829b' : '#ffbeab')
  }
  glitter(c, t, 29, r * 1.7)
  star(c, 0, 0, r * .49 * opening)
  heart(c, 0, 0, r * .16 * opening, 0, rose, true)
}

export function blush(c: Pen, t: number) {
  const q = 1 - Math.abs(Math.sin(t * Math.PI * 3)) ** 2
  glow(c, 0, 0, 163, '#ff9999', pulse(t))
  for (let i = 0; i < 24; i++) {
    const p = (noise(i) + t) % 1
    const x = Math.sin(7 + i * 34) * (56 + p * 95)
    const y = 97 - 270 * p
    if (i % 2) petal(c, x, y, p * 5, 1.42 * pulse(p))
    else heart(c, x, y, 14 * pulse(p), Math.sin(i + t), '#ff8fa8', true)
  }
  heart(c, 0, 0, (47 + q * 18) * ease(t * 6), -.15, '#ff709b', true)
  glitter(c, t, 29, 145)
}
