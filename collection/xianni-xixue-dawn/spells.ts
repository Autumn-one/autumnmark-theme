import type { Pen } from './api'
import {
  arc,
  azure,
  blue,
  bronze,
  butterfly,
  clamp,
  coral,
  crystal,
  flare,
  glint,
  gold,
  line,
  noise,
  out,
  pearl,
  phase,
  pill,
  ruby,
  shatter,
  shock,
  stream,
  stroke,
  tablet,
  tau,
  wash
} from './jade'
import { compass, pearlShell, rebirth, throne } from './rituals'

export const duration = {
  compass: 2360,
  rebirth: 2520,
  throne: 1620,
  bind: 1180,
  gather: 1260,
  volley: 1510,
  butterfly: 720,
  twins: 1050,
  surge: 820,
  slash: 690,
  oracle: 1420,
  open: 1170,
  close: 860,
  flock: 1700,
  align: 1380,
  fan: 1340,
  elixir: 1680,
  wings: 1450,
  stamp: 960,
  spark: 480,
  triad: 1100,
  covenant: 1920
}
export type Spell = keyof typeof duration
export const chapters = ['flock', 'align', 'fan', 'elixir', 'wings'] as const

function bind(c: Pen, t: number) {
  const crack = phase(t, 0.16, 0.83)
  const wrap = out(crack * 1.6)
  wash(c, 191, ruby, 0.42)
  shock(c, crack, 218, 0.41)
  tablet(c, 0, 0, (114 + out(t * 6) * 88) * (1 - out(crack * 4)), -0.36 * (1 - out(t * 6)))
  shatter(c, crack, 212, 70, true)
  if (!wrap) return
  pill(c, 0, 0, 22 * wrap)
  for (let i = 0; i < 9; i++) {
    c.save()
    c.rotate(i * 2.4 + t * 0.88)
    c.scale(1, 0.31 + 0.48 * noise(i))
    const head = i + wrap * tau
    const r = 208 - 94 * wrap + Math.cos(i * 2.4) * 8
    arc(c, r, ruby + 'cd', 5, i, wrap * tau)
    arc(c, r - 1, gold, 1.8, i, wrap * tau)
    arc(c, r + 6, coral, 1, i, wrap * tau)
    tablet(c, r * Math.cos(head), r * Math.sin(head), 68 * wrap, head + 1.57)
    c.restore()
  }
  flare(c, 0, 0, 44 + 115 * Math.sin(Math.PI * wrap))
}

function gather(c: Pen, t: number) {
  const q = clamp(t)
  const r = 75 + 65 * q
  const a = t * 1.9
  wash(c, r * 1.55, ruby, 0.52)
  arc(c, r, ruby, 2)
  arc(c, r + 3, bronze, 2)
  arc(c, r + 3, pearl, 3, -Math.PI / 2, q * tau)
  for (let i = 0; i < 7; i++) {
    const lit = q * 7 >= i
    const angle = a + (i * tau) / 7
    const x = r * Math.cos(angle)
    const y = r * Math.sin(angle)
    const next = angle + (3 * tau) / 7
    line(c, x, y, r * Math.cos(next), r * Math.sin(next), lit ? gold : '#a4695c66', 1.5)
    c.save()
    if (!lit) c.globalAlpha *= 0.23
    tablet(c, x, y, lit ? r * 0.68 : r * 0.47, angle + 1.57)
    c.restore()
    const p = 1 - ((t * 1.6 + i * 0.43) % 1)
    glint(c, x * p, y * p, 9, i % 2 ? coral : pearl)
  }
  pill(c, 0, 0, 19 + 21 * q + 3 * Math.sin(18 * t))
  if (q === 1) {
    stream(c, a * 2, 55, 39, -3.1)
    flare(c, 0, 0, 87 + 34 * Math.cos(t * 9))
  }
}

