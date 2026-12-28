import type { Pen } from './api'
import { blue, clamp, ease, gold, halo, ice, line, mark, noise, plume, prism, red, ring, star, tau } from './crystal'

export function dial(c: Pen, n: number, radius: number, turn: number, colour: string) {
  c.save()
  c.rotate(turn)
  ring(c, radius, colour, 1.8)
  ring(c, radius - 4, '#ffffff', 1.2)
  ring(c, radius - 11, colour + 'b5', 1)
  for (let i = 0; i < n; i++) {
    c.rotate(tau / n)
    c.beginPath()
    c.moveTo(-9, -radius + 6)
    c.lineTo(0, -radius - 10)
    c.lineTo(9, -radius + 6)
    c.lineTo(0, -radius + 20)
    c.closePath()
    line(c, colour, 1.4)
    star(c, 0, -radius + 3, 10, colour)
    c.beginPath()
    for (let j = 1; j < 8; j++) {
      const angle = j * tau / (n * 8)
      const d = radius - (j === 4 ? 10 : 6)
      c.moveTo(radius * Math.sin(angle), -radius * Math.cos(angle))
      c.lineTo(d * Math.sin(angle), -d * Math.cos(angle))
    }
    line(c, colour, 1.2)
  }
  c.restore()
}

function currents(c: Pen, t: number, inward: boolean) {
  const p = inward ? ease(t * 1.28) : ease((t - .19) * 1.9)
  const arms = inward ? 7 : 6
  const r = inward ? 226 - p * 155 : 48 + p * 180
  const twist = inward ? -2.9 * p : p * 1.75
  c.save()
  c.rotate(twist)
  c.globalAlpha *= ease(t * 8) * (inward ? 1 : 1 - p * .66)
  for (let i = 0; i < arms; i++) {
    c.rotate(tau / arms)
    const colour = inward ? (i % 2 ? '#bf4366' : '#7751bf') : '#007db0'
    const g = c.createLinearGradient(-166, 0, 0, -r)
    g.addColorStop(0, colour + '00')
    g.addColorStop(.5, colour + '5a')
    g.addColorStop(.88, colour)
    g.addColorStop(1, '#ffedc8')
    const tip = inward ? 60 : 28
    for (let j = 0; j < 7; j++) {
      const bend = j * 9 + 72
      c.beginPath()
      c.moveTo(-182, 99 - 15 * j)
      c.bezierCurveTo(-226, -bend, -bend, -r - 64, 0, -r)
      line(c, g, j === 3 ? 6 : 1.25)
      if (j === 3) line(c, '#ffffffbe', 1.6)
    }
    halo(c, 0, -r, 35, inward ? '#ffaf95' : ice)
    star(c, 0, -r, 21)
    for (let j = 0; j < 13; j++) {
      const f = (noise(i * 17 + j) + t * 1.3) % 1
      const a = (1 - f) * 1.9
      const d = r + (1 - f) * (tip + 23 * noise(j))
      const x = -Math.sin(a) * d
      const y = -Math.cos(a) * d
      star(c, x, y, Math.sin(Math.PI * f) * (2 + 7 * noise(j)), j % 2 ? gold : colour)
    }
  }
  c.restore()
}

function lightBurst(c: Pen, t: number, tone: string) {
  if (t <= 0 || t >= 1) return
  const g = c.createLinearGradient(0, -12, 0, -248)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(.45, tone + 'e8')
  g.addColorStop(1, tone + '00')
  c.save()
  c.globalAlpha *= Math.sin(t * Math.PI) ** .6
  c.fillStyle = g
  c.rotate(t * .46)
  for (let i = 0; i < 64; i++) {
    c.rotate(2.4)
    const len = 118 + noise(i + 16) * 130
    const width = 1 + 13 * noise(i) ** 5
    c.beginPath()
    c.moveTo(0, -22)
    c.lineTo(-width * .6, -len * .7)
    c.lineTo(0, -len)
    c.lineTo(width * .6, -len * .7)
    c.fill()
  }
  c.restore()
}

function fissures(c: Pen, t: number) {
  const reach = 214 * ease(t * 2.5)
  c.save()
  c.beginPath()
  for (let i = 0; i < 11; i++) {
    c.rotate(tau / 11)
    c.moveTo(0, 0)
    let last = 0
    for (let j = 1; j < 14; j++) {
      const x = (noise(i * 33 + j) - .5) * j * 3 + last * .62
      const y = -j * (11 + 6 * noise(i))
      if (-y > reach) break
      c.lineTo(x, y)
      if (j % 3 === 0) {
        const sign = x < last ? 1 : -1
        c.lineTo(x + sign * 25, y - 16)
        c.lineTo(x + sign * 21, y - 23)
        c.lineTo(x + sign * 34, y - 41)
        c.moveTo(x, y)
      }
      last = x
    }
  }
  line(c, '#42deff3a', 8)
  line(c, '#006697cc', 2.2)
  line(c, '#ffffff', 1.1)
  c.restore()
}

