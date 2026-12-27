import { clamp, crystal, glow, gold, halo, ice, lilac, out, pearl, ring, seed, sparks, star, turn, wave, type Pen } from './brush'

function fracture(c: Pen, time: number, color: string) {
  c.save()
  const radius = out(time * 3.3) * 218
  c.globalAlpha *= wave(time ** 0.52)
  for (let i = 0; i < 13; i++) {
    c.rotate(0.32 + seed(i) * 0.32)
    const path = new Path2D()
    path.moveTo(24, 0)
    for (let j = 1; j <= 14; j++) {
      const x = radius * (0.62 + 0.38 * seed(i)) * j / 14
      const y = (seed(i * 17 + j) - 0.5) * (19 + j)
      path.lineTo(x, y)
      if (j === 8 || j === 11) {
        const side = seed(i + j) > 0.5 ? -1 : 1
        path.lineTo(x + 7, y + side * 12)
        path.lineTo(x + 21, y + side * 19)
        path.lineTo(x + 27, y + side * 29)
        path.moveTo(x, y)
      }
    }
    c.strokeStyle = color + '26'
    c.lineWidth = 4.5
    c.stroke(path)
    c.strokeStyle = i % 3 ? color : pearl
    c.lineWidth = 0.45 + seed(i) * 0.78
    c.stroke(path)
  }
  c.restore()
}

function shaft(c: Pen, strength: number, ink: string) {
  if (strength <= 0) return
  c.save()
  c.globalAlpha *= strength
  const alpha = c.globalAlpha
  c.scale(strength, 1)
  const radiance = c.createLinearGradient(0, -240, 0, 240)
  radiance.addColorStop(0, ink + '00')
  radiance.addColorStop(0.25, ink + 'a0')
  radiance.addColorStop(0.5, pearl)
  radiance.addColorStop(0.75, ink + 'a0')
  radiance.addColorStop(1, ink + '00')
  c.fillStyle = radiance
  for (const size of [2, 5, 10, 18, 30, 56]) {
    c.fillRect(-size / 2, -240, size, 480)
    c.globalAlpha *= 0.61
  }
  c.globalAlpha = alpha * 0.35
  for (let i = 0; i < 16; i++) {
    c.fillRect(110 * (seed(i) - 0.5), -240, 0.3 + seed(i + 1) * 1.7, 480)
  }
  c.restore()
}

// The far and near halves cross behind and in front of the floating stone.
function orbit(c: Pen, radius: number, tilt: number, angle: number, front: boolean, color: string) {
  c.save()
  c.rotate(tilt)
  c.scale(1, 0.31)
  const arc = front ? 0 : Math.PI
  ring(c, radius, color + '44', 9, arc, arc + Math.PI)
  ring(c, radius, pearl, 1.7, arc, arc + Math.PI)
  ring(c, radius + 6, color, 1, arc, arc + Math.PI)
  for (let i = 0; i < 12; i++) {
    const a = angle + i * turn / 12
    if ((Math.sin(a) > 0) !== front) continue
    c.save()
    c.translate(radius * Math.cos(a), radius * Math.sin(a))
    c.scale(1, 1 / 0.31)
    if (i % 3 === 0) {
      c.rotate(-tilt)
      crystal(c, 10, a * 2)
    } else {
      glow(c, 0, 0, 14, color)
      star(c, 0, 0, 9, pearl)
    }
    c.restore()
  }
  c.restore()
}

export function destiny(c: Pen, t: number, origin: number, count: number) {
  const rise = out((t - 0.08) * 2.9)
  const focus = clamp(t / 0.31)
  glow(c, 0, 0, 219, '#622ff5', 0.63 * rise)
  sparks(c, clamp(t * 2.1), 214, count, gold, true)
  c.save()
  c.rotate(origin)
  const sweep = 0.01 + out(t * 3.6) * turn
  ring(c, 114 + rise * 47, lilac, 2.5, 0, sweep)
  star(c, Math.cos(sweep) * 161, Math.sin(sweep) * 161, 26 * (1 - rise), pearl)
  c.restore()
  c.save()
  c.scale(0.62 + 0.38 * rise, 0.62 + 0.38 * rise)
  halo(c, 157, origin + 1.65 * t, gold, true)
  halo(c, 125, origin - 1.2 * t, lilac)
  c.restore()
  c.save()
  c.translate(0, (1 - rise) * 42 - 12 * Math.sin(t * Math.PI))
  const paths = (front: boolean) => {
    orbit(c, 195 * rise, -0.41, t * 6, front, gold)
    orbit(c, 176 * rise, 0.61, 0.5 + t * 4, front, lilac)
  }
  paths(false)
  shaft(c, wave((t - 0.24) * 1.8), gold)
  crystal(c, 22 + focus * 65 + Math.sin(t * 12) * 4, t * 3)
  paths(true)
  glow(c, 0, 0, 75, pearl, wave((t - 0.27) * 4))
  c.restore()
  sparks(c, clamp((t - 0.3) * 1.43), 226, count, gold)
}