function volley(c: Pen, t: number) {
  const release = phase(t, 0.22, 1)
  const fly = out(release)
  const recoil = 1 - out(t * 4)
  wash(c, 258, ruby, 0.65 - fly * 0.5)
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7 + t * 0.71 + 0.76 * recoil
    const r = 37 + 96 * recoil + 197 * fly
    c.save()
    c.rotate(a)
    const width = 21 * (1 - release)
    line(c, 0, 0, 0, -r, '#b5073e52', width + 9)
    line(c, 0, 0, 0, -r, coral, width * 0.66)
    line(c, 0, 0, 0, -r, pearl, width * 0.19)
    tablet(c, 0, -r, 110 * (1 - release), 0)
    flare(c, 0, -r, 58 * (1 - release))
    c.restore()
  }
  shock(c, release, 279)
  shock(c, phase(t, 0.35, 1), 256, 0.35)
  shatter(c, release, 295, 115, true)
  flare(c, 0, 0, 225 * (1 - fly) + 35)
}

function threshold(c: Pen, t: number, opening: boolean) {
  const k = opening ? out(t * 1.4) : (1 - t) ** 1.6
  const separation = 26 + 160 * k
  const height = 185 * (1 - k * 0.34)
  wash(c, 154, ruby, 0.35)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 8; i++) {
      c.beginPath()
      c.moveTo(0, -height)
      c.bezierCurveTo(
        1.35 * separation,
        -height * (0.9 - i / 8),
        separation * (0.52 + i / 8),
        height * 0.68,
        0,
        height
      )
      stroke(c, i % 3 ? '#cf2144a6' : bronze, i === 3 ? 7 : 1.6)
    }
    tablet(c, separation * 0.82, 0, height, 0.37 * k)
    glint(c, 0, -height, 16, gold)
    c.restore()
  }
  if (opening) {
    butterfly(c, 0, -110 * k ** 3, 98 * k, t * 15)
    shatter(c, t, 216, 44)
  } else {
    pill(c, 0, 0, 27 * (1 - k))
    shatter(c, 1 - t, 192, 43)
  }
  flare(c, 0, 0, 175 * (1 - k))
}

function pair(c: Pen, t: number, shell: boolean) {
  const release = phase(t, 0.29, 0.82)
  const a = -2.9 + 2.7 * out(t)
  const r = shell ? 97 * Math.sin(Math.PI * release) : 75 * out(t * 4)
  wash(c, 178, blue, 0.21)
  if (shell && release < 0.6) pearlShell(c, out(release * 2))
  for (let i = 0; i < 2; i++) {
    const angle = a + i * Math.PI
    const x = Math.cos(angle) * r
    const y = Math.sin(angle) * r
    if (!shell || r > 0) {
      arc(c, r, i ? azure : coral, 3, angle - 2.8, 2.8)
      pill(c, x, y, shell ? 24 * out(release * 4) : 31, !!i)
      glint(c, x - 12, y - 17, 12, pearl)
    }
  }
  shock(c, shell ? phase(t, 0.61, 1) : t, 188, 0.26, blue)
  flare(c, 0, 0, shell ? 128 * release : 65)
}

function fan(c: Pen, t: number, count: number) {
  const sweep = out(t * 2)
  const lock = out(phase(t, 0.62, 1))
  c.save()
  c.translate(0, 60)
  for (let i = 0; i < count; i++) {
    const a = (i / (count - 1) - 0.5) * sweep * 3.57
    c.save()
    c.rotate(a)
    const d = 124 - 79 * lock
    line(c, 0, 0, 0, -d, ruby, 3)
    line(c, 0, 0, 0, -d, gold)
    tablet(c, 0, -d, (136 - Math.abs(a) * 32) * sweep, 0)
    c.restore()
  }
  arc(c, 124 - 79 * lock, bronze, 1.6, -Math.PI / 2 - 1.86 * sweep, 3.72 * sweep)
  flare(c, 0, 0, 93)
  c.restore()
  shatter(c, phase(t, 0.6, 1), 226, 40)
}

function flock(c: Pen, t: number) {
  for (let i = 0; i < 17; i++) {
    const p = out(phase(t, noise(i) * 0.3, 0.85 + 0.15 * noise(i)))
    const a = i * 2.4 + p * 1.72
    const r = p * (77 + 127 * noise(i))
    butterfly(c, r * Math.cos(a), r * Math.sin(a) - 25 * p, 12 + noise(i) * 29, t * 27 + i, a * 0.42, i % 4 === 1)
  }
  butterfly(c, 0, -30 * t, 101 * out(t * 4), t * 14)
  flare(c, 0, 0, 75)
}

