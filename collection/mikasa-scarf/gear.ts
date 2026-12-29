import { reflection } from '../../src/themeInteraction/reflection'
import type { Pen } from './api'
import { clamp, ease, fill, glow, gold, ice, navy, noise, polar, ramp, ring, sparks, star, stroke, tau, wine } from './drawing'

export function reel(c: Pen, t: number, size: number) {
  c.save()
  c.scale(size, size)
  c.rotate(t * 6)
  const steel = ramp(c, -33, -20, 30, 19, '#46647a', '#deeff1', '#57758a', '#eefbff', '#26435b')
  ring(c, 31, 11, navy)
  ring(c, 31, 8, steel)
  ring(c, 23, 3, '#dbac6a')
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8)
    fill(c, 'M10-5 25-8 26-3 13 5Z', steel, navy, 1.6)
    fill(c, 'M28-2H34V2H28Z', navy)
  }
  ring(c, 12, 6, navy)
  ring(c, 12, 3, steel)
  glow(c, 0, 0, 15, gold)
  c.restore()
}

const segment = new Path2D('M-35 -6H106L83 6H-35Z')

function blade(c: Pen) {
  const steel = ramp(c, 0, -6, 0, 6, '#173249', '#a8e3eb', '#3c748a', '#1b3f58', '#c5f1f6', '#ffffff')
  fill(c, segment, steel, '#274b63', 1.5)
  const { a, b } = c.getTransform()
  reflection(c, segment, [-35, 0], [104, 0], .52 + .33 * b / (Math.hypot(a, b) || 1), '#183450a1', '#c4ffffd1')
  stroke(c, 'M-34 4H84L101-4', 1.65, '#faffff')
  for (let i = -21; i < 85; i += 15) {
    stroke(c, 'M' + i + ' -5l-7 10', 1.21, '#18364c')
    stroke(c, 'M' + (i + 1) + ' -5l-7 10', .62, '#bde9ff')
  }
  fill(c, 'M-42 -9H-28L-31 9H-45L-51 4H-78L-88 9L-92-2H-57Z', '#284056', '#102430', 1.5)
  fill(c, 'M-83 6H-47L-40 2L-50 19H-75Z', ramp(c, -70, 5, -65, 19, '#d4ffff', '#456479', '#a9c6d2'), navy, 2)
  fill(c, 'M-75 9H-51L-55 15H-72Z', '#fffbea')
  stroke(c, 'M-85 0H-57L-44-5H-31M-36-7V6', 2, '#f7c582')
}

export function slash(c: Pen, t: number, angle: number, red = false) {
  if (t < 0 || t > 1) return
  const tone = red ? wine : '#136c8d'
  const flare = red ? '#ff9466' : ice
  c.save()
  c.rotate(angle)
  c.globalAlpha *= clamp((1 - t) * 1.8)
  const reach = ease(t * 2.9)
  c.scale(.2 + reach, 1)
  const line = ramp(c, -155, 0, 154, 0, tone + '00', tone, flare, tone, tone + '00')
  fill(c, 'M-160 14Q-38-31 161 10Q-46-6-160 14Z', line)
  fill(c, 'M-143 10Q-9-15 157 9Q-33-6-143 10', '#fffef1')
  stroke(c, 'M-122 25Q-37-39 135-3M-112 5Q32-32 142 7', 1.45, line)
  const head = -90 + 205 * reach
  glow(c, head, 0, 42, flare)
  star(c, head, 0, 44)
  c.save()
  c.globalAlpha *= clamp(1.4 - t * 2.25)
  c.translate(head - 59, -7)
  c.rotate(-.11 + t * .3)
  c.scale(.66, .66)
  blade(c)
  c.restore()
  c.restore()
}

export function cross(c: Pen, t: number) {
  slash(c, t, -.59)
  slash(c, (t - .11) * 1.13, .68, true)
  if (t > .12) {
    glow(c, 0, 0, 56, gold)
    star(c, 0, 0, 71 * Math.sin(t * Math.PI), '#fff', -.22)
    sparks(c, t - .12, 165, 25)
  }
}

