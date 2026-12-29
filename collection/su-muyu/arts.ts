import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import type { Action, Cast } from './techniques'
import { arc, at, bamboo, dot, drop, gold, haze, ink, jade, line, pearl, ribs, ripple, sector, silver, spray, star, stroke, sweep, vermilion } from './ink'
import { blade, folded, parasol, thread } from './weapons'
import { deploy, gather, recall, release, storm } from './formation'
import { drawTrail } from './trail'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, width, height] of rows) {
    const end = x + width * ease(t * 1.6)
    const base = y + height
    thread(c, x, base, end, base, Math.sin(t * 8) * .009)
    line(c, x, base + 2, end, base + 2, jade, .66)
    if (width > 20) star(c, end, base, 5)
  }
}

function cut(c: Pen, t: number, a: number, color: string, offset = 0) {
  const v = ease(t / .66)
  if (!v) return
  at(c, 0, 0, 1, a, () => {
    c.translate(0, offset)
    const x = v * 184 - 92
    const tail = clamp(t * 1.46 - .3) ** 2 * 170 - 96
    const g = c.createLinearGradient(tail, 0, x, 0)
    g.addColorStop(0, color + '00')
    g.addColorStop(.61, color)
    g.addColorStop(1, ink)
    c.beginPath()
    c.moveTo(tail, 0)
    c.quadraticCurveTo(15, -15, x, 0)
    c.quadraticCurveTo(30, 8, tail, 0)
    c.fillStyle = g
    c.fill()
    line(c, tail, 0, x, 0, pearl, 1.4)
    line(c, tail * .84, 5, x, 0, color, 1)
    blade(c, x - 12, 0, 36, 0)
    star(c, x, 0, 8, silver)
  })
}

function lantern(c: Pen, x: number, y: number, scale: number) {
  at(c, x, y, scale, .06, () => {
    haze(c, 0, 0, 47, gold)
    c.fillStyle = '#c64323'
    c.beginPath()
    c.ellipse(0, 0, 18, 20, 0, 0, tau)
    c.fill()
    haze(c, 0, 0, 19, '#fff9b8')
    for (let k = -15; k <= 15; k += 5) {
      c.beginPath()
      c.moveTo(k / 2, -18)
      c.quadraticCurveTo(k * 1.6, 0, k / 2, 18)
      stroke(c, '#8d321b', .96)
    }
    for (const y of [-19, 19]) line(c, -8, y, 8, y, ink, 4)
    line(c, 0, 22, 0, 37, vermilion, 3)
    dot(c, 0, 25, 2, gold)
  })
}

function boat(c: Pen, t: number) {
  const x = 47 - ease(t) * 99
  const y = Math.sin(t * tau) * 4
  haze(c, 0, -12, 111, '#ffce85aa')
  ripple(c, x, y + 24, 85, t, '#a95329')
  at(c, x, y, 1, .045 * Math.cos(t * tau), () => {
    c.fillStyle = '#193943'
    c.beginPath()
    c.moveTo(-68, 5)
    c.quadraticCurveTo(0, 29, 71, 3)
    c.lineTo(48, 24)
    c.lineTo(-47, 24)
    c.closePath()
    c.fill()
    line(c, -42, 21, 47, 21, gold, 1.55)
    for (let i = 3; i >= 0; i--) {
      at(c, i * 10, 12, 1, 0, () => {
        c.beginPath()
        c.arc(0, 0, 23, Math.PI, tau)
        c.fillStyle = i === 0 ? ink : '#496968'
        c.fill()
        stroke(c, '#ffa95f', 1.35)
      })
    }
    line(c, -37, -41, -37, 15, ink, 2.4)
    lantern(c, -37, -25, .5)
    at(c, 25, -6, .55, -1.02, () => folded(c, 0))
  })
  for (let i = 0; i < 32; i++) {
    const dy = 29 + i * 1.56
    const px = x - 36 + Math.sin(i * 98 + t * 9) * i * .64
    line(c, px - 6, dy, px + noise(i) * 14, dy, i % 3 ? '#d99148b0' : '#21516280', 1.75)
  }
}

function web(c: Pen, t: number) {
  const r = ease(t / .57) * 99
  const turn = t * .88
  haze(c, 0, 0, 115, '#22526568')
  for (let i = 0; i < ribs; i++) {
    const a = turn + i * sector
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    line(c, 0, 0, x, y, ink, .56)
    for (let j = 1; j <= 4; j++) {
      const f = j * .25
      thread(c, x * f, y * f, r * f * Math.cos(a + sector), r * f * Math.sin(a + sector), .22)
    }
    drop(c, x, y, 3)
  }
  star(c, 0, 0, 14)
}

