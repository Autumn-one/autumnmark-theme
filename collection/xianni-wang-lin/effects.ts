import type { Pen } from './api'
import type { Art } from './arts'
import { bolt, clamp, crystal, ease, ember, fragments, gold, halo, ink, jade, light, line, noise, orbit, petal, pulse, red, star, tau, tint, violet } from './brush'
import { bannerStorm, rift, strike } from './duel'
import { banner, pearl, streamer, ward } from './relics'

function silkKnot(c: Pen, t: number, radius: number) {
  const r = radius * (.38 + .62 * ease(t * 3))
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.rotate(-.14 * Math.cos(6 * t))
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(r * 1.7, -r * 1.53, r * 1.69, r * 1.12, 0, 0)
    c.bezierCurveTo(r * .8, r * .78, r * .08, r * 1.14, r * 1.11, r * 1.53)
    c.strokeStyle = red
    c.lineWidth = 9
    c.stroke()
    c.strokeStyle = light
    c.lineWidth = 1.3
    c.stroke()
    c.restore()
  }
  crystal(c, 0, 0, 19, red)
}

function openGate(c: Pen, t: number, split: boolean) {
  const open = ease((t - .13) * 1.55)
  const r = 164 * ease(t * 6)
  halo(c, 0, 0, 209, gold, .63)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * open * 102, 0)
    c.scale(side, 1)
    c.beginPath()
    c.rect(0, -225, 240, 450)
    c.clip()
    ward(c, r, 1.2 * t, split ? ink : red)
    c.rotate(-1.31 + .92 * t)
    streamer(c, 6 * t, split ? 23 : 13, 39)
    c.restore()
  }
  if (split) {
    bolt(c, 53, -212, -55, 204, Math.floor(t * 7), red, 2.7 * (1 - t))
    fragments(c, t, 69, 206, gold, true)
  } else {
    halo(c, 0, 0, 146, '#ffefd0', 1, 1.4)
    crystal(c, 0, 0, 57 * pulse(t))
    fragments(c, t, 47, 207, red, true)
  }
}

function gather(c: Pen, age: number) {
  const power = clamp(age)
  halo(c, 0, 0, 178 * power, ink, .86)
  ward(c, 103 + 42 * power, age * 1.6, violet)
  ward(c, 58 + 37 * power, -age * 2, gold, 6)
  orbit(c, 160, '#6742bc55', 2)
  orbit(c, 160, red, 5, 1, -Math.PI / 2, tau * power)
  for (let i = 0; i < 32; i++) {
    c.save()
    c.rotate(2.4 * i + age)
    const r = 192 * (1 - (noise(i) + age * .97) % 1)
    if (i % 6 === 0) bolt(c, r, 0, 0, 0, i + Math.floor(age * 7), violet, 1.65)
    else star(c, r, 0, 7 * pulse(r / 192), i % 2 ? light : gold)
    c.restore()
  }
  halo(c, 0, 0, 70 + power * 30, gold, 1)
  star(c, 0, 0, 21 + 34 * power)
  crystal(c, 0, 0, 12 + power * 24)
}

function heavens(c: Pen, t: number) {
  const r = ease(t * 3)
  halo(c, 0, 0, 234 * r, '#122040', .95)
  for (let i = 0; i < 4; i++) {
    c.save()
    c.rotate(i * .74 + .46 * t)
    const length = (128 + i * 23) * r
    orbit(c, length, jade, 2.5, .34)
    orbit(c, length - 4 * r, light, .87, .34)
    const a = t * 7 + i * 2.1
    const x = length * Math.cos(a)
    const y = length * .34 * Math.sin(a)
    halo(c, x, y, 22, jade, 1)
    star(c, x, y, 13)
    c.restore()
  }
  pearl(c, 52 * r, -t * 2)
  fragments(c, 1 - t, 56, 206, jade)
}

function thunder(c: Pen, t: number) {
  const aperture = ease(t * 4)
  c.save()
  c.translate(0, -122)
  c.scale(1, .29)
  halo(c, 0, 0, 206 * aperture, ink, .92)
  ward(c, 169 * aperture, t * 2, gold)
  ward(c, 115 * aperture, -t * 4, violet, 6)
  c.restore()
  strike(c, (t - .22) / .78, 1)
}

function seal(c: Pen, t: number, layers: number) {
  const grow = ease(t * 4)
  halo(c, 0, 0, 189 * grow, ink, .84)
  for (let i = 0; i < layers; i++) {
    const rad = ease((t - i * .088) * 4) * (104 + i * 41)
    if (rad > 0) ward(c, rad, (i % 2 ? 1 : -1) * grow * 1.34 + i, i === 1 ? red : gold)
  }
  c.rotate(Math.PI / 4)
  c.strokeStyle = '#fff1b2'
  c.lineWidth = 2
  c.strokeRect(-43 * grow, -43 * grow, 86 * grow, 86 * grow)
  c.rotate(-Math.PI / 4)
  c.font = 'bold 54px KaiTi, STKaiti, serif'
  c.textAlign = 'center'
  c.fillStyle = light
  c.fillText('禁', 0, 18)
  fragments(c, t, 36, 183, gold)
}

