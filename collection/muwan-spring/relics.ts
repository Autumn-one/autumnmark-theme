import type { Pen } from './api'
import {
  amber,
  arc,
  blue,
  dot,
  flower,
  formation,
  frac,
  glint,
  glow,
  gradient,
  pearl,
  shape,
  tau,
  teal
} from './art'

export function slip(c: Pen, t: number, scale = 1) {
  c.save()
  c.rotate(0.11 * Math.sin(t * tau) - 0.18)
  c.scale(scale, scale)
  const jade = gradient(c, -34, -46, 34, 56, '#104e62', '#26a6a4', '#9bffe6', '#42afaf', '#164665')
  const edge = gradient(c, -28, -67, 31, 70, '#96521c', '#fff5c5', '#eeb658', '#83411a', '#ffe889')
  glow(c, 0, -8, 108, '#32d7cc')
  c.save()
  c.translate(0, 52)
  for (let i = 0; i < 14; i++) {
    const d = i - 6.5
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(
      13 + d,
      18,
      Math.sin(t * 11) * 30 + d,
      32,
      22 * Math.sin(t * 11 - 2) + d * 1.6,
      56 - Math.abs(d)
    )
    c.strokeStyle = i % 3 ? '#d28b35' : '#ffcd69'
    c.lineWidth = 1.65
    c.stroke()
  }
  c.restore()
  shape(
    c,
    'M0 -80L17 -69Q34 -72 34 -53V32Q35 51 18 48L0 60L-18 48Q-35 51 -34 32V-53Q-34 -72 -17 -69Z',
    jade,
    edge,
    4
  )
  shape(c, 'M0 -70L23 -57V31L0 45L-23 31V-57Z', '#03667999', '#f7ffce', 1.5)
  shape(
    c,
    'M0 -53C-36 -11 39 -41 7 -7C-23 23 -22 4 -10 0M-14 -22Q-23 -39 4 -36M-12 25Q9 5 15 18Q18 27 0 27',
    undefined,
    '#e3ffe3',
    3
  )
  shape(c, 'M0 -48L9 -54L5 -45L11 -42L-5 -40L-10 -50Z', '#fff1a3')
  for (const y of [-75, 54]) {
    pearl(c, 0, y, 8, true)
    glint(c, 0, y, 7, '#ffb83e')
  }
  c.restore()
}

export function furnace(c: Pen, opening: number, scale = 1) {
  c.save()
  c.scale(scale, scale)
  const gold = gradient(
    c,
    -79,
    0,
    77,
    0,
    '#7d3320',
    '#ffba59',
    '#fff9b0',
    '#aa5418',
    '#f79c39',
    '#772e1b',
    '#ffd371'
  )
  const bronze = gradient(c, 0, -34, 0, 45, '#8b3a1a', '#34282e', '#297270', '#112d40', '#773c1f')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    shape(c, 'M36 23L66 16L69 57Q73 70 58 65L55 50Z', bronze, gold, 5)
    shape(c, 'M59 -30C75 -96 112 -52 82 -27C66 -18 100 7 53 16M68 -36C84 -75 96 -50 81 -43', undefined, gold, 8)
    pearl(c, 84, -52, 5, true)
    c.restore()
  }
  shape(c, 'M-67 -31Q-97 39 -17 44L0 54L17 44Q97 39 67 -31Z', bronze, gold, 5)
  shape(c, 'M-71 -12Q0 4 71 -12M-67 17Q0 41 67 17M-48 30Q0 48 48 30', undefined, gold, 3)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    shape(
      c,
      'M11 6C21 -14 58 5 42 13C33 17 26 4 36 6M11 12Q42 36 57 2L67 -4M16 9Q53 30 63 -5',
      undefined,
      '#ffe59d',
      2
    )
    c.restore()
  }
  shape(c, 'M-10 36L-5 64L-13 69L0 74L13 69L5 64L10 36Z', bronze, gold, 3)
  dot(c, 0, -31, 77, gold, 15)
  dot(c, 0, -32, 66, '#932919', 10)
  dot(c, 0, -31, 62, '#fff69d', 8)
  flower(c, 0, 12, 23, 0.02, false, 8)
  pearl(c, 0, 12, 10, true)
  c.save()
  c.translate(-opening * 104, -34 - opening * 72)
  c.rotate(-opening * 0.75)
  c.globalAlpha *= 1 - opening
  shape(c, 'M-71 0Q-60 -36 -14 -34L0 -48L14 -34Q60 -36 71 0Q0 21 -71 0Z', bronze, gold, 5)
  shape(c, 'M-59 -13Q0 0 59 -13M-37 -26Q0 -15 37 -26', undefined, gold, 3)
  pearl(c, 0, -44, 10, true)
  c.restore()
  c.restore()
}