function crossing(c: Pen, t: number, entering: boolean) {
  const u = entering ? ease(t / .54) : 1 - ease(t / .72)
  ripple(c, 0, 61, 107, t)
  for (let i = 0; i < 31; i++) {
    const x = (noise(i) - .5) * 185
    const y = ((t * 2.28 + noise(i + 1)) % 1) * 145 - 112
    line(c, x, y, x - 2, y + 11, '#15697886', 1)
  }
  const scale = entering ? .8 + .15 * t : .86 - .48 * t
  at(c, 0, -32 * u + 6, scale, .16 - t * .28, () => {
    if (u < .28) folded(c, u * 2)
    else parasol(c, 85 * u, u * 2.47 + t, .46, true)
  })
  if (entering) spray(c, t, 28, 104)
  else {
    for (let i = 0; i < 6; i++) ripple(c, (i % 2 ? 22 : -18) * (1 - i * .1), 82 - 22 * i, 37, (t - i * .11) * 1.9)
  }
}

function fan(c: Pen, t: number, lineUp: boolean) {
  const u = ease(t / .53)
  const spread = ease((t - .34) / .54)
  haze(c, 0, 0, 115, '#16596e8f')
  for (let i = -8; i <= 8; i++) {
    const a = Math.PI / 2 + i * .142 * u
    const x = lineUp ? i * 12 * u : Math.cos(a) * 73 * u
    const y = lineUp ? -28 + Math.cos(i * .4 + t * 8) * 17 : 33 - Math.sin(a) * 73 * u
    thread(c, 0, 48, x, y, i * .018)
    blade(c, x, y, 38, lineUp ? Math.PI / 2 - .4 * spread : -a)
    star(c, x, y, 2.8, gold)
  }
  blade(c, 0, 48, 86, -Math.PI / 2, true)
  if (lineUp) {
    ripple(c, 0, 50, 98, t)
    cut(c, spread, 0, jade, 52)
  } else {
    sweep(c, 95 * u, Math.PI + t * .56, 2.47, 6, jade)
    spray(c, t, 38, 104, true)
  }
}