export function trail(c: Pen, drag: boolean, points: { x: number; y: number; opacity: number }[]) {
  for (let i = 0; i < points.length; i++) {
    const { x, y, opacity } = points[i]
    if (i) {
      const prev = points[i - 1]
      line(c, tint(drag ? ink : red, .73 * opacity), .3 + 2.2 * opacity, prev.x, prev.y, x, y)
      line(c, tint(gold, .94 * opacity), 1, prev.x, prev.y + 3, x, y + 3)
    }
    if (i % 5 === 0) {
      if (drag) crystal(c, x, y, 5.5 * opacity, gold)
      else petal(c, x, y + 22 * (1 - opacity), 5 * opacity, opacity * 5)
    }
  }
  const head = points.at(-1)
  if (head) star(c, head.x, head.y, 9 * head.opacity, gold)
}

export function underline(c: Pen, x: number, y: number, width: number, t: number) {
  const end = x + width * ease(t)
  line(c, gold, 1.35, x, y, end, y)
  line(c, red, 1, x, y + 2, end, y + 2)
  star(c, end, y, 6, red)
}

export function draw(c: Pen, art: Art, t: number, power = 1, angle = 0) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.globalAlpha *= clamp(t * 16) * (art === 'charge' ? 1 : clamp((1 - t) * 4.6))
  const f = pulse(t)
  const reach = ease(t * 4)
  switch (art) {
    case 'clockwise':
      bannerStorm(c, t)
      break
    case 'counterclockwise':
      rift(c, t)
      break
    case 'charge':
      gather(c, t)
      break
    case 'release':
      strike(c, t, power)
      break
    case 'middle':
      heavens(c, t)
      break
    case 'context':
    case 'combo':
      seal(c, t, art === 'combo' ? 3 : 1)
      break
    case 'click':
    case 'double':
    case 'flash': {
      const n = art === 'flash' ? 5 : art === 'double' ? 2 : 1
      halo(c, 0, 0, 178, red, .69 * f, .5)
      for (let i = 0; i < n; i++) {
        c.save()
        c.rotate(-.39 + Math.PI * i / n)
        const d = 205 * reach
        bolt(c, -d, 0, 0, 0, i + Math.floor(t * 5), red, 3.3 * f)
        bolt(c, 0, 0, d, 0, i * 8 + 2, red, 3.3 * f)
        c.restore()
      }
      star(c, 0, 0, 49 * f)
      fragments(c, t, 22 * n, 153, ember)
      break
    }
    case 'arrival':
    case 'gate':
      openGate(c, t, art === 'gate')
      break
    case 'departure':
      fragments(c, 1 - t, 57, 205, gold, true)
      c.translate(0, -64 * t * t)
      c.scale(1 - .7 * t, 1 - .7 * t)
      silkKnot(c, t, 89)
      break
    case 'reunion':
      halo(c, 0, 0, 190, gold, .59)
      orbit(c, 164 * reach, red, 1.6, 1, -t, tau * reach)
      for (let i = 0; i < 2; i++) {
        c.save()
        c.rotate(i * Math.PI + 2.8 * ease(t))
        c.translate(147, 0)
        petal(c, 0, 0, 17, i + t)
        c.restore()
      }
      silkKnot(c, t, 77)
      fragments(c, t, 86, 217, gold, true)
      break
    case 'banner':
      halo(c, 0, 0, 196, ink, .65)
      ward(c, 163 * reach, -t * 1.35, gold)
      banner(c, -46, 135, 1.68 * reach, 10 * t, -.21)
      fragments(c, t, 56, 206, gold)
      break
    case 'storm':
      thunder(c, t)
      break
    case 'dwell':
    case 'save':
      halo(c, 0, 0, 147, red, .66 * f)
      if (art === 'save') ward(c, 146 * reach, 1.24 * reach, gold)
      crystal(c, 0, 8, 42 + 23 * f, red)
      fragments(c, 1 - t, 22, 148, red)
      break
    case 'reward':
      for (let i = 0; i < 10; i++) {
        c.rotate(tau / 10)
        petal(c, 51 * reach, 0, 44 * f, .32)
      }
      halo(c, 0, 0, 72, gold, .96)
      star(c, 0, 0, 36)
      fragments(c, t, 56, 210, gold, true)
      break
    case 'wheel':
      c.translate(0, Math.sign(angle || 1) * (t - .5) * 178)
      c.rotate(.3 * Math.sign(angle || 1))
      streamer(c, 4 * t, 14 * f, 37)
      fragments(c, t, 30, 122, gold, true)
      break
    case 'flick':
      c.rotate(angle)
      halo(c, 0, 0, 208, violet, .76, .17)
      for (let i = -3; i <= 3; i++) {
        const x = (t - .55) * 278 + noise(i) * 61
        line(c, i % 2 ? ink : red, 2.5 * f, x - 142, i * 7, x + 39, i * 3)
      }
      bolt(c, -210, 0, 180 * reach, 0, 7, violet, 2.65)
      break
    case 'stroke':
    case 'hover':
      c.scale(2, 2)
      trail(c, art === 'stroke', Array.from({ length: 42 }, (_, i) => {
        const u = t * 5 + i * .075
        return { x: -89 * Math.cos(u), y: 41 * Math.sin(2 * u), opacity: (i + 1) / 42 }
      }))
      break
    case 'selection':
      c.scale(2, 2)
      for (let i = 0; i < 3; i++) underline(c, -85, 32 * i - 32, 166 - i * 16, t)
  }
}
