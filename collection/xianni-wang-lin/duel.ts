import type { Pen } from './api'
import { bolt, clamp, crystal, ease, ember, fragments, gold, halo, ink, light, line, noise, orbit, pulse, red, star, tau, tint, violet } from './brush'
import { banner, ward } from './relics'

function cyclone(c: Pen, angle: number, r: number, color: string) {
  c.save()
  c.rotate(angle)
  for (let i = 0; i < 48; i++) {
    c.rotate(2.4)
    const d = r * (.31 + noise(i) * .68)
    const start = noise(i + 15) * tau
    const span = (.25 + noise(i + 75)) * 1.3
    orbit(c, d, tint(ink, .14), 7 + 12 * noise(i), .98, start, span)
    orbit(c, d, i % 3 ? color : light, .5 + noise(i) * 1.6, .98, start + .18, span * .64)
    star(c, d * Math.cos(start), d * .98 * Math.sin(start), 1 + noise(i) * 4)
  }
  c.restore()
}

export function strike(c: Pen, t: number, power: number) {
  if (t < 0 || t >= 1) return
  const h = -215 * (1 - ease(t * 4))
  const brightness = pulse(t) ** .55
  const size = 1.2 + power * 2.8
  const seed = Math.floor(t * 6)
  halo(c, 0, -30, 213, ink, .42 * brightness)
  halo(c, 0, -95, 58 + power * 36, violet, brightness, 2.2)
  for (let i = -2; i <= 2; i++) {
    const a = i * 48 + Math.sin(i + seed) * 27
    const strength = size * brightness / (1 + Math.abs(i))
    halo(c, a, -198, 34, i % 2 ? gold : violet, brightness * .66)
    bolt(c, a, -210, 0, h, seed + 81 * i, i % 2 ? gold : violet, strength)
  }
  if (t < .17) return
  const impact = (t - .17) / .83
  c.save()
  c.scale(1, .29)
  const wave = 198 * ease(impact)
  orbit(c, wave, tint(violet, 1 - impact), 6 * (1 - impact))
  orbit(c, wave * .96, light, 2.5)
  ward(c, 18 + wave * .66, -t * 1.4, gold)
  c.restore()
  halo(c, 0, 0, 185, gold, brightness, .17)
  halo(c, 0, 0, 72, '#fff9dc', brightness)
  star(c, 0, 0, 47 * brightness)
  fragments(c, impact, 76, 210, gold)
}

export function bannerStorm(c: Pen, t: number) {
  const rise = ease(t * 4.8)
  const impact = clamp((t - .36) / .64)
  const turn = 2.2 * ease(t * 1.8) + t * 1.5
  halo(c, 0, 0, 244 * rise, '#191328', .96)
  halo(c, 0, -93, 201 * rise, '#36204b', .77, .56)
  c.save()
  c.translate(0, 47)
  c.scale(1, .49)
  ward(c, 193 * rise, turn, '#b97528')
  ward(c, 133 * rise, -turn, light, 6)
  c.restore()
  for (let pass = 0; pass < 2; pass++) {
    if (pass === 1) {
      c.save()
      c.translate(0, -120)
      c.scale(1, .32)
      cyclone(c, turn, 165 * rise, gold)
      c.restore()
      strike(c, impact, 1)
    }
    for (let i = 0; i < 9; i++) {
      const a = turn + tau * i / 9
      const depth = Math.sin(a)
      if ((depth > 0) !== (pass === 1)) continue
      const spread = rise * (145 + ease(impact * 1.6) * 29)
      const x = Math.cos(a) * spread
      const y = 43 + depth * spread * .53
      const s = ease((t - i * .012) * 6) * (.53 + depth * .15)
      if (s <= 0) continue
      banner(c, x, y, s, i + 12 * t, .35 * Math.cos(a) + .28 * impact)
      star(c, x, y, 9 * rise, gold)
    }
  }
  if (impact > 0) {
    c.save()
    c.globalAlpha *= pulse(impact)
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6)
      bolt(c, 0, 0, 144 + 53 * noise(i), 0, i * 43 + Math.floor(t * 7), i % 2 ? gold : violet, 1.7)
    }
    c.restore()
    const flash = pulse(impact) ** .6
    halo(c, 0, 0, 167, '#ff711b', .9 * flash, .34)
    halo(c, 0, 0, 212, light, flash, .065)
    halo(c, 0, 0, 64, '#fffafa', flash)
    star(c, 0, 0, 56 * flash, '#ffffff')
    fragments(c, impact, 108, 243, gold)
  }
}

export function rift(c: Pen, t: number) {
  const open = ease(t * 4)
  const close = ease((t - .5) * 3.8)
  const cut = clamp((t - .45) * 1.82)
  const radius = open * (184 - 118 * close)
  const spin = -t * 5.2
  c.save()
  c.rotate(-.16)
  halo(c, 0, 0, 241 * open, '#270b20', .93, .85 - close * .5)
  c.save()
  c.scale(1, .89 - close * .52)
  cyclone(c, spin, radius + 27, ember)
  for (let i = 0; i < 7; i++) {
    c.rotate(tau / 7)
    const r = 15 + radius * (.85 + .18 * Math.sin(t * 8 + i))
    const x = r * Math.cos(-t * 4)
    const y = r * Math.sin(-t * 4)
    bolt(c, x, y, x * .26 - y * .46, x * .46 + y * .26, i + Math.floor(t * 9), red, 1.8)
  }
  c.restore()

  // The vertical facets converge into a horizontal cut only after the vortex has contracted.
  const height = open * (1 - close * .94)
  c.save()
  c.scale(open, height)
  for (let i = 0; i < 2; i++) {
    c.scale(1, -1)
    c.beginPath()
    c.moveTo(-196, 0)
    c.bezierCurveTo(-92, -20, -61, -130, 78, -52)
    c.quadraticCurveTo(154, -5, 197, 0)
    c.bezierCurveTo(64, -4, 48, -76, -196, 0)
    const heat = c.createLinearGradient(-182, 0, 192, 0)
    heat.addColorStop(0, '#4c081d')
    heat.addColorStop(.29, '#ba072b')
    heat.addColorStop(.5, i ? '#ff9471' : '#ff5739')
    heat.addColorStop(.74, '#c20832')
    heat.addColorStop(1, '#490022')
    c.fillStyle = heat
    c.fill()
    c.strokeStyle = light
    c.lineWidth = 2
    c.stroke()
  }
  halo(c, 0, 0, 112, red, .97)
  orbit(c, 54, '#ff8f53', 3)
  crystal(c, 0, 0, 46, '#df243a')
  c.restore()
  if (cut > 0) {
    const w = 248 * ease(cut * 4)
    halo(c, 0, 0, w, red, .93, .25)
    halo(c, 0, 0, w, light, 1, .063)
    for (let i = -1; i <= 1; i += 2) {
      bolt(c, 0, 0, w * i, 0, i * 8 + Math.floor(t * 10), red, 4 * pulse(cut))
      line(c, light, 2.5, 0, 0, w * i, 0)
    }
    halo(c, 0, 0, 195, '#ffcd76', .76, .09)
    halo(c, 0, 0, 59, '#fff4dd', .84)
    star(c, 0, 0, 52 * pulse(cut), '#fffdf4')
    fragments(c, cut, 82, 222, red)
  }
  c.restore()
}
