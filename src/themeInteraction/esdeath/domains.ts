import type { Cast } from './api'
import {
  aqua, clamp, cracks, crystal, fade, flake, gold, halo, line, navy, out, phase, pulse,
  ring, seed, shock, snow, splinters, star, tau, type Pen
} from './ice'

function dial(c: Pen, r: number, angle: number, thaw: number) {
  c.save()
  c.rotate(angle)
  ring(c, r, '#192460', r * 0.117)
  ring(c, r * 0.94, aqua, r * 0.012)
  ring(c, r * 1.065, '#598cfb', r * 0.02)
  ring(c, r * 1.068, snow, 1)
  ring(c, r * 0.82, '#a3c9ff', 1.3)
  for (let i = 0; i < 60; i++) {
    c.rotate(tau / 60)
    const hour = i % 5 === 0
    line(c, hour ? gold : '#b9eeff', hour ? r * 0.018 : 1, 0, -r * (hour ? 0.945 : 0.99), 0, -r * 1.047)
    if (!hour) continue
    const y = -r * (0.97 + thaw * (0.3 + seed(i)))
    crystal(c, 0, y, r * (i % 15 ? 0.23 : 0.36), r * 0.051, 0, 'dusk')
    star(c, 0, y - r * 0.09, r * 0.043)
    ring(c, r * 1.145, '#6d8fed', r * 0.012, -1.45, 0.285)
    line(c, snow, 1, 0, -r * 0.82, r * 0.22, -r * 0.72, r * 0.41, -r * 0.71)
  }
  c.restore()
}

function hand(c: Pen, angle: number, length: number, color: string) {
  c.save()
  c.rotate(angle)
  line(c, navy, 5.5, 0, length * 0.21, 0, -length)
  line(c, color, 2, 0, length * 0.21, 0, -length)
  crystal(c, 0, -length * 0.64, length * 0.38, length * 0.046)
  c.restore()
}

export function mahapadma(c: Pen, cast: Cast, t: number, r: number, span: number) {
  const grow = out(t / 0.35)
  const thaw = phase(t, 0.63, 0.96)
  // Hands, orbiting fragments and snowfall share the same stopped clock from 36% to 60%.
  const clock = Math.min(t, 0.36) + Math.max(t - 0.6, 0)
  const angle = (cast.origin ?? 0) + 7 * clock
  const field = span * out(t / 0.32)
  c.save()
  c.globalAlpha *= fade(t, 0.11, 0.62)
  const shade = c.createRadialGradient(0, 0, 0, 0, 0, Math.max(1, field))
  shade.addColorStop(0, '#2072eabb')
  shade.addColorStop(0.21, '#171854c2')
  shade.addColorStop(0.67, '#243eaa6b')
  shade.addColorStop(1, '#4defff00')
  c.fillStyle = shade
  c.fillRect(-field, -field, field * 2, field * 2)
  ring(c, field, '#7beaffaa', r * 0.085)
  ring(c, field * 0.99, snow, 2)
  for (let i = 0; i < 84; i++) {
    const x = (seed(i) - 0.5) * r * 6
    const y = ((seed(i + 32) + clock * 0.63) % 1 - 0.5) * r * 4.5
    if (i % 6 === 0) flake(c, x, y, r * 0.07, clock + i, '#defcff')
    else star(c, x, y, r * (0.005 + seed(i + 45) * 0.022))
  }
  c.restore()

  c.save()
  c.globalAlpha *= fade(t, 0.04, 0.64) * (1 - thaw ** 2)
  const radius = Math.max(0.2, r * (0.21 + 0.79 * grow + 0.25 * thaw ** 2))
  halo(c, 0, 0, radius * 1.48, '#091871')
  halo(c, 0, 0, radius * 0.96, '#4189e8')
  dial(c, radius, angle, thaw)
  flake(c, 0, 0, radius * 0.915, -angle * 0.44, '#98f3ff')
  for (let i = 0; i < 6; i++) {
    c.save()
    c.rotate(-angle * 0.44 + (i + 0.5) * tau / 6)
    crystal(c, 0, 0, radius * 0.64, radius * 0.114, 0, 'dusk')
    crystal(c, 0, -radius * 0.42, radius * 0.34, radius * 0.06)
    star(c, 0, -0.76 * radius, radius * 0.06)
    c.restore()
  }
  hand(c, -1.06 + clock * 0.87, radius * 0.6, gold)
  hand(c, -3.2 + clock * 11, radius * 0.88, snow)
  star(c, 0, 0, radius * 0.18, gold)
  for (let i = 0; i < 21; i++) {
    const a = i * tau / 21 + angle * 0.56
    const d = radius * (1.35 + seed(i) * 0.85 + thaw * 1.25)
    crystal(c, Math.cos(a) * d, Math.sin(a) * d, radius * (0.05 + 0.21 * seed(i + 6)), radius * 0.048, a + 4 * clock, 'dusk')
  }
  c.restore()
  c.save()
  c.globalAlpha *= fade(phase(t, 0.6, 0.95), 0.05, 0.5)
  cracks(c, r * 2.9, phase(t, 0.6, 0.79), 13)
  c.scale(1, 0.066)
  halo(c, 0, 0, r * 3.4, snow)
  c.restore()
  shock(c, r * 2.2, phase(t, 0.66, 1), 1)
  splinters(c, r * 2.45, phase(t, 0.645, 1), 120, 'dusk', 0.16)
}

