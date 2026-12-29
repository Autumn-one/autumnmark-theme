import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { burst, candle, eclipse, fivefold, ribbon } from './formations'
import { circle, drift, flash, frost, frostStar, glow, gold, ink, line, moon, needle, pearl, petal, plum, rose } from './ink'
import { branches, gates, gauze, lanterns, pins, rain } from './scenes'
import type { Action, Cast } from './techniques'
import { drawTrail } from './trail'

export function underline(c: Pen, rows: Rect[], t: number) {
  const f = ease(t * 2.12)
  for (const [x, y, w, h] of rows) {
    if (w < 2) continue
    const tip = x + w * f
    line(c, x, y + h, tip, y + h, '#3876aacc', 1.1)
    flash(c, tip, y + h, 6, gold)
    if (w > 56) plum(c, x + 4, y + h, 4.8 * f, 3 * t)
  }
}

function pendant(c: Pen, f: number, t: number) {
  c.save()
  c.scale(f, f)
  c.rotate(Math.sin(7 * t) * .13)
  c.translate(0, -27)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.strokeStyle = ink
    c.lineWidth = 1.3
    c.fillStyle = '#aedbf9'
    const wing = new Path2D('M0 0Q38-7 30-33Q43-4 77-20Q59 4 35 0Q15 0 0 25Z')
    c.fill(wing)
    c.stroke(wing)
    c.strokeStyle = gold
    c.stroke(new Path2D('M66-6Q52 7 34 8L0 31'))
    for (let i = 0; i < 5; i++) circle(c, 0, 28 + i * 7, 2.6, i % 2 ? ink : gold)
    c.restore()
  }
  const gem = new Path2D('M0 55C-7 69-18 81 0 92C18 81 7 69 0 55')
  c.fillStyle = '#6eb1e2'
  c.fill(gem)
  c.strokeStyle = ink
  c.stroke(gem)
  flash(c, -3, 77, 9)
  plum(c, 0, 3, 18, -t)
  c.restore()
}

function charge(c: Pen, seconds: number) {
  const f = ease(seconds * 3)
  const strength = clamp(seconds / 1.4)
  const turn = seconds * .83
  circle(c, 0, 0, 73 * f, '#4a6ba448', 4)
  circle(c, 0, 0, 73 * f, '#b52a57', 2.3, -tau / 4, strength * tau - tau / 4)
  circle(c, 0, 0, 77 * f, gold, .7)
  ribbon(c, 87 * f, seconds * 3, frost)
  for (let i = 0; i < 5; i++) {
    const a = turn + i * tau / 5
    const u = clamp(strength * 5 - i)
    const r = (47 - 10 * u) * f
    c.save()
    c.rotate(a)
    needle(c, r - 22 * f, 0, 38 * f, Math.PI, u < 1)
    plum(c, r + f * 24, 0, f * (6 + 8 * u), -a, u < 1)
    if (u === 1) flash(c, r + 24, 0, 6 + Math.sin(turn * 6))
    c.restore()
  }
  glow(c, 0, 0, 14 + strength * 25, strength < 1 ? frost : rose)
  plum(c, 0, 0, 14 * f, -turn)
  drift(c, seconds % 1, 20, 108, true)
}

function replayTrail(c: Pen, t: number) {
  const now = t * 980
  const points = Array.from({ length: 38 }, (_, j) => {
    const time = now - (37 - j) * 11
    const k = time / 630
    return { time, index: j, x: 151 * (k - .44), y: 28 * Math.cos(k * 6) }
  })
  drawTrail(c, points, now, 430)
}

