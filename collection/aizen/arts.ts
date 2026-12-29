import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { coffin, fracture, hypnosis, mirror, resonance, wings } from './illusions'
import { blade, face, glint, gold, ice, ink, light, line, moon, orb, ring, ripples, scatter, shard, slash, teal, violet, white } from './optics'
import type { Action, Cast } from './techniques'
import { drawTrail } from './trail'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    const end = x + w * ease(2 * t)
    line(c, x, y + h, end, y + h, teal, 1.8)
    line(c, x, y + h + 2, end, y + h + 2, '#8873dd', .8)
    shard(c, end, y + h, 5, t * 5)
    glint(c, end, y + h, 7)
  }
}

function barrier(c: Pen, t: number) {
  const h = 71 * ease(t * 4)
  const w = 88 * ease(t * 6)
  const g = c.createLinearGradient(-w, -h, w, h)
  g.addColorStop(0, '#b3faffb3')
  g.addColorStop(.5, '#215d9c81')
  g.addColorStop(.53, '#ffffffce')
  g.addColorStop(.66, '#91e4ffab')
  g.addColorStop(1, '#384f9288')
  c.transform(1, -.13, 0, 1, 0, 0)
  for (let i = 3; i >= 0; i--) {
    const x = 9 * i * (1 - ease((t - .3) * 3))
    face(c, [-w + x, -h - x, w + x, -h - x, w + x, h - x, -w + x, h - x], i ? '#9ceaff29' : g, i ? teal : ink, 1.1)
  }
  for (const direction of [1, -1]) {
    const x = direction * w
    line(c, x, -h, x, h, ice, 2.2)
    glint(c, x, direction * h, 14, teal)
  }
  if (t > .22) {
    const hit = (t - .22) / .78
    light(c, 0, 0, 80 * (1 - hit), white)
    for (let i = 1; i < 4; i++) {
      const r = ease(hit * 1.47) * 23 * i
      ring(c, 0, 0, r, r, white, 1.6)
    }
    scatter(c, hit, 36, 125)
  }
}

function reflection(c: Pen, t: number) {
  const r = 45 * ease(4 * t)
  light(c, 0, -18, 100, '#112857ec')
  moon(c, 0, -30, r, -.95 + t * .68)
  c.save()
  c.translate(0, 26)
  c.scale(1, -.64)
  moon(c, 0, -30, r, -.95 + t * .68, teal)
  c.restore()
  ripples(c, t, 115, 21)
  for (let i = 0; i < 13; i++) {
    const shift = 7 * Math.sin(i + t * 9)
    line(c, -48 + shift, 27 + i * 3, shift + noise(i) * 64, 26 + i * 3, '#f8ffffcc', .87)
    glint(c, Math.sin(i * 2) * 77, noise(i + 2) * 120 - 73, 2.5 + Math.sin(t * 10 + i), ice)
  }
}

function gates(c: Pen, t: number, opening: boolean) {
  const u = opening ? ease(t * 1.8) : 1 - ease(t * 1.48)
  ripples(c, t, 117, 53)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    mirror(c, 27 + 64 * u, -4, 52 - 19 * u, .12 * u, u * 8)
    c.restore()
  }
  light(c, 0, 0, 78 * u, '#348ed2bb')
  if (opening) {
    moon(c, 0, 0, 44 * u, -.65, white)
    for (let i = 0; i < 11; i++) {
      shard(c, (noise(i) - .5) * 130, 47 - t * (74 + 44 * noise(i + 2)), 6, t * 3 + i)
    }
  } else {
    line(c, 0, -69, 0, 55, violet, .9)
    glint(c, 0, 47 - 112 * u, 15, violet)
    if (t > .5) scatter(c, (t - .5) * 2, 23, 106)
  }
}