function edict(c: Pen, t: number) {
  const unfold = out(t * 3)
  const r = 0.98 - 0.12 * Math.cos(t * 6)
  wash(c, 231, ruby, 0.45)
  for (let i = 0; i < 21; i++) {
    const a = (i * tau) / 21 + t * 0.5
    const d = 193 * unfold * r
    tablet(c, Math.cos(a) * d, Math.sin(a) * d, 98 * unfold, a + 1.57)
  }
  pair(c, t, false)
  shock(c, phase(t, 0.35, 1), 242, 1)
  stream(c, -tau * t, 92, 44, 4, true)
  stream(c, Math.PI - tau * t, 92, 44, 4)
}

export function paint(c: Pen, spell: Spell, elapsed: number, size: number, angle = -0.82) {
  const t = Math.max(0, elapsed / duration[spell])
  c.save()
  c.scale(size / 200, size / 200)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.globalAlpha *= clamp(t * 16) * (spell === 'gather' ? 1 : 1 - phase(t, 0.77, 1) ** 1.4)
  switch (spell) {
    case 'compass':
      compass(c, t, angle)
      break
    case 'rebirth':
      rebirth(c, t)
      break
    case 'throne':
      throne(c, t)
      break
    case 'gather':
      gather(c, t)
      break
    case 'volley':
      volley(c, t)
      break
    case 'bind':
      bind(c, t)
      break
    case 'open':
      threshold(c, t, true)
      break
    case 'close':
      threshold(c, t, false)
      break
    case 'twins':
      pair(c, t, false)
      break
    case 'elixir':
      pair(c, t, true)
      break
    case 'triad':
      fan(c, t, 3)
      break
    case 'fan':
      fan(c, t, 7)
      break
    case 'flock':
      flock(c, t)
      break
    case 'wings':
      rebirth(c, 0.47 + t * 0.53)
      break
    case 'align':
      compass(c, t * 0.52, -0.75)
      break
    case 'covenant':
      edict(c, t)
      break
    case 'butterfly':
      shock(c, t, 143, 0.58)
      butterfly(c, Math.sin(7 * t) * 33, -t * 104, 85 * out(t * 6), 13 * t, -0.4)
      shatter(c, t, 145, 27)
      break
    case 'surge':
      c.rotate(angle)
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 47 + Math.cos(i + t * tau) * 25
        const y = (t - 0.35) * (124 + i * 29)
        butterfly(c, x, y, 23, t * 22 + i, x / 150 + Math.PI, i === 3)
        line(c, x, y, x - 10, y - 55, i === 3 ? azure : '#c1385088', 1.8)
      }
      break
    case 'slash':
      c.rotate(angle)
      for (let i = -2; i <= 2; i++) {
        const x = -175 + 324 * out(t)
        c.beginPath()
        c.moveTo(-206, i * 21)
        c.quadraticCurveTo(0, -39, x, 0)
        stroke(c, i ? '#d02849a1' : ruby, i ? 2 : 9)
        stroke(c, gold, 1.3)
        crystal(c, x, 0, 1.57 + i * 0.25, 65, 0.45)
      }
      break
    case 'oracle':
      c.rotate(t * 0.42)
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6
        const r = 109 * out(t * 4)
        pill(c, r * Math.cos(a), r * Math.sin(a), 21, i === 0)
      }
      butterfly(c, 0, 0, 74, t * 15)
      break
    case 'stamp':
      c.rotate(-0.16)
      tablet(c, 0, 0, 210 + 112 * (1 - out(t * 5)), 0)
      shock(c, phase(t, 0.17, 1), 176)
      shatter(c, phase(t, 0.2, 1), 187, 27)
      break
    case 'spark':
      pill(c, 0, -72 * t, 38 * (1 - t))
      shatter(c, t, 158, 9)
      break
  }
  c.restore()
}