export function fire(c: Pen, x: number, y: number, size: number, time: number) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  glow(c, 0, -0.42, 1.1, '#ffa71a')
  const g = gradient(c, 0, -1.55, 0, 0, '#e2222000', '#ea3923', '#ff9415', '#ffed81')
  for (let i = 0; i < 12; i++) {
    const offset = Math.sin(i * 1.7)
    const f = frac(i * 0.63 + time)
    c.save()
    c.globalAlpha *= 0.44 + 0.56 * Math.sin(Math.PI * f)
    c.translate(offset * 0.32, -f * 0.36)
    c.rotate(offset * 0.36 * Math.cos(time * 7 + i))
    c.scale(0.7, (0.65 + f * 0.7) * (1 - Math.abs(offset) * 0.35))
    shape(
      c,
      'M0 .04C-.57 0 -.28 -.55 -.39 -.82Q-.15 -.68 -.17 -.5C-.01 -1.1 .4 -.86 .08 -1.59C.8 -.98 -.06 -.58 .24 -.41L.38 -.73Q.6 0 0 .04',
      g
    )
    c.restore()
  }
  shape(c, 'M0 0C-.49 -.26 .17 -.51 -.05 -1.05Q.24 -.7 .14 -.39L.29 -.54Q.35 -.07 0 0', '#fffcbd')
  glint(c, 0, -0.27, 0.21, amber)
  c.restore()
}

function dragonHead(c: Pen, t: number) {
  const ice = gradient(c, 0, -37, 0, 29, '#ecfffb', '#4fdcdf', '#147692', '#083c60', '#bbfff7')
  const horn = gradient(c, 0, -54, 0, 4, '#fffed0', '#dda142', '#fff5b0')
  for (let i = 0; i < 10; i++) {
    c.save()
    c.rotate(-1.05 + i * 0.22 + 0.11 * Math.sin(23 * t + i))
    c.scale(0.8 + Math.sin(i * 3) * 0.16, 0.92)
    shape(c, 'M7 3Q-13 -32 -46 -20L-35 -14Q-77 -23 -99 -5Q-72 -11 -56 4L-67 14Q-33 6 -30 18Z', ice, '#bafffd', 1.3)
    c.restore()
  }
  shape(
    c,
    'M0 -9L-18 -42L-32 -64L-26 -42L-51 -53L-25 -33L-19 -10M-15 -9L-43 -32L-65 -63L-61 -42L-84 -51L-58 -31L-34 -20L-52 -19Z',
    horn,
    '#a66e30',
    1
  )
  shape(
    c,
    'M-27 -15L-17 -31L14 -22L24 -8L42 -5L53 -12L63 -3L62 9L51 13L25 10L11 21L48 19L55 27L15 32L-11 23L-23 33L-22 15L-42 15L-28 5L-43 -8Z',
    ice,
    '#b8fffc',
    2
  )
  shape(c, 'M13 15L24 8L55 12L40 17L17 21Z', '#143349')
  shape(c, 'M44 9L48 21L53 10M27 9L31 16L36 10M11 24L7 49L21 31L27 42L30 27', '#ffffef')
  shape(c, 'M-19 -19Q4 -28 24 -5L-3 -9L-20 -2L-6 -11Z', '#effff7')
  shape(c, 'M-7 -6Q5 12 20 -3L5 -7Z', '#072f47')
  shape(c, 'M-1 -5L15 -3Q5 4 -1 -5', '#fff7a3')
  shape(c, 'M46 -2L56 -5L52 1Z', '#044965')
  glint(c, 8, -3, 5, '#ffbf40')
  for (const side of [1, -1]) {
    c.beginPath()
    c.moveTo(53, 5)
    c.bezierCurveTo(96, side * 62, 2, side * (52 + 15 * Math.cos(t * 21)), -21, side * 51)
    c.bezierCurveTo(-64, side * 54, -78, side * 25, -118, side * (48 + 17 * Math.sin(t * 25)))
    c.strokeStyle = '#16838e'
    c.lineWidth = 3
    c.stroke()
    c.strokeStyle = '#fff5b4'
    c.lineWidth = 1.5
    c.stroke()
  }
}