export function draw(c: Pen, kind: Action, t: number, position: Cast) {
  const f = ease(3.45 * t)
  const a = position.angle ?? 0
  switch (kind) {
    case 'clockwise':
      fivefold(c, t, a)
      break
    case 'counterclockwise':
      eclipse(c, t, a)
      break
    case 'click':
      circle(c, 0, 0, 42 * f + t * 16, '#5a8fbc85', 1.6)
      needle(c, 5, -6, 61 * f, -1.07)
      glow(c, 0, 0, 33 * f, '#f68595')
      plum(c, 0, 0, 28 * f, t * 1.8)
      drift(c, t, 20, 86)
      break
    case 'context':
      moon(c, 0, -12, 48 * f, .19)
      gauze(c, t, f)
      plum(c, -36, 10, 13 * f, t)
      drift(c, t, 34, 100)
      break
    case 'charge':
      charge(c, t)
      break
    case 'release': {
      const power = position.power ?? 1
      const count = (1 + Math.floor(4 * power)) * 5
      for (let i = 0; i < 3; i++) ribbon(c, f * (76 + i * 9), i * tau / 3 - t * 4, i ? frost : rose)
      pins(c, t, count, 1.16, t + .34)
      glow(c, 0, 0, 48 * f, '#f54989')
      frostStar(c, 0, 0, 32 * f, -3 * t)
      burst(c, t * 1.37, false)
      drift(c, t, 48, 125)
      break
    }
    case 'middle':
      moon(c, 22, -49, 32 * f, .82)
      rain(c, t)
      break
    case 'move':
      replayTrail(c, t)
      break
    case 'arrival':
      moon(c, 6, -39, 42 * f, 1)
      gates(c, t)
      drift(c, t, 44, 110)
      break
    case 'departure':
      gauze(c, t, 1 - t, '#6479b7')
      drift(c, t, 51, 120, true)
      candle(c, t, 1 - ease((t - .1) * 2.6))
      break
    case 'double':
      ribbon(c, 73 * f, t * 5, rose)
      for (const s of [-1, 1]) plum(c, 31 * s * f, -19 * s * f, f * 32, t * s, s > 0)
      drift(c, t, 32, 87)
      break
    case 'combo':
      pins(c, t, 3, 1, t * 1.2)
      for (let i = 0; i < 3; i++) ribbon(c, f * 72, i * tau / 3 + t * 3, '#4e90c6', .72)
      plum(c, 0, 0, 21 * f, -3 * t)
      break
    case 'cascade':
      branches(c, t, true)
      drift(c, t, 51, 114)
      break
    case 'flick':
      c.rotate(a)
      line(c, -100, 0, 100 * f, 0, '#4075a999', 2.8)
      line(c, -100, -1, 100 * f, -1, pearl, 1)
      needle(c, 200 * f - 100, 0, 81, 0)
      for (let i = 0; i < 10; i++) flash(c, (noise(i) * 200 - 100) * f, (noise(i + 1) - .5) * t * 55, 4.2, gold)
      break
    case 'stroke':
      c.rotate(a)
      gauze(c, t, f, '#b379ac')
      for (let i = 0; i < 22; i++) petal(c, (noise(i) - .5) * 193, (noise(i + 9) - .5) * 60 * t, f * 8, 4 * t + i)
      break
    case 'wheel':
      c.rotate(a)
      for (let i = 0; i < 3; i++) {
        ribbon(c, f * (48 + 22 * i), t * 3 + i, frost, .71)
        frostStar(c, 38 * Math.cos(i * 3 + t), (i * 49 - 93) + 96 * t, 16 * f, -3 * t + i)
      }
      break
    case 'dwell':
      pendant(c, f, t)
      break
    case 'selection':
      underline(c, [[-86, -26, 169, 25], [-86, 11, 108, 25]], t)
      break
    case 'all':
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5)
        circle(c, 0, -39 * f, 57 * f, '#3c6899ad', 1.2)
        line(c, 0, -96 * f, 56 * f, 77 * f, gold, .85)
        plum(c, 0, -96 * f, 10 * f, t)
      }
      moon(c, 0, 0, f * 26, .4)
      drift(c, t, 50, 108, true)
      break
    case 'input':
      for (let i = 0; i < 5; i++) petal(c, (i - 2) * 18 * f, -55 * f * noise(i + 7), 14, i + t * 2)
      flash(c, 0, -6, 12 * f, '#cf8d37')
      break
    case 'task':
      circle(c, 0, 0, 47 * f, '#ae3169', 1.6)
      plum(c, 0, 0, 40 * f, f)
      line(c, -18, 0, -4, 11, pearl, 5)
      line(c, -4, 11, 20 * f, -14, pearl, 5)
      drift(c, t, 21, 77)
      break
    case 'save':
      c.rotate(-.2)
      c.scale(f, f)
      c.lineWidth = 3.2
      c.strokeStyle = rose
      c.beginPath()
      c.roundRect(-43, -43, 86, 86, 9)
      c.stroke()
      c.strokeStyle = gold
      c.lineWidth = 1.5
      c.strokeRect(-38, -38, 76, 76)
      plum(c, 0, 0, 31, 0)
      needle(c, 77, -53, 106, -.61)
      drift(c, t, 24, 91)
      break
    case 'milestone':
      moon(c, 0, -29, 46 * f, 1)
      lanterns(c, t)
      break
    case 'focus':
      moon(c, 0, 8 - 24 * f, 42 * f, .92)
      c.scale(1, .2)
      for (let i = 0; i < 3; i++) circle(c, 0, 197, (52 + 25 * i) * f, '#5883a8', 2.5)
      break
    case 'snow':
      moon(c, 0, 0, 53 * f, 1)
      frostStar(c, 0, 0, 77 * f, t * .92)
      for (let i = 0; i < 6; i++) {
        c.rotate(tau / 6)
        plum(c, 0, -77 * f, 9 * f, t)
      }
      drift(c, t, 40, 122)
      break
    case 'blossoms':
      for (let i = 0; i < 7; i++) {
        c.beginPath()
        c.moveTo(-98, i * 6)
        c.quadraticCurveTo(0, -41 + i * 6 + 17 * Math.sin(t * 32 + i), 98, -60 + i * 6)
        c.strokeStyle = i % 2 ? gold : '#467ca4'
        c.lineWidth = 1.2
        c.stroke()
      }
      branches(c, t, false)
      drift(c, t, 39, 109)
      break
    case 'veil':
      pendant(c, f, t)
      gauze(c, t, 1.04 * f)
      drift(c, t, 26, 89, true)
      break
    case 'courtyard':
      gates(c, t)
      branches(c, t, false)
      break
    case 'watch':
      candle(c, t, 1 - ease((t - .58) * 4))
      for (let i = 0; i < 9; i++) {
        const rotation = i * tau / 9 - t
        const r = 78 - 55 * ease((t - .27) * 2.3)
        needle(c, Math.cos(rotation) * r, Math.sin(rotation) * r, 44 * f, rotation + Math.PI)
      }
      drift(c, t, 36, 112, true)
      break
    case 'promise':
      for (let i = 0; i < 2; i++) {
        c.save()
        c.rotate((i ? -1 : 1) * .59)
        c.scale(1, .57)
        circle(c, 0, 0, 91 * f, i ? rose : ink, 2.4)
        circle(c, 0, 0, 86 * f, gold, 1.3)
        c.restore()
        plum(c, (i ? 1 : -1) * 52 * Math.cos(t * 4), 25 * Math.sin(i * Math.PI + t * 4), 15 * f, t * 3, i === 1)
      }
      drift(c, t, 44, 116)
      break
  }
}