function seal(c: Pen, t: number, captain: boolean) {
  const a = ease(t * 3.3) * (captain ? 1.28 : 1)
  c.scale(a, a)
  c.rotate((1 - a) * .93)
  const corners: number[] = []
  for (let i = 0; i < 6; i++) {
    const angle = i * tau / 6
    corners.push(Math.cos(angle) * 53, Math.sin(angle) * 53)
  }
  face(c, corners, ink, gold, 2.5)
  c.scale(.88, .88)
  face(c, corners, '#0c445e', white, 1)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 57px SimSun, serif'
  c.fillStyle = white
  c.fillText('五', 0, 2)
  if (captain) {
    slash(c, t, -.22, gold)
    scatter(c, t, 18, 104)
  } else glint(c, 50 * Math.cos(tau * t), 50 * Math.sin(tau * t), 12, gold)
}

function skyline(c: Pen, t: number) {
  const rise = ease(2.1 * t)
  light(c, 0, 0, 117, '#142868e6')
  moon(c, 40, -52, 42, -.68, white)
  c.fillStyle = '#ebf6ff'
  c.beginPath()
  c.arc(0, 43, rise * 56, Math.PI, tau)
  c.fill()
  for (let i = -6; i <= 6; i++) {
    const x = i * 15
    const h = 44 - ease(t * 3 - Math.abs(i) * .09) * (i % 3 ? 49 : 98)
    face(c, [x - 7, 43, x - 5, h, x + 4, h, x + 7, 43], white, '#669ec9')
    face(c, [x, h, x + 4, h, x + 7, 43, x, 43], '#9ebfe4')
    glint(c, x, h, 4)
  }
  ripples(c, t, 121, 45)
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const angle = cast.angle ?? -.36
  switch (kind) {
    case 'clockwise':
      hypnosis(c, t, angle)
      break
    case 'counterclockwise':
      coffin(c, t, angle)
      break
    case 'context':
      reflection(c, t)
      break
    case 'middle':
      barrier(c, t)
      break
    case 'charge':
      resonance(c, t, t / 1.4)
      break
    case 'release':
      wings(c, t, cast.power ?? 1)
      break
    case 'click':
      fracture(c, t, 87, 9)
      scatter(c, t, 17, 90)
      glint(c, 0, 0, 27 * (1 - t), teal)
      slash(c, t, -.64, teal, 71)
      break
    case 'move': {
      const points = Array.from({ length: 46 }, (_, index) => {
        const u = t - (45 - index) * .013
        return { x: 205 * u - 97, y: -37 * Math.sin(7 * u), time: u * 1300, index }
      })
      drawTrail(c, points, t * 1300, 790)
      break
    }
    case 'arrival':
      gates(c, t, true)
      break
    case 'departure':
      gates(c, t, false)
      break
    case 'double':
      slash(c, t, -.68)
      slash(c, t - .09, .68, violet)
      scatter(c, t, 21, 97)
      break
    case 'combo':
      for (let i = 0; i < 3; i++) slash(c, t - i * .12, Math.PI * i / 3, i === 1 ? violet : teal)
      fracture(c, t * 1.3, 85, 15)
      break
    case 'cascade':
    case 'all': {
      const n = kind === 'all' ? 12 : 5
      for (let i = 0; i < n; i++) {
        const a = tau * i / n + t * 1.3
        const r = 74 * ease(3 * t - i / n)
        mirror(c, r * Math.cos(a), r * Math.sin(a), n === 5 ? 28 : 16, a + Math.PI / 2, t)
      }
      if (n === 5) orb(c, 23, t)
      else ring(c, 0, 0, 100, 100, teal, 1.3, 0, tau * ease(t * 2))
      break
    }
    case 'flick':
    case 'stroke':
      c.rotate(angle)
      slash(c, t, 0, ink, 103)
      for (let i = 0; i < 9; i++) {
        const y = (i % 2 ? 1 : -1) * (5 + i * 1.7) * ease(t)
        line(c, -96 + 87 * t, y, noise(i) * 107, y, i % 2 ? teal : violet, .64)
        if (kind === 'stroke') shard(c, i * 21 - 86, 1.4 * y, 10, t * 4 + i)
      }
      break
    case 'wheel':
      c.rotate(angle)
      for (let i = 0; i < 28; i++) {
        const a = i + t * tau
        const x = Math.sin(a) * (48 + noise(i) * 28)
        const y = (160 * t + 110 * noise(i)) % 170 - 85
        if (i % 3) shard(c, x, y, 6, a)
        else glint(c, x, y, 6, gold)
      }
      break
    case 'dwell':
      for (let i = 0; i < 8; i++) {
        c.rotate(Math.PI / 4)
        shard(c, 0, -32 * ease(3 * t), 33 * ease(2 * t), .13 + t * .22)
      }
      ripples(c, t, 105, 42)
      glint(c, 0, 0, 18, violet)
      break
    case 'selection':
      underline(c, [[-83, -45, 166, 25], [-83, -11, 105, 25], [-83, 23, 134, 25]], t)
      break
    case 'input':
      shard(c, 0, -58 * ease(t), 17 * (1 - t), t * 2)
      ripples(c, t, 91, 1)
      break
    case 'task':
      scatter(c, 1 - t, 13, 76)
      line(c, -41, 0, -13, 25, teal, 5)
      line(c, -13, 25, -13 + 69 * ease(t * 3), 25 - 72 * ease(t * 3), teal, 5)
      glint(c, 57, -47, 13, gold)
      break
    case 'save':
      seal(c, t, false)
      break
    case 'captain':
      seal(c, t, true)
      break
    case 'milestone':
      for (let i = -2; i <= 2; i++) {
        c.save()
        c.translate(i * 42, 33 - 81 * t + Math.cos(i * 3 + t * 7) * 21)
        for (const sign of [-1, 1]) {
          c.scale(sign, 1)
          const x = 10 + Math.abs(Math.sin(t * 14 + i)) * 17
          face(c, [0, 6, x, -24, x * .74, -3, 6, 5, x * .62, 8, x * .4, 21], '#e1dbff', violet, 1.3)
        }
        glint(c, 0, 0, 6, violet)
        c.restore()
      }
      scatter(c, t, 34, 116)
      break
    case 'focus':
      for (let i = 0; i < 9; i++) {
        const r = 112 * (1 - clamp(t * 1.4 - i * .08))
        ring(c, 0, 0, r, r, i % 2 ? ink : violet, .8)
      }
      light(c, 0, 0, 66 * (1 - t), ink)
      break
    case 'sky':
      fracture(c, t * 1.05, 124)
      slash(c, t, -1.31, ink, 121)
      scatter(c, t, 32, 118)
      break
    case 'blade':
      c.translate(0, 15 - 39 * (1 - ease(t * 4)))
      c.rotate(.61)
      blade(c, 1.3)
      c.rotate(-.61)
      c.translate(-50, 0)
      ripples(c, t, 94, 71)
      glint(c, 0, 71, 16)
      break
    case 'palace':
      skyline(c, t)
      break
    case 'throne':
      for (let i = 0; i < 6; i++) {
        const x = 17 + 15 * i
        const y = 41 + i * 9 - ease(3 * t - .1 * i) * 54
        face(c, [-x, y, x, y, x + 9, y + 8, -x - 9, y + 8], '#efedff', ink)
        line(c, -x, y, x, y, gold)
      }
      mirror(c, 0, -45, 39, 0, t)
      break
    case 'orb':
      resonance(c, t * 2, 1)
      scatter(c, t, 45, 133, true)
      break
    case 'blue':
      light(c, 0, 0, 115, '#467bbdd9')
      moon(c, 0, 22 - 66 * ease(t), 47, -.52)
      for (let i = 0; i < 31; i++) {
        const x = noise(i) * 178 - 89
        const y = 73 - 150 * t * noise(i + 4)
        line(c, x, y, x, y + 40 * (1 - t), '#4396c3aa', .9)
        glint(c, x, y, 5, i % 2 ? white : gold)
      }
      ripples(c, t, 124, 56)
  }
}
