import type { Action, Cast } from './api'
import { arc, blue, clamp, fan, feather, gem, glow, gold, noise, path, plum, rise, ruby, scatter, star, tau, type Pen } from './drawing'
import { charge, desires, globe, release, seal, slash, wake, ward } from './techniques'

const crownWing = new Path2D('M0 8C-30 -48 -30 -10 -65 -42Q-57 -14 -35 -9Q-49 -5 -74 -17Q-57 2 -37 2Q-21 2 0 8Z')
const crownDetail = new Path2D('M0 8Q-13 -14 -53 -29M-5 7Q-24 -10 -52 -7M0 14C-25 2 -33 23 -55 8C-49 25 -18 11 0 17')
function coronet(c: Pen, t: number) {
  c.save()
  const k = rise(t * 3.4)
  c.scale(k, k)
  glow(c, 0, 0, 92, gold)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 5; i++) feather(c, -10, 0, -(i + 1) * .27 * k, 86 + 17 * Math.sin(2 * i + t * 5))
    path(c, crownWing, plum, gold, 1.75)
    c.strokeStyle = '#ffdc94'
    c.lineWidth = 1.5
    c.stroke(crownDetail)
    c.restore()
  }
  gem(c, 0, -2, 16)
  gem(c, 0, 26, 6, true)
  c.restore()
}

function pendant(c: Pen, t: number, end: number) {
  const x = 27 * Math.sin(t * 9) * (1 - t)
  c.beginPath()
  c.moveTo(0, -110)
  c.quadraticCurveTo(2 * x, -91, x, end)
  c.lineWidth = 1.8
  c.strokeStyle = '#ad6a31'
  c.stroke()
  gem(c, x, end, 11, true)
  feather(c, x, end + 8, Math.PI - .09 * Math.sin(t * 12), 55)
  star(c, x - 5, end - 5, 10)
}

function wind(c: Pen, t: number, up: boolean) {
  for (let i = 0; i < 11; i++) {
    const u = clamp(1.32 * t - .32 * noise(i))
    const x = (noise(i + 51) - .5) * 189 + 17 * Math.sin(6 * u + i)
    const y = (up ? -1 : 1) * (164 * u - 82)
    feather(c, x, y, u * 5 + i, (31 + 42 * noise(i + 2)) * Math.sin(Math.PI * u), i % 4 === 0)
    star(c, x, y, 4, gold)
  }
}

function curtain(c: Pen, t: number, part: boolean) {
  const open = part ? rise(t * 1.44) : 1 - rise(t * 1.38)
  const edge = 123 * open
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    const silk = c.createLinearGradient(edge, 0, edge + 65, 0)
    silk.addColorStop(0, '#a9043abe')
    silk.addColorStop(.2, '#fbc17484')
    silk.addColorStop(.48, '#7b093988')
    silk.addColorStop(1, '#6e1a3700')
    for (let i = 0; i < 3; i++) {
      const x = edge + i * 9
      c.beginPath()
      c.moveTo(x * .6, -120)
      c.bezierCurveTo(x + 69, -54, x - 44, 46, x, 115)
      c.bezierCurveTo(x + 9, 50, x + 68, -35, x + 61, -120)
      c.fillStyle = silk
      c.fill()
      c.lineWidth = i === 0 ? 1.35 : .5
      c.strokeStyle = gold
      c.stroke()
    }
    c.restore()
  }
  fan(c, 0, 34, .21 - open * .35, 111, open)
  scatter(c, t, 135, 25, false, !part)
}