export function fracture(c: Pen, t: number) {
  const burst = ease((t - .28) * 2.25)
  const freeze = ease(t * 5)
  halo(c, 0, 0, 245 * freeze, '#0883b3', .82)
  currents(c, t, false)
  lightBurst(c, (t - .19) * 2.25, '#33d7f8')
  c.save()
  c.rotate(1.6 * ease(t * 1.35))
  c.globalAlpha *= 1 - .84 * burst
  fissures(c, t)
  dial(c, 6, 126 * freeze, .9 * t, blue)
  c.restore()
  for (let i = 0; i < 36; i++) {
    const a = tau * i / 36 + 1.55 * ease(t * 1.25)
    const base = (i % 3 === 0 ? 18 : 42) + (82 + noise(i) * 94) * burst
    const size = (i % 3 === 0 ? 145 + noise(i) * 34 : 44 + noise(i) * 73) * freeze * (1 - .57 * burst)
    prism(c, Math.sin(a) * base, -Math.cos(a) * base, a + .38 - .36 * burst, size, .8 + noise(i * 2) * .5)
  }
  halo(c, 0, 0, 112 * (1 - burst), '#46f4ff')
  star(c, 0, 0, 80 * (1 - burst))
  if (t < .28) return
  c.save()
  c.globalAlpha *= 1 - burst * .9
  ring(c, 230 * burst, ice, 12)
  ring(c, 230 * burst, '#ffffff', 4)
  ring(c, 205 * burst, blue, 2)
  c.restore()
  for (let i = 0; i < 75; i++) {
    const a = i * 2.4 + .34 * t
    const d = (40 + noise(i) * 206) * burst
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d + t * t * 38
    if (i % 3) prism(c, x, y, a + t * i, noise(110 + i) * 26 + 6, 1.4)
    else star(c, x, y, 2 + 11 * noise(i), i % 2 ? gold : '#fff')
  }
  c.save()
  c.scale(1.6, .32)
  halo(c, 0, 0, 146 * burst, '#75efff')
  c.restore()
  mark(c, 41 * burst)
}

export function enclosure(c: Pen, t: number) {
  const close = ease((t - .18) * 1.75)
  const r = 183 - 68 * close
  const spin = -2.7 * ease(t * 1.28)
  halo(c, 0, 0, r + 123, '#8674cc', .7)
  currents(c, t, true)
  lightBurst(c, (t - .35) * 2.2, '#ffcf98')
  dial(c, 14, 178 + 22 * Math.sin(t * Math.PI), -.85 * t, '#b18352')
  c.save()
  c.rotate(-t * 1.7)
  for (let i = 0; i < 14; i++) {
    c.rotate(tau / 14)
    c.beginPath()
    c.moveTo(0, -75)
    c.bezierCurveTo(-12, -127, -39, -168, 0, -195)
    c.bezierCurveTo(39, -168, 12, -127, 0, -75)
    line(c, '#9f46758d', 1.2)
    star(c, 0, -181, 9, i % 2 ? red : gold)
  }
  c.restore()
  dial(c, 7, r + 26, spin, '#745099')
  c.save()
  c.rotate(spin)
  c.beginPath()
  for (let i = 0; i <= 7; i++) {
    const a = i * 3 * tau / 7
    c.lineTo(r * Math.sin(a), -r * Math.cos(a))
  }
  line(c, '#b25e79', 2)
  line(c, '#fff8df', .8)
  for (let i = 0; i < 7; i++) {
    c.rotate(tau / 7)
    const lock = ease((t - i * .055) * 3.6)
    c.save()
    c.translate(0, -r - (1 - lock) * 54)
    c.rotate(-1.7 * (1 - lock))
    c.globalAlpha *= lock
    prism(c, 0, 58, 0, 117, 2, i % 2 === 0)
    halo(c, 0, 0, 26, '#a24587')
    star(c, 0, 0, 15)
    c.restore()
  }
  c.restore()
  const heart = ease((t - .4) * 4)
  if (heart > 0) {
    halo(c, 0, 0, 85 * heart, '#fff6dc')
    ring(c, 44 * heart, gold, 2)
    mark(c, 32 * heart)
  }
  for (let i = 0; i < 28; i++) {
    const phase = (noise(i) + t * 1.7) % 1
    const a = i * 2.4 - 2.3 * phase
    const d = r * 1.3 * (1 - phase) + 40
    star(c, Math.cos(a) * d, Math.sin(a) * d, Math.sin(Math.PI * phase) * 9, i % 3 ? '#ffffff' : red)
  }
}