export function grapnel(c: Pen, angle: number, distance: number, slack: number) {
  c.save()
  c.rotate(angle)
  const wire = new Path2D()
  wire.moveTo(0, 0)
  wire.bezierCurveTo(distance * .28, slack * 2, distance * .74, -slack, distance, 0)
  stroke(c, wire, 3.6, '#233744')
  stroke(c, wire, 1.3, '#deeff1')
  c.translate(distance, 0)
  const metal = ramp(c, 0, -7, 0, 8, navy, '#89b6c9', '#ffffff', '#4d6a75', navy)
  fill(c, 'M-13 -4H6L19 0 6 4H-13Z', metal, navy, 1.4)
  fill(c, 'M-11 0-19-13 4-5 12 0 4 5-19 13Z', metal, navy, 1.5)
  stroke(c, 'M-8 0H11', 2, gold)
  star(c, 17, 0, 21)
  c.restore()
}

export function anchors(c: Pen, t: number, opening: number) {
  const p = ease(t * 3)
  const reach = opening * p * (1 - ease((t - .74) * 4))
  for (const sign of [-1, 1]) {
    const a = -.48 + (sign < 0 ? 4.06 : 0)
    grapnel(c, a, reach, sign * 60 * (1 - p))
    if (t > .23 && t < .73) {
      const tip = polar(a, reach + 16)
      c.save()
      c.translate(tip.x, tip.y)
      glow(c, 0, 0, 32, gold)
      sparks(c, (t - .23) * 2, 80, 12)
      c.restore()
    }
  }
  reel(c, -t, .84)
  glow(c, 0, 0, 18, ice)
}

export function windup(c: Pen, t: number) {
  const r = 137 - 54 * ease(t)
  glow(c, 0, 0, r + 24, '#ffc27c')
  reel(c, t * 1.8, 1.06 + .28 * t)
  for (const sign of [-1, 1]) {
    const a = Math.PI * sign / 2 + t * 4
    grapnel(c, a, r + 8, 52 * sign * (1 - t))
    ring(c, r, 2.7, navy, a, 2.91)
    ring(c, r - 5, 6, wine, a, .05 + Math.PI * .9 * t)
    ring(c, r + 6, 1.3, '#b88a4a', a, 2.95)
  }
  for (let i = 0; i < 28; i++) {
    const a = i * tau / 28
    const p = polar(a, r + 14)
    star(c, p.x, p.y, i % 7 ? 5 : 14, i / 28 < t ? wine : navy, a)
  }
  glow(c, 0, 0, 25 + t * 30, '#ff8b4a')
  star(c, 0, 0, 16 + 42 * t, '#fffddf', -t * 2)
}

function edge(c: Pen, r: number, angle: number, sweep: number, width: number, color: string) {
  const path = new Path2D()
  for (let i = 0; i <= 54; i++) {
    const p = i / 54
    const a = angle + (p - 1) * sweep
    const radius = r + Math.sin(p * Math.PI) * width * p
    path.lineTo(radius * Math.cos(a), radius * Math.sin(a))
  }
  path.arc(0, 0, r, angle, angle - sweep, true)
  path.closePath()
  fill(c, path, color)
}

export function cyclone(c: Pen, t: number) {
  const open = ease(t * 4)
  const close = ease((t - .6) * 4.4)
  const r = 18 + 142 * open - 129 * close
  const angle = t * tau * 2.05
  glow(c, 0, 0, r + 58, '#63d9ee')
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(-.49 + i * .35)
    c.scale(1.23, .7 + i * .12)
    const a = angle + i * tau / 3
    const radius = r + i * 9
    const ribbon = [navy, wine, '#2485aa'][i]
    edge(c, radius, a, 4.2, 41, ribbon)
    edge(c, radius + 3, a, 3.65, 22, i === 1 ? '#ff8758' : ice)
    edge(c, radius + 6, a + .07, 3.65, 11, '#fffdf5')
    ring(c, radius - 8, 1.4, ribbon, a - 4.7, 4.6)
    ring(c, radius + 31, 2, ribbon, a - 2.3, 2.1)
    for (let j = 0; j < 18; j++) {
      const p = polar(a - j * .21, radius + 35 * noise(i + j))
      star(c, p.x, p.y, 4 + 10 * noise(j + 8), j % 3 ? '#fff' : gold, a - j * .21)
    }
    if (i < 2 && t < .8) {
      const point = polar(a, radius)
      c.translate(point.x, point.y)
      c.rotate(a + 1.6)
      glow(c, 0, 0, 44, ice)
      blade(c)
      star(c, 83, -2, 52)
    }
    c.restore()
  }
  if (t < .71) {
    reel(c, t, .85 + open * .43)
    glow(c, 0, 0, 26, gold)
    star(c, 0, 0, 39, '#fff', angle)
  }
  if (t > .53) {
    c.save()
    c.scale(1.58, 1.58)
    cross(c, (t - .53) / .47)
    c.restore()
  }
}