const petal = new Path2D('M0 0C-44 -32 -26 -73 0 -105C18 -80 46 -42 0 0Z')
const fold = new Path2D('M0 -104Q-8 -61 0 0Q-36 -61 0 -104')
const vein = new Path2D('M0 -5Q11 -37 3 -75M0 -1Q-22 -35 -12 -69')

// Use projected depth to draw the rear petals first as the three whorls unfurl.
function bloom(c: Pen, t: number) {
  const lacquer = c.createLinearGradient(0, -104, 0, 0)
  lacquer.addColorStop(0, '#ffffff')
  lacquer.addColorStop(0.26, '#b3eefff7')
  lacquer.addColorStop(0.56, '#9888f2c7')
  lacquer.addColorStop(0.82, '#e1c2ffea')
  lacquer.addColorStop(1, '#fff5e7')
  for (let layer = 0; layer < 3; layer++) {
    const openness = out((t - layer * 0.066) * 2.1)
    const angle = 0.24 + openness * (1.26 - layer * 0.42)
    const n = 12 - 2 * layer
    const petals = Array.from({ length: n }, (_, i) => {
      const a = turn * i / n - t * 1.3 + layer * 0.8
      return { x: Math.cos(a) * Math.sin(angle), z: Math.sin(a) * Math.sin(angle) }
    }).sort((a, b) => a.z - b.z)
    for (const { x, z } of petals) {
      const length = (1.38 - layer * 0.21) * (0.26 + 0.74 * openness)
      const height = Math.cos(angle) + 0.35 - z * 0.36
      c.save()
      c.translate(x * 12, z * 12 - layer * 9)
      c.rotate(Math.atan2(x, height))
      c.scale(0.72 + 0.38 * Math.abs(z), length * Math.hypot(x, height))
      c.fillStyle = lacquer
      c.fill(petal)
      c.fillStyle = '#ffffff64'
      c.fill(fold)
      c.strokeStyle = pearl
      c.lineWidth = 1.1
      c.stroke(petal)
      c.strokeStyle = '#ffe6c29e'
      c.lineWidth = 0.77
      c.stroke(vein)
      c.restore()
    }
  }
  glow(c, 0, -69, 83, '#ffffff', 0.88)
  star(c, 0, -69, 54, pearl)
}

export function lotus(c: Pen, t: number, origin: number, count: number) {
  c.save()
  c.rotate(origin - t * 0.5)
  fracture(c, clamp((t - 0.22) * 1.42), ice)
  const arc = turn * out(t * 3)
  ring(c, 170, ice + 'a0', 1.3, -arc, 0)
  for (let i = 0; i < 7; i++) {
    c.rotate(turn / 7)
    const angle = -t * 3.5
    const radius = 80 + out(t * 2.5) * 114
    ring(c, radius, ice + 'aa', 1.5, angle, angle + 0.5)
    star(c, radius * Math.cos(angle), radius * Math.sin(angle), 13, pearl)
  }
  c.restore()
  c.save()
  c.translate(0, 60)
  glow(c, 0, -44, 172, '#566dff', 0.74)
  c.save()
  c.scale(1, 0.25)
  for (let i = 0; i < 4; i++) {
    const f = (t * 1.45 + i / 4) % 1
    ring(c, 210 * f, ice + 'b0', 5 * (1 - f))
  }
  halo(c, 157 * out(t * 4), -t * 2, ice, true)
  c.restore()
  c.save()
  c.globalAlpha *= 0.25
  c.scale(1, -0.56)
  bloom(c, t)
  c.restore()
  bloom(c, t)
  c.restore()
  sparks(c, t, 220, count, ice)
}

export function gather(c: Pen, time: number, count: number) {
  const energy = clamp(time)
  const phase = time * 4
  glow(c, 0, 0, 196, lilac, energy * 0.45)
  halo(c, 161 - energy * 45, phase, gold, true)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(phase + i * turn / 3)
    c.scale(1, 0.46)
    ring(c, 142 - energy * 60, lilac, 4, 0, 4.5)
    c.restore()
    sparks(c, (time + i / 3) % 1, 210, count / 2, ice, true)
  }
  crystal(c, 22 + 42 * energy, phase)
  star(c, 0, 0, 88 * energy, pearl, -phase)
}

export function unbroken(c: Pen, t: number, count: number) {
  const blast = out(t * 5)
  glow(c, 0, 0, 210, '#6f34ff', wave(t ** 0.5))
  fracture(c, t, gold)
  c.save()
  c.scale(1, 0.35)
  halo(c, 201 * blast, -t * 1.6, gold)
  ring(c, 225 * blast, pearl, 2.8)
  c.restore()
  shaft(c, wave(t ** 0.48), lilac)
  c.save()
  c.rotate(Math.PI / 2)
  shaft(c, wave(t * 2.2) * 0.56, gold)
  c.restore()
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 1; i <= 3; i++) {
      const x = 46 * i * blast
      const y = -158 * wave(t) / i
      c.translate(x, y)
      crystal(c, 28 - 3 * i, t * 4)
      c.translate(-x, -y)
    }
    c.restore()
  }
  star(c, 0, 0, 176 * wave(t ** 0.45), pearl)
  glow(c, 0, 0, 112, pearl, 1 - t)
  sparks(c, t, 225, count, gold)
}