function whirl(c: Pen, r: number, angle: number, tint: string) {
  c.save()
  c.rotate(angle)
  for (let i = 0; i < 5; i++) {
    c.rotate(tau / 5)
    c.beginPath()
    c.moveTo(r * 0.13, 0)
    c.bezierCurveTo(r * 0.48, -r * 0.14, r * 1.21, r * 0.45, r * 0.89, r * 1.23)
    c.quadraticCurveTo(r * 1.01, r * 0.44, r * 0.13, 0)
    c.fillStyle = tint
    c.fill()
    c.strokeStyle = '#f3ffffda'
    c.lineWidth = 1
    c.stroke()
  }
  c.restore()
}

export function volley(c: Pen, cast: Cast, t: number, r: number) {
  const turn = (cast.origin ?? 0) - out(t / 0.6) * 4.8 - t * 0.85
  c.save()
  const alpha = c.globalAlpha
  c.globalAlpha *= fade(t / 0.8)
  halo(c, 0, 0, r * 2.76, '#014578')
  halo(c, 0, 0, r * 1.84, '#056a7b')
  halo(c, 0, 0, r * 0.85, aqua)
  whirl(c, r * (1.2 - 0.92 * phase(t, 0.48, 0.7)), turn * 1.65, '#008fa588')
  whirl(c, r * 0.64, turn * 2.1, '#b9ffefcf')
  const pull = phase(t, 0.47, 0.68)
  for (let i = 0; i < 58; i++) {
    const a = turn * 1.9 + i * 0.83
    const d = r * (0.53 + seed(i) * 1.6) * (1 - pull)
    ring(c, d, i % 3 ? '#b6fffeb5' : '#06afd7cd', i % 4 ? 0.9 : 2, a, 0.08 + seed(i + 14) * 0.39)
    if (i % 3 === 0) star(c, d * Math.cos(a), d * Math.sin(a), 2 + seed(i + 31) * 5)
  }
  halo(c, 0, 0, r * 0.52, '#002e54')
  flake(c, 0, 0, r * (0.27 + 0.5 * pull), -turn, '#62fffb')
  star(c, 0, 0, r * 0.085, gold)
  for (let i = 0; i < 18; i++) {
    const form = out((t - 0.18 * i / 18) / 0.29)
    const fire = clamp((t - 0.48 - i % 3 * 0.048) / 0.16)
    if (form <= 0 || fire === 1) continue
    const a = turn - i * tau / 18
    const len = r * form * (i % 2 ? 0.59 : 0.79)
    const d = r * (1.03 + (1 - form) * 0.56) * (1 - fire ** 2)
    c.save()
    c.rotate(a)
    c.translate(d, 0)
    halo(c, len * 0.6, 0, len * 0.43, '#04477e')
    c.rotate((1 - form) * 1.12)
    line(c, '#047c95ab', 2, len * 0.4, 0, len * 1.08 + r * fire, 0)
    line(c, '#8dffff', 1.6, len * 0.5, 0, len + r * fire, 0)
    crystal(c, len, 0, len, len * 0.112, -Math.PI / 2, 'sea')
    crystal(c, len * 0.64, 0, len * 0.67, len * 0.055, -Math.PI / 2)
    line(c, snow, 1.2, len, 0, 0, 0)
    star(c, 0, 0, form * r * 0.065)
    c.restore()
  }
  c.globalAlpha = alpha * pulse(phase(t, 0.55, 0.93))
  halo(c, 0, 0, r * 1.1, snow)
  c.restore()
  const impact = phase(t, 0.625, 1)
  shock(c, r * 2.35, impact)
  shock(c, r * 1.8, phase(t, 0.69, 1), 0.66)
  c.save()
  c.globalAlpha *= fade(impact, 0.045, 0.59)
  for (let i = -5; i <= 5; i++) {
    const length = r * (1.64 - Math.abs(i) * 0.2) * out(impact * 2.7 - Math.abs(i) * 0.09)
    crystal(c, 0, 0, length, length * 0.112, i * 0.25, i % 2 ? 'sea' : 'ice')
  }
  c.restore()
  splinters(c, r * 2.1, impact, 106, 'sea')
}
