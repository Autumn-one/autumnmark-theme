import {
  aqua, blue, clamp, cracks, crystal, fade, flake, halo, line, navy, out, phase, pulse, ring,
  seed, shock, snow, splinters, star, tau, type Hue, type Pen
} from './ice'

function boulder(c: Pen, radius: number, turn: number) {
  c.save()
  c.rotate(turn)
  halo(c, 0, 0, radius * 1.8, aqua)
  const colors = ['#a0f9ff', '#5ebffe', '#8beaff', '#2566cb', '#144f9d', '#1a87ed']
  for (let j = 2; j > 0; j--) {
    const n = j === 2 ? 15 : 8
    const r = j === 2 ? radius : radius * 0.6
    const point = (i: number) => {
      const a = tau * i / n
      const d = r * (0.86 + seed(i % n) * 0.2)
      return [d * Math.cos(a), d * Math.sin(a)] as const
    }
    for (let i = 0; i < n; i++) {
      c.beginPath()
      c.moveTo(...point(i))
      c.lineTo(...point(i + 1))
      c.lineTo(-r * 0.17, -r * 0.26)
      c.closePath()
      c.fillStyle = colors[Math.floor(seed(i + j * n) * colors.length)]
      c.fill()
      c.strokeStyle = '#ceffffc7'
      c.lineWidth = 0.85
      c.stroke()
    }
  }
  halo(c, -0.2 * radius, -0.31 * radius, radius * 0.75, snow)
  flake(c, 0, 0, radius * 0.72, 0, '#e6ffff')
  star(c, -0.38 * radius, -0.58 * radius, 0.23 * radius)
  c.restore()
}

export function gather(c: Pen, t: number, r: number) {
  const power = clamp(t)
  const core = r * (0.09 + power * 0.36)
  c.save()
  c.translate(0, -core * 0.72)
  for (let i = 0; i < 38; i++) {
    const p = (seed(i) + t * 1.7) % 1
    const a = t * 2 + i * 1.45 + p * p * 2.4
    const d = (1 - p) * r * 1.1 + core * 0.68
    crystal(c, Math.cos(a) * d, Math.sin(a) * d, r * 0.11 * pulse(p), r * 0.028, a + 1.2)
  }
  boulder(c, core, t * 1.4)
  ring(c, core + 12, '#24519b8c', 2)
  ring(c, core + 12, blue, 4, -Math.PI / 2, tau * power)
  star(c, Math.sin(power * tau) * (core + 12), -Math.cos(power * tau) * (core + 12), 9)
  if (power >= 1) {
    ring(c, core + 17, aqua, 2)
    shock(c, r, (t - 1) % 1, 0.57)
  }
  c.restore()
}

export function meteor(c: Pen, t: number, r: number, power: number, height: number) {
  const radius = r * (0.34 + power * 0.58)
  const impact = phase(t, 0.421, 1)
  if (t < 0.49) {
    const lift = Math.min(r * 2.6, Math.max(0, height - 1.37 * radius))
    const drop = phase(t, 0.205, 0.421) ** 2
    const y = -(0.66 * radius + lift * (out(t / 0.205) - drop))
    c.save()
    c.translate(0, y)
    c.globalAlpha *= 1 - phase(t, 0.421, 0.49)
    for (let i = 0; i < 15; i++) {
      const x = (seed(i) - 0.5) * radius * 1.74
      crystal(c, x, 0, drop * radius * (1 + 3.5 * seed(i + 40)), radius * 0.14, 0, 'sea')
    }
    boulder(c, radius * (0.49 + 0.17 * out(t / 0.21) + 0.34 * drop), 5 * t)
    c.restore()
    c.save()
    c.scale(1, 0.32)
    const target = (1.68 - drop) * radius
    ring(c, target, '#2074bca1', 4)
    ring(c, target * 0.84, aqua, 2)
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6)
      line(c, navy, 2, target * 0.72, 0, target * 1.13, 0)
    }
    c.restore()
  }
  c.save()
  c.globalAlpha *= fade(impact, 0.04, 0.54)
  cracks(c, r * (1.3 + power), impact * 1.7, 14)
  halo(c, 0, 0, 1.61 * radius, '#18b5ff')
  for (let i = -6; i <= 6; i++) {
    const x = i * radius * 0.24
    const size = radius * (0.33 + 0.8 * seed(i)) * out(impact * 4)
    crystal(c, x, 0, size, 0.18 * size, i * 0.24)
  }
  c.restore()
  shock(c, 3.4 * radius, impact)
  shock(c, 2.2 * radius, phase(t, 0.45, 1), 0.63)
  splinters(c, 2.6 * radius, impact, 92)
}

