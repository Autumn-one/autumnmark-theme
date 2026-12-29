import { ease, noise, tau, type Pen, type Rect } from './api'
import { arc, at, blossom, blue, crystal, cut, flake, glow, gold, ink, jade, mist, moon, path, petal, pink, rose, star, stroke, sword, tint, white } from './brush'
import { branch, cloudInk, coverArt, mountains, ripples, tower } from './scenery'
import { augustSnow, bloomStorm, charge, release, summit, twins } from './storms'
import type { Action, Cast } from './techniques'

export function underline(c: Pen, rows: Rect[], t: number) {
  const u = ease(2 * t)
  for (const [x, top, width, h] of rows) {
    if (width < 1 || h < 1) continue
    const end = x + width * u
    const y = top + h
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(end, y)
    stroke(c, tint(c, x, 0, end, 0, jade, blue, mist), 1.6)
    flake(c, end, y, 5.4, 2 * t)
  }
}

export function draw(c: Pen, name: Action, t: number, cast: Cast) {
  const a = cast.angle ?? 0
  const u = ease(t * 2.3)
  switch (name) {
    case 'clockwise': return bloomStorm(c, t, a)
    case 'counterclockwise': return augustSnow(c, t, a)
    case 'middle': return twins(c, t)
    case 'charge': return charge(c, t)
    case 'release': return release(c, t, cast.power ?? 1)
    case 'summit': return summit(c, t)
    case 'context': return cloudInk(c, t)
    case 'arrival': return tower(c, t)
    case 'milestone': return tower(c, t, true)
    case 'all': return mountains(c, t, false)
    case 'heading': {
      const x = -106 + 165 * u
      arc(c, 0, 1, 114 * u, t * 6, 4.9, blue, 1.2, .22)
      arc(c, 0, 1, 109 * u, t * 6 + .7, 4.6, gold, .8, .22)
      cut(c, -.12, 124, t)
      sword(c, x - 93, 1, 1.45, 159 * u)
      for (let i = 0; i < 21; i++) {
        const v = ease(t * 1.94 - i / 28)
        flake(c, i * 10 - 101, (noise(i) - .55) * 132 * v + 6, v * (4 + 6 * noise(i + 3)), i * 3 + t)
      }
      break
    }
    case 'quote':
      at(c, 0, 42 - 28 * u, -.14, u, () => {
        glow(c, 0, -20, 112, pink)
        path(c, 'M-77 -41L0 -90L77 -41V46H-77Z', '#f3cdb4', gold, 1.6)
        at(c, -4, -49, -.07, .86, () => branch(c, t))
        path(c, 'M-77 -41L0 -2L77 -41V49H-77Z', tint(c, 0, -46, 0, 50, '#fffef5', '#ffe4d3'), gold, 1.3)
        path(c, 'M-76 48L0 -4L76 48Z', white, '#dea268', .88)
        blossom(c, 0, 1, 16 + u * 3, -.3)
        star(c, 0, 1, 15, '#ffe5a1', 2 * t)
      })
      break
    case 'click':
      glow(c, 0, 0, 55, pink)
      blossom(c, 0, 0, 21 * u, -t)
      cut(c, -.58, 88, t, rose)
      for (let i = 0; i < 12; i++) {
        const angle = i * tau / 12 + t * .45
        const d = (35 + noise(i) * 52) * u
        petal(c, d * Math.cos(angle), d * Math.sin(angle) + 19 * t * t, 6 + noise(i) * 5, angle + 3 * t)
      }
      break
    case 'departure':
      at(c, 0, 0, .77, 1, () => {
        sword(c, 0, 68 - u * 65, 0, 86)
        c.fillStyle = ink
        c.fillRect(-5, -71, 10, 71)
        c.fillStyle = gold
        c.fillRect(-6, -72, 12, 4)
        c.fillRect(-6, -3, 12, 6)
        star(c, 0, 0, 26 * u, mist)
      })
      for (let i = 0; i < 27; i++) {
        const d = (1 - u) * 94 + 15
        petal(c, Math.cos(i) * d - 74 * t, Math.sin(i) * d + 68 * t, 6, i + t * 3)
      }
      break
    case 'double':
      for (const sign of [-1, 1]) {
        const y = sign * 16
        const x = sign * 29
        const fall = ease(t * 4 - (sign > 0 ? .5 : 0))
        crystal(c, x, y - (1 - fall) * 68, 21, 0, 1.6)
        ripples(c, x, y, t, 74)
      }
      break
    case 'combo':
      for (let i = 0; i < 3; i++) cut(c, .26 + i * tau / 3, 112, t - i * .14, [blue, rose, ink][i])
      flake(c, 0, 0, u * 28, t * 2)
      break
    case 'cascade':
      for (let i = 0; i < 61; i++) {
        const d = (noise(i) + t * .96) % 1
        const x = noise(i + 7) * 195 - 97 - 23 * d
        flake(c, x, d * 208 - 104, 3 + noise(i + 5) * 8, d * 3)
      }
      for (let i = -2; i <= 2; i++) {
        const y = (ease(t * 2 - Math.abs(i) * .19) - .74) * 130
        sword(c, i * 36, y - 63, Math.PI + i * .1, 106 - Math.abs(i) * 11)
      }
      break
    case 'flick':
    case 'stroke':
      c.rotate(cast.angle ?? -.51)
      cut(c, 0, 92, t, name === 'flick' ? blue : jade)
      for (let i = 0; i < 16; i++) {
        const y = (noise(i + 6) - .5) * u * 92
        const x = (i - 8) * 11
        if (name === 'flick') crystal(c, x, y, 6 + noise(i) * 16, t + i)
        else petal(c, x, y + 22 * t, 8 + noise(i) * 5, t * 6 + i, 1, i % 2 === 0)
      }
      break
    case 'wheel':
      c.rotate(a)
      for (let i = 0; i < 3; i++) {
        const x = i * 22
        c.beginPath()
        c.moveTo(x, -94)
        c.bezierCurveTo(x - 19, 0, x + 53, -24, x + 9, 76)
        stroke(c, jade, 1.1)
        for (let j = 0; j < 10; j++) {
          const d = (j * .1 + t * .6) % 1
          petal(c, x + 15 * Math.sin(5 * d + t), d * 164 - 88, 9, d * 6 + i, .68, j % 4 !== 0)
        }
      }
      break
    case 'dwell':
      ripples(c, 0, 22, t, 96)
      petal(c, 4, -64 + 82 * u, 16, u * 2)
      break
    case 'selection':
      underline(c, [[-84, -42, 168, 20], [-84, -13, 128, 20], [-84, 16, 93, 20]], t)
      break
    case 'move':
      for (let i = 0; i < 46; i++) {
        const d = t * 3 + i * .14
        const x = i * 4.4 - 105
        const y = Math.sin(d) * 32
        if (i % 5 === 0) petal(c, x, y - 12, 6, d)
        else star(c, x, y, 5.1, blue)
      }
      break
    case 'input':
      for (let i = 0; i < 4; i++) petal(c, (i - 1.5) * u * 19, -u * (31 + 25 * noise(i)), 10, i + t * 2)
      break
    case 'task':
      arc(c, 0, 0, 49 * u, -1, u * tau, gold, 2)
      c.beginPath()
      c.moveTo(-32, -1)
      c.lineTo(-10, 19)
      c.lineTo(56 * u - 10, 19 - 63 * u)
      stroke(c, jade, 6)
      star(c, 56 * u - 10, 19 - 63 * u, 16, gold)
      break
    case 'save':
      at(c, 0, 0, -.13, 1.4 - .4 * u, () => {
        c.fillStyle = '#ac2245e8'
        c.beginPath()
        c.roundRect(-49, -32, 98, 64, 6)
        c.fill()
        c.strokeStyle = white
        c.lineWidth = 2
        c.strokeRect(-45, -28, 90, 56)
        c.fillStyle = white
        c.textAlign = 'center'
        c.font = 'bold 39px KaiTi, STKaiti, serif'
        c.fillText('雪月', 0, 13)
        blossom(c, 44, -27, 15, t)
      })
      break
    case 'focus':
      moon(c, 0, -19, 45 * u)
      ripples(c, 0, 37, t * .55, 118)
      for (let i = 0; i < 3; i++) {
        const y = 24 + 5 * i
        const x = 12 * Math.sin(t * 7 + i)
        c.fillStyle = gold
        c.fillRect(x - 24, y, 48, 1.6)
      }
      petal(c, 21 - t * 36, 52, 8, 1.4 + .42 * t)
      break
    default:
      coverArt(c, name, t)
  }
}
