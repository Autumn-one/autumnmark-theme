import type { Pen } from './api'
import { clamp, ease, feather, feathers, fill, glow, gold, ice, navy, noise, polar, ramp, ring, scarf, star, stroke, tau, wine } from './drawing'

export function badge(c: Pen, scale: number) {
  c.save()
  c.scale(scale, scale)
  const shield = 'M-44-52H44V9Q41 38 0 56Q-41 38-44 9Z'
  fill(c, shield, ramp(c, 0, -50, 0, 51, '#344850', '#85949c', '#334353'), navy, 5)
  stroke(c, shield, 2.5, '#ffdb90')
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    const light = sign > 0
    const color = light ? '#fff9e9' : '#133c61'
    const edge = light ? '#284356' : '#e2ecdc'
    for (let i = 0; i < 6; i++) {
      c.save()
      c.translate(i * -3, i * 7 - 6)
      c.rotate(i * .133)
      const r = 43 - i * 4
      c.scale(r / 43, r / 43)
      fill(c, 'M-4 16Q1-22 46-48Q43-17 21 6L12 7 17 10Q10 17-4 16Z', color, edge, 1.65)
      stroke(c, 'M-3 16Q12-10 38-37', .92, edge)
      c.restore()
    }
    fill(c, 'M-22 47 27-18 2 22Z', color, edge, 1.6)
    c.restore()
  }
  c.restore()
}

export function wings(c: Pen, t: number) {
  const fan = ease(t * 3.1)
  glow(c, 0, 0, 233 * fan + 3, '#9be4f3')
  ring(c, 139 * fan, 1.7, '#c99552')
  ring(c, 151 * fan, 1, '#8facb8')
  for (let i = 0; i < 36; i++) {
    const p = polar(i * tau / 36, (162 + 21 * Math.cos(i * 3 + 9 * t)) * fan)
    star(c, p.x, p.y, i % 6 ? 6 : 22, i % 2 ? '#ca9347' : '#4a9aba', i)
  }
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.translate(22, 13)
    c.rotate((1 - fan) * 1.2 + Math.sin(8 * t) * .08)
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 9; i++) {
        const u = i / 8
        const span = (238 - 103 * u - row * 54) * (.32 + .68 * fan)
        const a = -.69 + u * .96 + .19 * row
        feather(c, 4 - row * 5, (u - .46) * 38 - row * 5, a, span, sign < 0)
      }
    }
    c.restore()
  }
  if (t > .16) feathers(c, (t - .16) / .84, 12, 284)
  badge(c, .19 + 1.08 * fan)
  c.save()
  c.translate(0, 57)
  c.rotate(-.13)
  scarf(c, t, 435 * fan, 32, 22)
  c.restore()
  glow(c, 0, 0, 19, gold)
  star(c, 0, 0, 35, '#fff', .72)
}

export function gull(c: Pen, x: number, y: number, a: number, span: number, flap: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(span / 102, span / 102)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.rotate(flap)
    fill(c, 'M0 1Q22-27 53-10Q31-13 2 6Z', '#fffdf2', navy, 1.2)
    fill(c, 'M27-16Q43-18 53-10L36-12Z', navy)
    c.restore()
  }
  c.restore()
}

export function flock(c: Pen, t: number, count: number, span: number) {
  for (let i = 0; i < count; i++) {
    const x = (noise(i) - .5) * span * ease(t * 2)
    const y = (noise(i + 1) - .5) * span * .45 - span * .31 * t
    gull(c, x, y, -.24 + .34 * Math.sin(i), 28 + 53 * noise(i * 8), Math.cos(17 * t + i) * .39)
  }
}