export function wall(c: Pen, t: number, r: number) {
  c.save()
  c.globalAlpha *= fade(t, 0.06, 0.67)
  for (let layer = 0; layer < 2; layer++) {
    for (let i = -5; i <= 5; i++) {
      const p = out(3.6 * t - Math.abs(i) * 0.13 - layer * 0.6)
      const x = (i + 0.32 * layer) * r * 0.265
      const y = r * (0.32 - i * i * 0.011 + layer * 0.3)
      const height = r * (1.62 - layer * 0.61 - Math.abs(i) * 0.135 + 0.19 * seed(i)) * p
      crystal(c, x, y, height, 0.19 * r, i * 0.056, layer ? 'ice' : 'dusk')
      star(c, x + height * i * 0.056, y - height, 6 * pulse(t))
    }
  }
  c.restore()
  shock(c, r * 1.99, phase(t, 0.08, 0.76))
  splinters(c, r * 1.5, phase(t, 0.48, 1), 50)
}

export function horn(c: Pen, t: number, r: number, count = 7) {
  c.save()
  c.globalAlpha *= fade(t)
  cracks(c, r * 0.94, t * 3)
  for (let i = -count; i <= count; i++) {
    const p = out(t * 4.9 - Math.abs(i) * 0.13)
    const h = r * p * (i === 0 ? 1.45 : 0.24 + 0.64 * seed(i + 17))
    crystal(c, i * r * 0.053, 0, h, h * 0.145, 0.14 * i, i % 3 ? 'ice' : 'sea')
    if (!i) star(c, 0, -h, r * 0.12 * pulse(t * 1.7))
  }
  c.restore()
  shock(c, r * 1.4, t)
  splinters(c, r * 1.2, t, 48)
}

export function slash(c: Pen, t: number, r: number, angle: number) {
  c.save()
  c.rotate(angle)
  c.globalAlpha *= fade(t, 0.045, 0.35)
  const p = out(t * 2.5)
  const x = (2 * p - 1) * r
  c.beginPath()
  c.moveTo(-r, 0)
  c.quadraticCurveTo(x * 0.22, -r * 0.19, x, 0)
  c.quadraticCurveTo(x * 0.22, r * 0.04, -r, 0)
  const g = c.createLinearGradient(-r, 0, x, 0)
  g.addColorStop(0, '#92deff00')
  g.addColorStop(0.44, navy)
  g.addColorStop(0.55, '#4ddfff')
  g.addColorStop(1, blue)
  c.fillStyle = g
  c.fill()
  line(c, snow, 2, -r * 0.86, -0.03 * r, x, 0, x * 0.55, 0.015 * r)
  star(c, x, 0, 0.15 * r)
  c.restore()
  splinters(c, r * 0.6, t, 23)
}

export function hail(c: Pen, t: number, r: number, n: number, hue: Hue) {
  for (let i = 0; i < n; i++) {
    const p = phase(t, i % 3 * 0.162 + seed(i) * 0.1, 0.55 + i % 3 * 0.162 + seed(i) * 0.1)
    if (p <= 0 || p >= 1) continue
    const x = (seed(i + 13) - 0.5) * 2 * r
    const y = (seed(i) - 0.5) * 0.64 * r
    const d = r * 2.6 * (1 - clamp(p * 1.85) ** 2)
    c.save()
    c.translate(x, y)
    c.globalAlpha *= fade(p)
    if (d > 0) {
      line(c, '#55bcd980', 2.7, d * 0.41, -d, d * 0.41 + r * 0.53, -d - r * 1.3)
      crystal(c, d * 0.41 + r * 0.31, -d - r * 0.76, r * 0.81, r * 0.052, Math.PI + 0.39, hue)
    } else {
      shock(c, r * 0.31, phase(p, 0.54, 1))
      star(c, 0, 0, r * 0.12 * pulse(phase(p, 0.54, 1)))
    }
    c.restore()
  }
}
