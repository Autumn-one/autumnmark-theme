import { clamp, ease, noise, tau, type Pen } from './api'
import { at, dot, feather, flame, frost, glow, gold, ice, ink, ivory, pearl, red, ring, seal, shower, star, stroke, teal } from './brush'

export function fracture(c: Pen, t: number, force: number) {
  const expand = ease(t * 3.6)
  const size = 66 + 32 * force
  glow(c, 0, 0, 89 * expand, '#7b0a27')
  glow(c, 0, 0, 44 * expand, flame)
  for (let i = 0; i < 14; i++) {
    const reach = expand * size * (.55 + .76 * noise(i))
    at(c, 0, 0, 1, i * tau / 14 + .22 * noise(i + 5), () => {
      c.beginPath()
      c.moveTo(0, 0)
      for (let k = 1; k < 8; k++) {
        const d = k * reach / 7
        const y = (noise(8 * i + k) - .5) * 15
        c.lineTo(d, y)
        if (k === 4) {
          c.lineTo(d + 12, y - 15)
          c.lineTo(d + 26, y - 18)
          c.moveTo(d, y)
        }
      }
      stroke(c, i % 2 ? red : ink, 2.8 * (1 - t) + .6)
      stroke(c, i % 3 ? gold : ivory, .94)
    })
  }
  ring(c, expand * size * .68, red, 2 * (1 - t) + .4)
  ring(c, expand * size * .65, gold, 1)
  dot(c, 0, 0, expand * (11 + force * 7), ink)
  ring(c, expand * (11 + force * 7), ivory, 1.5)
  star(c, 0, 0, 11 + Math.sin(t * Math.PI) * 14)
  shower(c, t, 42 + force * 30, 116)
}

export function pillar(c: Pen, t: number, force: number) {
  const hit = ease(t * 5)
  const angle = -.47
  at(c, 0, 0, 1, angle, () => {
    const w = (11 + 13 * force) * (1 - clamp((t - .47) * 2.1))
    const g = c.createLinearGradient(-w, 0, w + .1, 0)
    for (const [i, color] of [red, flame, gold, ivory, ivory, gold, flame, red].entries()) g.addColorStop(i / 7, color)
    c.beginPath()
    c.moveTo(-w, -123)
    c.lineTo(-w * .55, (hit - 1) * 100)
    c.quadraticCurveTo(0, (hit - 1) * 100 + w, w * .55, (hit - 1) * 100)
    c.lineTo(w, -123)
    c.fillStyle = g
    c.fill()
    for (let i = 0; i < 3; i++) {
      at(c, 0, -115 + ((t * 230 + i * 35) % 100), 1, 0, () => {
        c.scale(1, .24)
        ring(c, w * 1.7 + i * 5, gold, 2)
        ring(c, w * 1.7 + i * 5 + 2, red, 1.7)
      })
    }
  })
  if (t > .1) {
    const u = (t - .1) / .9
    at(c, 0, 0, ease(4 * u), 0, () => {
      c.scale(1.13, .55)
      seal(c, 103, 1.5 * u)
    })
    fracture(c, u, force)
  }
}

export function charge(c: Pen, seconds: number) {
  const power = clamp(seconds / 1.4)
  const turn = seconds * 1.5
  const r = 62 + 14 * power
  glow(c, 0, 0, r, teal)
  ring(c, r + 11, ink, 1.1)
  ring(c, r + 11, flame, 3.8, -Math.PI / 2, tau * power)
  ring(c, r + 10, gold, 1.2, -Math.PI / 2, tau * power)
  for (let i = 0; i < 9; i++) {
    const lit = i / 9 <= power
    const a = tau * i / 9 - Math.PI / 2
    at(c, r * Math.cos(a), r * Math.sin(a), 1, a, () => {
      dot(c, 0, 0, 8, lit ? red : ink)
      ring(c, 8, lit ? gold : frost, 1.1)
      if (lit) {
        glow(c, 0, 0, 16, gold)
        star(c, 0, 0, 6)
      }
    })
    const spread = (seconds * .92 + i * .45) % 1
    const d = 118 * (1 - spread)
    feather(c, d * Math.cos(a + turn), d * Math.sin(a + turn), 15 * Math.sin(spread * Math.PI), a + turn + 2.67, !lit)
  }
  pearl(c, 0, 0, 11 + 17 * power + Math.sin(turn * 5) * 2, turn, power < 1)
  if (power === 1) star(c, 0, 0, 35 + 8 * Math.sin(6 * turn))
}

export function ward(c: Pen, t: number) {
  const open = ease(t * 3.7)
  at(c, 0, 0, open, 0, () => {
    glow(c, 0, 0, 109, ink)
    seal(c, 89, -t * 1.6)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 73)
    g.addColorStop(0, '#263a67ab')
    g.addColorStop(.8, '#132e5baa')
    g.addColorStop(.98, '#68f5fbba')
    g.addColorStop(1, ice)
    dot(c, 0, 0, 73, g)
    for (let i = 0; i < 3; i++) {
      at(c, 0, 0, 1, i * tau / 3 + t * 1.5, () => {
        c.scale(.32, 1)
        ring(c, 72, ice + '95', 1.1)
      })
    }
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      for (let i = 0; i < 7; i++) {
        feather(c, 7 + i * 4, 71 - 4 * i, 60 + i * 4, -.12 - .19 * i + .09 * Math.sin(t * 8))
      }
      c.restore()
      const x = side * (18 + 3 * Math.cos(7 * t))
      const y = side * 6 * Math.sin(t * 9)
      glow(c, x, y, 30, side > 0 ? gold : frost)
      pearl(c, x, y, 9, t * side * 3, side < 0)
      star(c, x, y, 7)
    }
  })
  shower(c, t, 57, 116)
}

export function portal(c: Pen, t: number, entering: boolean) {
  const r = entering ? ease(t * 2.3) : 1 - ease((t - .23) * 1.45)
  const direction = entering ? 1 : -1
  const a = t * direction
  glow(c, 0, 0, 102 * r, entering ? flame : ink)
  for (let i = 0; i < 3; i++) {
    at(c, 0, 0, r * (.8 + i * .16), a * 3 + i * tau / 3, () => {
      c.scale(.44 + .39 * r, 1)
      ring(c, 90, entering ? red : teal, 1.6)
      ring(c, 88, entering ? gold : frost, 2.1, 1, 4)
      star(c, 0, 90, 9, entering ? ivory : ice)
    })
  }
  for (let i = 0; i < 14; i++) {
    const angle = a * 2.4 + i * tau / 14
    const d = (81 + 20 * Math.sin(i * 51)) * r
    feather(c, Math.cos(angle) * d, Math.sin(angle) * d, 39 * r, angle + direction * 1.3, !entering)
  }
  if (entering) {
    const span = 98 * r
    at(c, 0, 0, 1, -.08, () => {
      c.scale(.15, 1)
      glow(c, 0, 0, span, ivory)
      ring(c, span, ivory, 3)
    })
    shower(c, t, 50, 133)
  } else {
    for (let i = 0; i < 28; i++) {
      const u = (t + noise(i)) % 1
      const d = r * u * 121
      const angle = i * 8 - t * 4 + u
      star(c, d * Math.cos(angle), d * Math.sin(angle), 3.2, frost)
    }
  }
  pearl(c, 0, 0, 8 + 22 * (1 - r), a * 5, !entering)
}