export function dragon(c: Pen, t: number, radius: number, angle: number) {
  const end = angle - t * tau * 1.42
  const length = Math.min(1, t * 4) * 5.15
  const count = 105
  const spine = (u: number) => {
    const a = end + length * u
    const r = radius * (1 + 0.084 * Math.sin(3 * a + t * 16) + 0.035 * Math.sin(8 * a + t * 18))
    return { x: r * Math.cos(a), y: r * Math.sin(a) }
  }
  const skin = gradient(c, 0, -1, 0, 1, blue, '#53e3e8', '#207f98', '#0c547c')
  const head = spine(0)
  glow(c, head.x, head.y, 97, '#2cb8d1')
  for (let i = count; i >= 0; i--) {
    const u = i / count
    const p = spine(u)
    const forward = spine(u - 0.005)
    const turn = Math.atan2(forward.y - p.y, forward.x - p.x)
    const girth = (1 - u ** 2) * 14 + 2
    c.save()
    c.translate(p.x, p.y)
    c.rotate(turn)
    if (i === 0) {
      dragonHead(c, t)
    } else {
      if (i === count) {
        for (let tine = -2; tine <= 2; tine++) {
          c.save()
          c.rotate(tine * 0.23 + Math.sin(t * 21 + tine) * 0.09)
          const plume = gradient(c, 0, 0, -59, 0, blue, '#20c9c4', '#59dcf400')
          shape(c, 'M6 0Q-16 -15 -62 5Q-38 1 -17 6Z', plume, '#d2fffe8a', 0.9)
          c.restore()
        }
      }
      if (i === 21 || i === 64) {
        c.save()
        c.rotate(0.19 * Math.sin(t * 18 + i))
        shape(
          c,
          'M-3 0L-17 -22Q-22 -31 -10 -31L9 -35L24 -49L21 -37L34 -36L42 -26L27 -29L34 -19L10 -26L-7 -22L11 -3',
          gradient(c, -10, 0, 13, -37, blue, teal, '#faffde'),
          '#d6fff6',
          1.8
        )
        c.restore()
      }
      c.scale(Math.max(6, girth), girth)
      if (i % 2 === 0) shape(c, 'M.5 -.3L-.8 -1.7L-.58 -.8L-1.3 -.96L-.8 .25Z', '#1d859e', '#b0fffa', 0.06)
      dot(c, 0, 0, 0.92, skin, 1)
      shape(c, 'M.12 -.97Q-.48 -.36 .26 0Q-.54 .39 .12 .97M.27 -.56L-.21 0L.27 .47', undefined, '#c9fff6a6', 0.058)
      dot(c, 0, -0.7, 0.49, '#dff9ef', 0.07)
    }
    c.restore()
  }
}

export function ninefold(c: Pen, t: number) {
  c.save()
  c.translate(0, 55)
  c.scale(1, 0.47)
  formation(c, 186, t * 2, blue, 9)
  formation(c, 121, -t * 3, teal, 9)
  c.restore()
  const rise = Math.min(1, Math.max(0, (t - 0.19) * 4))
  if (rise > 0) {
    c.save()
    c.translate(0, 55)
    c.scale(1, rise)
    const veil = c.createRadialGradient(-53, -112, 12, 0, 0, 158)
    veil.addColorStop(0, '#f8fff96b')
    veil.addColorStop(0.68, '#3cd3d023')
    veil.addColorStop(0.96, '#14a5c05c')
    veil.addColorStop(1, '#9afdf9bc')
    c.beginPath()
    c.arc(0, 0, 158, Math.PI, tau)
    c.ellipse(0, 0, 158, 72, 0, 0, Math.PI)
    c.fillStyle = veil
    c.fill()
    c.clip()
    for (let lane = 0; lane < 9; lane++) {
      const x = Math.cos((tau * lane) / 9 + t * 2)
      c.beginPath()
      c.moveTo(158 * x, 72 * Math.sin((tau * lane) / 9 + t * 2))
      c.quadraticCurveTo(150 * x, -118, 0, -158)
      c.strokeStyle = '#bffffcbd'
      c.lineWidth = 1.45
      c.stroke()
    }
    arc(c, 156, '#229ab6', 2, Math.PI, Math.PI)
    glint(c, 0, -149, 19, teal)
    c.restore()
  }
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9 + t * 2
    const x = Math.cos(a) * 158
    const y = 55 + Math.sin(a) * 72
    const h = (98 + Math.sin(t * 18 + i) * 16) * Math.min(1, Math.max(0, (t - 0.021 * i) * 8))
    c.save()
    c.translate(x, y)
    c.scale(1, h / 120)
    const bone = gradient(c, -14, 0, 14, 0, '#4b839e', '#fffae4', '#b2e8e0', '#155a7a')
    shape(c, 'M0 5L-13 -67L-6 -78L-11 -95L0 -120L11 -95L6 -78L13 -67Z', bone, blue, 1.5)
    shape(c, 'M0 -4L-3 -63L0 -71L3 -63Z', blue)
    shape(c, 'M-15 -73L0 -84L15 -73L0 -61Z', teal, '#ffd887', 2)
    glint(c, 0, -73, 9, teal)
    c.restore()
  }
  glow(c, 0, 9, 72, teal)
  c.save()
  c.translate(0, 10)
  arc(c, 54, blue, 1)
  flower(c, 0, 0, 53, -t * 4, false, 9)
  c.restore()
}