export function paint(c: Pen, action: Action, t: number, cast: Cast) {
  const k = rise(t * 2.65)
  const out = rise(t)
  const angle = cast.angle ?? 0
  switch (action) {
    case 'clockwise':
      desires(c, t, angle)
      break
    case 'counterclockwise':
      ward(c, t, angle)
      break
    case 'charge':
      charge(c, t)
      break
    case 'release':
      release(c, t, cast.power ?? 1)
      break
    case 'click':
      slash(c, 0, 12, 95 * k, -.65 + .52 * t)
      feather(c, -32 * k, 34 * k, .81, 104 * k)
      scatter(c, t, 88, 17)
      break
    case 'context':
      glow(c, 0, -10, 108, ruby)
      fan(c, -12, 26, -1.62 + 1.14 * k, 116, k)
      scatter(c, t, 97, 16)
      break
    case 'middle':
      c.save()
      c.translate(0, 48 * (1 - k))
      globe(c, 92 * k, t)
      pendant(c, t, -76 + k * 46)
      c.restore()
      c.scale(1, .24)
      for (let i = 0; i < 3; i++) {
        c.save()
        c.translate(0, 230 + i * 30)
        wake(c, 7 + (90 + 13 * i) * out, i * 2 - t * 6, true)
        c.restore()
      }
      break
    case 'arrival':
    case 'departure':
      curtain(c, t, action === 'arrival')
      break
    case 'mistress':
      coronet(c, t)
      wake(c, 8 + 95 * out, 6 * t, false)
      break
    case 'fan':
      fan(c, 0, 34, -.9 * (1 - out), 121, k)
      for (let i = -2; i <= 2; i++) {
        const a = i * .51
        const v = rise(t * 1.9 - Math.abs(i) * .14)
        slash(c, 89 * v * Math.sin(a), -89 * v * Math.cos(a), 37 * v, a + .18)
      }
      break
    case 'smile':
      for (const side of [-1, 1]) {
        c.save()
        c.scale(side, 1)
        fan(c, 12 + 41 * out, 3, 1.22 + t * .6, 92, .62 * k)
        c.restore()
      }
      slash(c, 0, -9, 92 * k, Math.PI + .23 - .5 * t)
      gem(c, 0, 12, k * 10)
      break
    case 'dream':
      seal(c, k * 82, t * 1.8)
      for (let i = 0; i < 6; i++) {
        const a = i * tau / 6 - t * 2
        const d = 110 * k - 32 * Math.sin(t * tau)
        gem(c, d * Math.cos(a), d * Math.sin(a), 9)
      }
      scatter(c, t, 111, 22, false, true)
      break
    case 'plumes':
      wind(c, t, true)
      for (let i = 0; i < 3; i++) slash(c, 0, 73 - 132 * out + i * 17, 115 * k, -.36 + i * .25)
      break
    case 'veil':
      for (const side of [-1, 1]) {
        c.save()
        c.scale(side, 1)
        wake(c, 10 + k * 81, -t * 5.6, true)
        c.restore()
      }
      pendant(c, t, -94 + 80 * k)
      scatter(c, t, 116, 35, true)
      break
    case 'double':
      slash(c, -23, 15, 122 * k, -1)
      slash(c, 23, 15, 122 * rise((t - .12) * 4), 1, true)
      gem(c, 0, 0, 12 * k)
      break
    case 'combo':
      for (let i = 0; i < 3; i++) {
        const f = rise(t * 3 - i * .47)
        fan(c, 0, 0, i * tau / 3 + f, 111 * f, .72 * f)
      }
      break
    case 'flick':
      c.rotate(angle)
      feather(c, 112 * out - 143, 0, Math.PI / 2, 104)
      slash(c, 0, -26, 90, Math.PI)
      break
    case 'stroke':
      c.rotate(angle)
      for (const side of [-1, 1]) {
        c.beginPath()
        c.moveTo(-100, 0)
        c.bezierCurveTo(-27, side * 54 * k, 16, -side * 55 * k, 200 * out - 100, 0)
        c.strokeStyle = side > 0 ? ruby : gold
        c.lineWidth = 2
        c.stroke()
      }
      gem(c, 200 * out - 100, 0, 10)
      break
    case 'wheel':
      wind(c, t, !!angle)
      break
    case 'dwell':
      pendant(c, t, -90 + k * 72)
      glow(c, 0, 3, 26, blue)
      break
    case 'input':
      feather(c, 0, 3, .1 + t, k * 56, true)
      scatter(c, t, 42, 7)
      break
    case 'task':
      feather(c, -4, 16, -.81, k * 47)
      feather(c, -4, 16, .72, k * 87)
      gem(c, -4, 16, k * 12, true)
      break
    case 'save':
      c.rotate(-.18)
      c.strokeStyle = ruby
      c.lineWidth = 4
      c.strokeRect(-54 * k, -54 * k, 108 * k, 108 * k)
      arc(c, 47 * k, gold, 1.5)
      fan(c, 0, 19, 0, 48, k)
      break
    case 'all':
      seal(c, 104 - 36 * k, -out * 3.3)
      scatter(c, t, 139, 37, false, true)
      break
    case 'milestone':
      coronet(c, t)
      for (let i = 0; i < 6; i++) {
        const a = i * tau / 6 + out * 3.2
        feather(c, Math.sin(a) * 63, -Math.cos(a) * 63, a + .4, k * 68)
      }
      scatter(c, t, 141, 40)
      break
    case 'focus':
      for (let i = 0; i < 3; i++) wake(c, 96 - i * 12, i * 2 - out * 5, true, 1.8)
      gem(c, 0, 0, 14 * k, true)
      break
    case 'selection':
      for (let i = -1; i <= 1; i++) {
        c.fillStyle = i === 0 ? ruby : gold
        c.fillRect(-70, i * 24, 140 * k, 1.8)
        feather(c, 140 * k - 70, i * 24, .8, 23)
      }
      break
    case 'move':
      for (let i = 0; i < 21; i++) {
        const u = (i / 21 + t) % 1
        const y = 22 * Math.sin(tau * u)
        if (i % 4 === 0) feather(c, u * 180 - 90, y, .8, 19)
        else star(c, u * 180 - 90, y, 3, i % 2 ? ruby : gold)
      }
      break
  }
}
