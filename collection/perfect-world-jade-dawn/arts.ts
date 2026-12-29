import type { Pen } from './api'
import { clamp, comet, gold, insignia, jade, leaf, light, mint, noise, orbit, out, pine, rays, sparkle, sparks, sprig, stroke, tau, thread, wash } from './brush'
import { chains, cosmos, renewal } from './realms'

export const duration = {
  bud: 810, pool: 1160, shelter: 1510, seed: 1250, volley: 1630, chains: 2170,
  worlds: 3000, renewal: 3150, blade: 680, breeze: 840, dew: 1410, grove: 1140,
  return: 1020, sunrise: 1780, farewell: 1210, covenant: 1320, blessing: 1340,
  sweep: 1410, rain: 1790, heaven: 1950, village: 1740, vow: 1940,
  line: 700, seal: 930, canopy: 1840
}
export type Art = keyof typeof duration
export const chapters: Art[] = ['village', 'rain', 'heaven', 'sweep', 'vow']

function pool(c: Pen, t: number, direction: number) {
  for (let i = 0; i < 5; i++) {
    const u = clamp(t * 1.5 - .12 * i)
    const r = 6 + out(u) * 204
    orbit(c, 0, 20, r, .27, i % 2 ? gold : jade, 3 - 2 * u, -.14)
    const a = i * 2.4 + 5 * direction * u
    leaf(c, r * Math.cos(a), 20 + r * .27 * Math.sin(a) - .14 * r * Math.cos(a), a + Math.PI / 2, 60 * u, i % 2 === 0)
  }
  sparkle(c, 0, 20, 55 * Math.sin(t * Math.PI))
}

function ward(c: Pen, t: number, village: boolean) {
  const u = out(t * 3)
  c.save()
  c.translate(0, 62)
  c.scale(u, u)
  rays(c, t, 217, t * .21, true)
  const dome = c.createRadialGradient(0, 0, 0, 0, 0, 173)
  dome.addColorStop(0, '#fffdd6c7')
  dome.addColorStop(.52, '#ffdf7191')
  dome.addColorStop(.92, '#00bba589')
  dome.addColorStop(1, '#004937c4')
  c.fillStyle = dome
  c.beginPath()
  c.arc(0, 0, 173, Math.PI, tau)
  c.ellipse(0, 0, 173, 41, 0, 0, Math.PI)
  c.fill()
  thread(c, jade, 5)
  for (let i = -3; i <= 3; i++) {
    const x = i * 33
    const y = -35 + Math.abs(i) * 12
    const h = i ? 32 : 51
    c.fillStyle = pine
    c.fillRect(x - 15, y, 30, h)
    c.beginPath()
    c.moveTo(x - 24, y + 1)
    c.quadraticCurveTo(x - 13, y + 2, x, y - 17)
    c.quadraticCurveTo(x + 13, y + 2, x + 24, y + 1)
    c.fill()
    stroke(c, light, 2)
    c.fillStyle = '#ffdb6c'
    c.fillRect(x - 5, y + 4, 10, 11)
  }
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    c.ellipse(0, 0, 45 + i * 28, 173, 0, Math.PI, tau)
    stroke(c, '#faffbecc', 1.45)
    orbit(c, 0, 0, 131 + i * 17, .224, i % 2 ? gold : jade, 2)
  }
  for (const sign of [1, -1]) {
    sprig(c, 0, -173, 180 * sign, 147, -sign * 138, out((t - .08) * 2.8), 15, t)
    if (village) sprig(c, 0, -169, 220 * sign, 201, -sign * 192, out(t * 2.1), 18, t, true)
  }
  insignia(c, 0, -170, .65)
  sparkle(c, 0, -4, 34)
  c.restore()
  sparks(c, t, 222, village ? 70 : 27)
}

function gather(c: Pen, t: number, spin: number) {
  const r = 186 - 100 * t
  wash(c, 0, 0, 174 + t * 85, '#00563eec')
  wash(c, 0, 0, 81 + t * 47, '#e1ff87')
  rays(c, spin, 230, spin * -.42)
  orbit(c, 0, 0, 201, 1, '#13584988', 5)
  c.beginPath()
  c.arc(0, 0, 201, -tau / 4, (t - .25) * tau)
  thread(c, gold, 6)
  for (let i = 0; i < 9; i++) {
    c.save()
    c.rotate(i * tau / 9 + spin * 2)
    c.beginPath()
    c.moveTo(0, -26)
    c.bezierCurveTo(9, -r, r, -r, r, 6)
    thread(c, i % 2 ? jade : gold)
    leaf(c, r, 6, 1.54, 34 + 30 * t, i % 2 === 0)
    c.restore()
  }
  insignia(c, 0, 0, .5 + .52 * t, false)
  sparks(c, 1 - spin % 1, 248, 55, -1.72)
}

function lances(c: Pen, t: number, n: number, fan: boolean) {
  const u = out(t * 2.8)
  wash(c, 0, 0, 260 * (1 - .55 * t), '#008463ea')
  if (n > 1) rays(c, t, 294 * u, t * .62)
  for (let i = 0; i < n; i++) {
    const f = out((t - (i % 3) * .06) * 2.37)
    c.save()
    c.rotate(fan ? (i - (n - 1) / 2) * .225 - .21 : tau * i / n + f * .34)
    const r = (186 + 96 * noise(i)) * f
    const x = t * t * r * .88
    const y = (noise(i + 5) - .5) * 126 * f
    c.beginPath()
    c.moveTo(x, y * t)
    c.bezierCurveTo(x + 20, y - 83 * f, r * .58, y + 34 * f, r, y)
    thread(c, i % 3 ? jade : gold, 8 - 4 * f)
    leaf(c, r - 36, y, -.11, 94 * f, i % 3 === 0)
    comet(c, r + 49 * f, y - 8, f)
    c.restore()
  }
  orbit(c, 0, 0, u * 174, .37, '#ddb964', 3, -.56)
  sparkle(c, 0, 0, 117 * (1 - t) ** 3)
  sparks(c, t, u * 265, 76)
}