const mirror = new Path2D('M-34 55L-34 -44L0 -71L34 -44L34 55L0 72Z')

export function prison(c: Pen, t: number) {
  const rise = ease(t * 3.8)
  const orbit = ease(t) * 1.5
  const implosion = ease((t - .68) * 3.1)
  c.save()
  c.scale(1 - .64 * implosion, 1)
  const mirrors = Array.from({ length: 8 }, (_, i) => {
    const a = i * tau / 8 + orbit
    return { x: Math.cos(a), depth: Math.sin(a) }
  }).sort((a, b) => a.depth - b.depth)
  halo(c, 0, 0, 185, '#529edb', .54)
  for (const h of [0, 1]) {
    c.save()
    c.translate(0, 66 - h * 138 * rise)
    c.scale(1, .39)
    dial(c, 8, 176, h ? orbit : -orbit, gold)
    c.restore()
  }
  for (const { x, depth } of mirrors) {
    c.save()
    c.translate(x * 151, depth * 65 + 62 * (1 - rise))
    c.transform(.42 + .74 * Math.abs(depth), x * .22, 0, rise, 0, 0)
    const g = c.createLinearGradient(-36, -43, 34, 52)
    g.addColorStop(0, '#014775ba')
    g.addColorStop(.4, '#7ce8fa60')
    g.addColorStop(.44, '#fffffff5')
    g.addColorStop(.51, '#90e8f99f')
    g.addColorStop(.78, '#5085c7ac')
    g.addColorStop(1, '#faf3fecc')
    c.fillStyle = g
    c.fill(mirror)
    c.strokeStyle = '#ae7136'
    c.lineWidth = 2
    c.stroke(mirror)
    c.scale(.86, .92)
    c.strokeStyle = '#fffbea'
    c.stroke(mirror)
    mark(c, 21, '#fffcdd')
    star(c, 0, -75, 19)
    c.restore()
  }
  c.restore()
  c.save()
  c.scale(.18 + .25 * implosion, 1)
  halo(c, 0, 0, 260 * rise, '#fff4b5', .87)
  c.restore()
}

export function wings(c: Pen, t: number) {
  const lift = ease(t * 3.3)
  const glide = Math.sin(Math.PI * clamp((t - .2) / .8))
  halo(c, 0, 0, 222, '#309ecc', .65)
  lightBurst(c, t * 1.34, '#62cde9')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.rotate(-.62 * (1 - lift) + glide * .22)
    for (let i = 0; i < 9; i++) {
      const y = (i * 12 - 35) * lift
      c.beginPath()
      c.moveTo(0, 19)
      c.bezierCurveTo(46, 120 + y, 128, 45 - y, 238 * lift, -125 + y)
      line(c, i % 2 ? '#d6964fce' : '#1978a278', i % 2 ? 1.5 : 2.3)
      plume(c, 16 + 8 * i, 19, 2.92 - i * .128, (108 + Math.sin(i * .9) * 37) * lift, i === 1 || i === 6)
    }
    for (let i = 0; i < 18; i++) {
      const f = i / 17
      const x = 19 + 94 * f * lift
      const y = -66 * Math.sin(f * 2.2) * lift
      const a = 2.98 - 2.03 * f
      const l = (66 + 112 * f ** 3) * ease((t - .12 * f) * 5)
      plume(c, x, y, a, l, i < 3)
      prism(c, x, y, a + .15, l * .63, .8)
    }
    for (let i = 0; i < 9; i++) {
      plume(c, 8 + 8 * i, 24 - 6 * i, 1.83 - .12 * i, lift * (65 + i * 4), i === 7)
    }
    for (let i = 0; i < 26; i++) {
      const d = noise(i) * 200 * lift
      star(c, d, -d * .64 + (noise(i + 26) - .5) * 175 * t, 3 + noise(i + 88) * 8, i % 2 ? gold : '#fff')
    }
    c.restore()
  }
  c.save()
  c.scale(1, .58)
  dial(c, 12, 118 * lift, t, gold)
  c.restore()
  prism(c, 0, 103 * lift, 0, 170 * lift, 1.45)
  halo(c, 0, 0, 61, '#fff2ce')
  mark(c, 42 * lift)
}