export function draw(c: Pen, kind: Action, t: number, position: Cast) {
  const angle = position.angle ?? 0
  const u = ease(t / .65)
  switch (kind) {
    case 'clockwise': return deploy(c, t, angle)
    case 'counterclockwise': return recall(c, t, angle)
    case 'middle': return storm(c, t)
    case 'charge': return gather(c, t)
    case 'release': return release(c, t, position.power ?? 1)
    case 'arrival': return crossing(c, t, true)
    case 'departure': return crossing(c, t, false)
    case 'all': return web(c, t)
    case 'dusk': return boat(c, t)
    case 'rampart': return fan(c, t, true)
    case 'array': return fan(c, t, false)
    case 'selection': return underline(c, [[-85, -66, 170, 32], [-85, -22, 156, 32], [-85, 22, 101, 32]], t)
    case 'click':
      ripple(c, 0, 6, 94, t)
      cut(c, t, -.74, jade)
      spray(c, t, 21, 73)
      break
    case 'context':
      ripple(c, 0, 33, 111, t)
      at(c, 0, -18, u, -.31, () => parasol(c, 86, t * 2.4, .7, true))
      spray(c, t, 36, 104)
      break
    case 'move': {
      const points = Array.from({ length: 40 }, (_, i) => ({
        index: i, x: -102 + 5.1 * i, y: -38 * Math.sin(i * .18 + t * 5), time: i * 10
      }))
      drawTrail(c, points, 390, 425)
      break
    }
    case 'double':
      cut(c, t, -.61, jade)
      cut(c, t - .15, .61, vermilion)
      star(c, 0, 0, u * 21)
      break
    case 'combo':
      for (let i = 0; i < 3; i++) cut(c, t - i * .13, -.7 + i * tau / 3, i === 0 ? vermilion : ink, 17)
      spray(c, t, 28, 113, true)
      break
    case 'cascade':
      haze(c, 0, 0, 112, '#600933e6')
      for (let i = 0; i < 7; i++) {
        const a = i * tau / 7 + t * 1.5
        blade(c, 26 * Math.cos(a), 26 * Math.sin(a), 70 * u, a)
      }
      for (let j = 0; j < 6; j++) cut(c, t - j * .067, .76 + j * .54, vermilion, 24)
      spray(c, t, 55, 126, true)
      break
    case 'flick':
    case 'stroke':
      if (kind === 'stroke') {
        at(c, 0, 0, 1, angle, () => {
          for (let i = 0; i < 18; i++) {
            const d = (i % 2 ? 1 : -1) * 66 * noise(i) * u
            line(c, i * 11 - 92, d * .5, i * 11 - 92, d, '#158697ad', .82)
            drop(c, i * 11 - 92, d, 1.93, d < 0 ? Math.PI : 0)
          }
        })
      }
      cut(c, t, angle, kind === 'flick' ? ink : jade)
      break
    case 'wheel':
      at(c, 0, 0, .48, angle, () => parasol(c, 76, 6 * t))
      for (let i = 0; i < 11; i++) {
        const turn = i * tau / 11 + (angle ? -1 : 1) * u * 3
        const r = 36 + u * 50
        drop(c, Math.cos(turn) * r, Math.sin(turn) * r, 3, turn - Math.PI / 2)
        arc(c, r, turn, angle ? .34 : -.34, jade, .92)
      }
      break
    case 'dwell':
      bamboo(c, -79, -77, 89, .36 + Math.sin(t * 9) * .06)
      bamboo(c, -67, -75, 57, .94)
      if (t < .54) drop(c, 0, -43 + (t / .54) ** 3 * 81, 7)
      ripple(c, 0, 38, 93, (t - .5) * 2)
      break
    case 'input':
      drop(c, 14, u * 35 - 46, 6.6 - 4 * t)
      ripple(c, 12, -4, 52, t)
      break
    case 'task':
      line(c, -44, -5, -11, 31, ink, 6)
      blade(c, -11, 31, 109 * u, -.85)
      star(c, 60 * u, 23 - 76 * u, 14)
      spray(c, t, 18, 76, true)
      break
    case 'save':
      at(c, 0, 0, 1.3 - .52 * u, -.16, () => {
        c.fillStyle = vermilion
        c.beginPath()
        c.roundRect(-54, -54, 108, 108, 9)
        c.fill()
        c.strokeStyle = pearl
        c.lineWidth = 2
        c.strokeRect(-48, -48, 96, 96)
        c.fillStyle = pearl
        c.textAlign = 'center'
        c.font = 'bold 72px STKaiti, KaiTi, serif'
        c.fillText('雨', 0, 24)
      })
      spray(c, t, 27, 113, true)
      break
    case 'milestone':
      haze(c, 0, 0, 120, '#163e4dcc')
      for (let i = 0; i < 17; i++) {
        const x = 208 * (noise(i) - .5)
        const y = 94 - (noise(i + 7) + t) * 114
        lantern(c, x, y, .27 + noise(i + 3) * .35)
      }
      ripple(c, 0, 72, 101, t, '#ef9e42')
      break
    case 'focus':
      haze(c, 0, 0, 122, '#123347')
      dot(c, 0, -12, u * 59, '#ffefc1')
      ripple(c, 0, 54, 110, t)
      at(c, 0, 0, .85, -.19, () => folded(c, 0))
      break
    case 'gate':
      for (const side of [-1, 1]) {
        for (let k = 0; k < 5; k++) {
          const x = side * (89 - k * 13 * u)
          blade(c, x, 39 + k * 5, 81, -Math.PI / 2)
          thread(c, x, 39 + k * 5, -x, -26, -.17)
        }
      }
      at(c, 0, -34, u, .08, () => parasol(c, 76, t * 2, .34, true))
      break
    case 'canopy':
      parasol(c, 84 * u, u * 2.5)
      for (let i = 0; i < ribs; i++) {
        const a = i * sector + u * 2.5
        const d = 90 * u + 30 * t * t
        star(c, d * Math.cos(a), d * Math.sin(a), 5, gold)
      }
      break
    case 'vigil':
      c.scale(1, .56 + .44 * u)
      haze(c, 0, 0, 110, '#0a2738cc')
      c.beginPath()
      c.moveTo(-104, 0)
      c.quadraticCurveTo(0, -90 * u, 104, -8)
      c.quadraticCurveTo(0, 82 * u, -104, 0)
      c.fillStyle = '#d9f7f3'
      c.fill()
      stroke(c, ink, 4)
      dot(c, 0, -4, 39 * u, ink)
      at(c, 0, -4, u, 0, () => parasol(c, 31, -t * 2.7))
      star(c, -11, -19, 7, silver)
  }
}