export function frost(c: Pen, t: number) {
  glow(c, 0, 0, 194, '#afe2f8')
  for (let i = 0; i < 36; i++) {
    const x = (noise(2 * i) - .5) * 454 + 20 * Math.sin(i + t * 4)
    const y = (noise(2 * i + 1) + t * .58) % 1 * 348 - 174
    const r = 3 + 9 * noise(i + 41)
    c.save()
    c.translate(x, y)
    c.rotate(t * 1.5)
    c.scale(r / 12, r / 12)
    for (let j = 0; j < 6; j++) {
      c.rotate(tau / 6)
      stroke(c, 'M0 0V-12M-3-10 0-7 3-10', 1.8, '#7daccd')
      stroke(c, 'M0 0V-11', .82, '#fff')
    }
    c.restore()
  }
  c.save()
  c.rotate(-.28)
  scarf(c, t, 400 * ease(3 * t), 57, 37)
  c.restore()
}

export function surf(c: Pen, t: number) {
  c.save()
  c.translate(0, 32)
  c.scale(1, .28)
  for (let i = 0; i < 5; i++) {
    const p = (i * .2 + t) % 1
    ring(c, 236 * p, 8 * (1 - p), '#39869e')
    ring(c, 236 * p + 6, 4, ice)
    ring(c, 236 * p - 4, 4, '#bbdec3', i + 6 * t, 1.2)
  }
  c.restore()
  gull(c, 144 * t - 72, 37 - 175 * t, -.32, 141, Math.cos(t * 13) * .38)
  for (let i = 0; i < 21; i++) {
    const p = polar(i * 2.4, noise(i * 7) * 214)
    star(c, p.x, 32 + .25 * p.y, 13 + 8 * Math.sin(t * 13 + i), '#eda742')
  }
}

export function sunrise(c: Pen, t: number) {
  const sun = 65 * ease(t * 3)
  c.save()
  c.translate(0, 34 - sun)
  glow(c, 0, 0, 185, '#ffc157')
  ring(c, 34, 2.8, '#e9a455')
  for (let i = 0; i < 24; i++) {
    const p = polar(i * tau / 24, sun * 1.4)
    star(c, p.x, p.y, i % 2 ? 24 : 12, '#f6bd64', i * tau / 24)
  }
  c.restore()
  c.save()
  c.translate(0, 47)
  c.scale(ease(t * 3), 1)
  const wall = ramp(c, -235, 0, 235, 0, '#ceb68b00', '#c7a479', '#fbedd4', '#bf9c70', '#ddbe8b00')
  fill(c, 'M-239-8Q0 15 239-8V48Q0 75-239 48Z', wall)
  stroke(c, 'M-239-8Q0 15 239-8M-235-3Q0 19 235-3', 2.8, wall)
  for (let i = -4; i <= 4; i++) {
    const x = i * 45
    c.save()
    c.translate(x, 1 - i ** 2 * .38)
    fill(c, 'M-5 55V-8H5V55Z', '#cfb087', '#99765e', .8)
    stroke(c, 'M-3-5V54', 2, '#ffefce')
    c.restore()
  }
  c.restore()
  flock(c, t, 7, 394)
}

export function homeward(c: Pen, t: number) {
  c.save()
  c.translate(430 * t - 216, 35 - 70 * t)
  c.rotate(-.12)
  scarf(c, t, 626, 43 * (1 - .49 * t), 34)
  c.restore()
  c.save()
  c.globalAlpha *= clamp(1.65 - t * 1.6)
  feathers(c, t, 12, 171)
  c.restore()
}

export function leaf(c: Pen, x: number, y: number, a: number, size: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size, size)
  fill(c, 'M-1 0Q-.25-1.12 1-.1Q.16.77-1 0', '#65854b', '#426646', .062)
  stroke(c, 'M-1 0Q-.3-.17.74-.1', .089, '#e8e794')
  c.restore()
}

export function salute(c: Pen, t: number) {
  const p = ease(t * 2.5)
  ring(c, 50 * p, 3, navy)
  ring(c, 57 * p, 1.5, '#ad8348')
  c.save()
  c.scale(p, p)
  fill(c, 'M-34-2 -9 10 32-25 -7 28Z', wine, '#fff', 2)
  c.restore()
  star(c, 32 * p, -25 * p, 25, gold)
}