function veil(c: Pen, t: number, closing: boolean, arch: boolean) {
  const u = closing ? 1 - out(t * 1.04) : out(t * 2.1)
  const breadth = u * 225
  wash(c, 0, 0, 225 * u, '#ffcf58a6')
  for (const sign of [-1, 1]) {
    for (let i = 0; i < (arch ? 6 : 3); i++) {
      const x = (1 - i * .14) * sign * breadth
      sprig(c, 0, -175, x, 302 - i * 31, -sign * (109 - i * 17) * u, closing ? 1 : out(t * 3.4), 14, t, i === 1)
      if (arch) {
        sprig(c, 0, 150, x, -99, sign * 74, out(u * 1.3), 9, t, i % 3 === 0)
      }
    }
  }
  orbit(c, 0, 145, breadth, .17, jade, 2)
  insignia(c, 0, arch ? -146 * u : 0, .45 + u * .42)
  sparkle(c, 0, 0, 25 + 67 * (1 - u))
  sparks(c, closing ? 1 - t : t, 262 * u, 55)
}

function covenant(c: Pen, t: number, vow: boolean) {
  const u = out(t * 3)
  wash(c, 0, 0, 213 * u, '#f9bc46e0')
  rays(c, t, 194 * u, -.9 * t, true)
  for (let i = 0; i < 3; i++) orbit(c, 0, 0, (119 + 13 * i) * u, .52, i === 1 ? gold : jade, 2, t * 3 + i)
  c.save()
  c.rotate(-1.21 + t * .61)
  leaf(c, -118 * u, 0, 0, 236 * u, false, 1.74)
  for (let i = 0; i < 12; i++) {
    const x = (i - 6) * 16 * u
    sparkle(c, x, -7 - i % 2 * 6, 12 * Math.max(0, Math.sin(t * 5 - i * .16)))
  }
  c.restore()
  if (vow) {
    for (let i = 0; i < 9; i++) {
      const a = i * tau / 9 - t * 1.8
      leaf(c, 164 * u * Math.cos(a), 164 * u * Math.sin(a), a - 1.65, 74 * u, true)
    }
  }
  sparks(c, t, 228, 43)
}

export function paint(c: Pen, art: Art, t: number, radius: number, angle = 0, seconds = t) {
  c.save()
  c.scale(radius / 242, radius / 242)
  c.globalAlpha *= clamp(t * 22) * (art === 'seed' ? 1 : clamp((1 - t) * 4.2))
  switch (art) {
    case 'worlds':
    case 'heaven':
      cosmos(c, t, angle, art === 'heaven')
      break
    case 'renewal':
    case 'rain':
      renewal(c, t, art === 'rain')
      break
    case 'chains':
      chains(c, t)
      break
    case 'shelter':
    case 'village':
      ward(c, t, art === 'village')
      break
    case 'seed':
      gather(c, t, seconds)
      break
    case 'volley':
    case 'sweep':
      lances(c, t, art === 'sweep' ? 7 : 15, art === 'sweep')
      break
    case 'sunrise':
    case 'grove':
    case 'return':
    case 'farewell':
      veil(c, t, art === 'return' || art === 'farewell', art === 'sunrise' || art === 'farewell')
      break
    case 'canopy':
      veil(c, t, false, true)
      ward(c, t, false)
      break
    case 'blade':
      c.rotate(angle)
      c.translate(-145, 0)
      lances(c, t, 1, true)
      break
    case 'breeze':
      for (let i = 0; i < 15; i++) {
        const f = (t + i * .043) % 1
        const x = Math.sin(i * 5 + f * 4) * 132
        const y = (f - .5) * 310 * angle
        leaf(c, x, y, f * 5 + i, Math.sin(f * Math.PI) * 61, i % 3 === 0)
        sparkle(c, x, y, 9)
      }
      break
    case 'covenant':
    case 'vow':
      covenant(c, t, art === 'vow')
      break
    case 'dew':
    case 'pool':
      pool(c, t, art === 'pool' ? 1 : -1)
      if (art === 'dew') insignia(c, 0, -43 + Math.cos(t * tau) * 17, .96, false)
      break
    case 'seal':
    case 'blessing':
      wash(c, 0, 0, 201, '#0fab8980')
      insignia(c, 0, 0, out(t * 2.6) * 1.82)
      if (art === 'blessing') pool(c, t, 1)
      sparks(c, t, 202, 30)
      break
    case 'line':
    case 'bud':
      wash(c, 0, 0, 153, mint + 'ae')
      for (let i = -2; i <= 2; i++) {
        sprig(c, 0, 0, i * 74 + 31, -175 + i * i * 32, 36, out(t * 2.4), 6, t, i === 1)
      }
      if (art === 'bud') pool(c, t, 1)
      sparkle(c, 0, 0, 67 * (1 - t))
      sparks(c, t, 203, 41)
  }
  c.restore()
}
