import {
  aqua, crystal, fade, flake, gold, halo, line, navy, out, phase, pulse, ring, scarlet,
  seed, shock, snow, splinters, star, tau, type Pen
} from './ice'

const insignia = new Path2D('M-9 -29H9V-9H29V9H9V29H-9V9H-29V-9H-9Z')
const horn = new Path2D('M-45 -38 Q-43 -22 -22 -17 L-3 -24 -9 -13 -2 -3 -20 -10 Q-33 -13 -36 -22 L-32 -9 -10 0 -2 9 -2 31 -8 17 -21 8 -8 10 -12 5 -31 -1 -39 -10 -35 4 -23 18 -40 9 -45 -7 -40 -23Z')

export function badge(c: Pen, r: number, red = false) {
  c.save()
  c.scale(r / 36, r / 36)
  c.fillStyle = red ? scarlet : navy
  c.strokeStyle = gold
  c.lineWidth = 2
  c.fill(insignia)
  c.stroke(insignia)
  c.rotate(Math.PI / 4)
  c.fillStyle = snow
  c.fillRect(-6, -6, 12, 12)
  c.fillStyle = red ? navy : scarlet
  c.fillRect(-4, -4, 8, 8)
  c.restore()
}

export function jaegers(c: Pen, t: number, r: number) {
  c.save()
  c.globalAlpha *= fade(t)
  const rise = out(t * 2.5)
  halo(c, 0, 0, r * 1.29, '#ffca8f')
  ring(c, r * 0.84, scarlet, 3, -Math.PI / 2, rise * tau)
  ring(c, r * 0.89, gold, 1.6, -Math.PI / 2, rise * tau)
  for (let i = 0; i < 6; i++) {
    const p = out(t * 3.5 - i * 0.185)
    const a = i * tau / 6 + 1.9 * (1 - rise)
    c.save()
    c.rotate(a)
    crystal(c, 0, 0, p * r * 0.78, p * r * 0.092, 0, 'dawn')
    c.translate(0, -r * 0.87 * p)
    c.rotate(-a)
    halo(c, 0, 0, 0.34 * r, gold)
    badge(c, r * 0.216 * p)
    c.restore()
  }
  c.rotate((1 - rise) * Math.PI)
  badge(c, rise * r * 0.45, true)
  c.restore()
  splinters(c, r * 1.68, phase(t, 0.39, 1), 52, 'dawn')
}

export function extract(c: Pen, t: number, r: number) {
  c.save()
  c.globalAlpha *= fade(t)
  const grow = out(t * 2.7)
  halo(c, 0, 0, r * 1.9, '#3945ca')
  for (let i = 0; i < 24; i++) {
    c.rotate(tau / 24)
    const h = (i % 2 ? 0.61 : 0.91) * r * grow
    crystal(c, 0, -r * 0.34 * grow, h, h * 0.15, i % 2 ? 0.24 : -0.24, 'dusk')
    star(c, 0, -r * 1.24 * grow, r * 0.036)
  }
  halo(c, 0, 0, r, snow)
  c.scale(r * grow / 73, r * grow / 73)
  c.fillStyle = '#182155'
  c.strokeStyle = '#c6ffff'
  c.lineWidth = 1.5
  for (let i = 0; i < 2; i++) {
    c.fill(horn)
    c.stroke(horn)
    c.scale(-1, 1)
  }
  crystal(c, 0, -3, 30, 6, 0, 'dawn')
  line(c, scarlet, 3, -12, -7, 0, 4, 12, -7)
  c.restore()
  shock(c, r * 1.5, phase(t, 0.24, 0.9), 1)
  splinters(c, r * 1.6, phase(t, 0.55, 1), 62, 'dusk', -0.45)
}

const petal = new Path2D('M0 0 Q-.41 -.46 0 -1 Q.41 -.46 0 0Z')
export function flower(c: Pen, t: number, r: number) {
  c.save()
  c.globalAlpha *= fade(t, 0.17, 0.77)
  c.translate(0, r * 0.24)
  halo(c, 0, 0, r * 1.5, '#ffd1b4')
  for (let i = 0; i < 4; i++) {
    c.save()
    c.scale(1, 0.19)
    const p = (t + i / 4) % 1
    c.globalAlpha *= pulse(p)
    ring(c, r * 1.62 * p, '#108fc3', 4)
    c.restore()
  }
  for (let i = 0; i < 26; i++) {
    const p = (t + seed(i)) % 1
    star(c, (seed(i + 64) - 0.5) * r * 2.5, -p * r * 1.36, r * 0.064 * pulse(p), i % 2 ? gold : '#ed7498')
  }
  for (let j = 0; j < 3; j++) {
    const open = out((t - j * 0.075) * 2.34)
    const height = r * open * (1.07 - j * 0.19)
    if (height <= 0) continue
    for (let i = -2; i <= 2; i++) {
      c.save()
      c.rotate(i * (0.21 + open * 0.45) + 0.12 * (j - 1))
      c.scale(height * 1.13, height)
      const g = c.createLinearGradient(-0.23, 0, 0.12, -0.94)
      g.addColorStop(0, j === 2 ? '#ec678a' : '#1966bc')
      g.addColorStop(0.5, j === 2 ? '#ffbfbe' : '#75eaff')
      g.addColorStop(1, snow)
      c.fillStyle = g
      c.fill(petal)
      c.strokeStyle = j === 2 ? '#cf5a76' : '#3e8ece'
      c.lineWidth = 0.009
      c.stroke(petal)
      c.fillStyle = '#ffffff84'
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, -1)
      c.lineTo(-0.18, -0.55)
      c.fill()
      c.restore()
    }
  }
  star(c, 0, -0.14 * r, r * 0.18, gold)
  c.restore()
}

export function glacier(c: Pen, w: number, h: number, t: number) {
  c.save()
  c.globalAlpha *= fade(t, 0.05, 0.63)
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 27; i++) {
      const u = i / 26
      const p = out(3.1 * t - 1.6 * Math.abs(u - 0.5) - layer * 0.51)
      const height = h * (0.45 + seed(i + layer * 12) * 0.37) * p * (1 - 0.45 * layer)
      crystal(c, u * w, h * 1.06, height, w * 0.051, (u - 0.5) * 0.47, layer ? 'ice' : 'dusk')
      flake(c, u * w, h - height, 18 * pulse(t), i + t, aqua)
    }
  }
  c.translate(w * 0.5, h * 0.72)
  splinters(c, w * 0.57, phase(t, 0.15, 1), 108, 'ice', -0.68)
  c.restore()
}
