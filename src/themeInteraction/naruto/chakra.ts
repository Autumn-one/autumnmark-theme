export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const unit = (t: number) => Math.max(0, Math.min(1, t))
export const ease = (t: number) => 1 - (1 - unit(t)) ** 3
export const noise = (i: number) => Math.sin(43.72 * i + 5.38) * 0.5 + 0.5
const { cos, sin } = Math
export const ice = '#81ecff'
export const amber = '#ffac38'

export function disk(c: Pen, x: number, y: number, r: number, fill: string | CanvasGradient) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = fill
  c.fill()
}

export function glow(c: Pen, r: number, ...colors: string[]) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  disk(c, 0, 0, r, g)
}

// A pointed brush stroke. Each edge follows its own curve to keep the ends fine at large sizes.
function arc(c: Pen, r: number, start: number, span: number, width: number, color: string) {
  c.beginPath()
  for (let i = 0; i <= 32; i++) {
    const f = i / 32
    const a = start + span * f
    const d = r + width * sin(f * Math.PI) * (0.4 + f)
    c.lineTo(cos(a) * d, sin(a) * d)
  }
  c.arc(0, 0, r, start + span, start, span > 0)
  c.fillStyle = color
  c.fill()
}

export function spray(c: Pen, t: number, radius: number, color: string, count = 44, spin = 0) {
  c.save()
  for (let i = 0; i < count; i++) {
    const f = unit((t - noise(i) * 0.24) / 0.76)
    const a = i * 2.4 + spin * f
    const d = (0.14 + 0.8 * ease(f)) * radius * (0.39 + 0.61 * noise(i + 17))
    c.save()
    c.rotate(a)
    c.translate(d, f * f * 17 * sin(i))
    c.rotate(spin * f * 0.5)
    c.globalAlpha *= sin(f * Math.PI) ** 0.5
    c.fillStyle = i % 4 ? color : '#fffce2'
    const size = 0.5 + noise(i + 5) * 1.55
    c.beginPath()
    c.moveTo(-size * (3 + (1 - f) * 6), 0)
    c.lineTo(0, -size)
    c.lineTo(size * 2, 0)
    c.lineTo(0, size)
    c.fill()
    c.restore()
  }
  c.restore()
}

export function shock(c: Pen, t: number, radius: number, color: string) {
  const p = unit(t)
  if (!p || p === 1) return
  c.save()
  c.globalAlpha *= (1 - p) ** 1.4
  const r = radius * (1 - (1 - p) ** 2)
  for (let i = 0; i < 12; i++) {
    arc(c, r * (1 - noise(i) * 0.14), i * 2.42 + p, 1.65, 1 + 4 * noise(i + 2), color)
  }
  c.scale(1, 0.33)
  glow(c, r, color + '77', color + '29', color + '00')
  arc(c, r, Math.PI, tau, 3, '#fffcf1')
  c.restore()
}

export function leaf(c: Pen, x: number, y: number, size: number, angle: number, color: string) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  c.fillStyle = color
  c.beginPath()
  c.moveTo(-1, 0.25)
  c.quadraticCurveTo(-0.55, -0.64, 0.4, -0.4)
  c.lineTo(1.14, -0.44)
  c.quadraticCurveTo(0.56, 0.68, -1, 0.25)
  c.fill()
  c.strokeStyle = '#40190899'
  c.lineWidth = 0.085
  c.beginPath()
  c.moveTo(-1.4, 0.42)
  c.quadraticCurveTo(-0.66, 0, 0.65, -0.26)
  c.stroke()
  c.restore()
}

export function spiral(c: Pen, radius: number, color: string, village = false) {
  c.save()
  c.scale(radius / 20, radius / 20)
  c.strokeStyle = color
  c.lineWidth = 3.1
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.beginPath()
  if (village) {
    c.moveTo(17, -18)
    c.lineTo(11, -12)
  }
  c.bezierCurveTo(11, -12, -7, -19, -12, -3)
  c.bezierCurveTo(-18, 18, 13, 20, 13, 2)
  c.bezierCurveTo(13, -10, -3, -10, -4, 0)
  c.bezierCurveTo(-5, 7, 5, 8, 5, 2)
  if (village) {
    c.moveTo(-11, -5)
    c.lineTo(-21, 15)
    c.lineTo(0, 13)
  }
  c.stroke()
  c.restore()
}

export function seal(c: Pen, r: number, turn: number, bright = false) {
  c.save()
  c.scale(r / 100, r / 100)
  c.rotate(turn)
  const ink = bright ? '#361607' : '#ffb34d'
  const light = bright ? '#ffe698' : '#ff681e'
  glow(c, 115, '#280f08b8', '#52190b8a', '#ff740025', '#ff861500')
  for (const radius of [45, 51, 73, 96, 99]) {
    c.beginPath()
    c.arc(0, 0, radius, 0, tau)
    c.strokeStyle = radius % 2 ? ink : light
    c.lineWidth = radius === 51 ? 3.5 : 1.3
    c.stroke()
  }
  spiral(c, 44, ink)
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8)
    for (let j = 0; j < 3; j++) {
      const split = (i & (1 << j)) !== 0
      c.beginPath()
      const y = -58 - j * 5.8
      c.moveTo(-14, y)
      if (split) {
        c.lineTo(-2, y)
        c.moveTo(2, y)
      }
      c.lineTo(14, y)
      c.strokeStyle = ink
      c.lineWidth = 3
      c.stroke()
    }
    c.beginPath()
    c.moveTo(24, -46)
    c.bezierCurveTo(16, -54, 38, -75, 35, -90)
    c.quadraticCurveTo(38, -79, 29, -63)
    c.lineTo(28, -53)
    c.fillStyle = light
    c.fill()
  }
  c.rotate(-turn * 1.7)
  for (let i = 0; i < 64; i++) {
    c.rotate(tau / 64)
    c.beginPath()
    c.moveTo(-1, -91)
    c.lineTo(1.5, -87)
    c.lineTo(-2 - noise(i) * 1.7, -85)
    c.lineTo(2, -81)
    c.lineTo(1, -77)
    c.moveTo(2, -88)
    c.lineTo(3.6, -80 - 4 * noise(i + 7))
    c.lineWidth = i % 4 ? 1.1 : 2
    c.strokeStyle = i % 4 ? ink : light
    c.stroke()
  }
  c.restore()
}

// Windings in multiple planes tumble at different rates around a dense, backlit core.
export function rasengan(c: Pen, r: number, t: number, power = 1) {
  if (r < 0.5) return
  c.save()
  c.scale(r / 60, r / 60)
  glow(c, 116, '#d1ffffc0', '#22dfff76', '#1486ff30', '#064cff00')
  glow(c, 60, '#ffffff', '#ceffff', '#3bdcff', '#048bf2', '#b6ffff')
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 24; i++) {
    c.save()
    c.rotate(i * 2.4 + t * (2 + noise(i) * 3))
    c.scale(1, 0.32 + 0.68 * Math.abs(sin(i + t * 3)))
    const rad = 30 + (i % 8) * 4.3
    arc(c, rad, i + t * 5, 4.4, 0.8 + noise(i) * 1.4, '#ccffff97')
    c.restore()
  }
  c.rotate(t * 6)
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8)
    c.beginPath()
    c.moveTo(-10, 5)
    c.bezierCurveTo(32, -10, 82, 1, 68 + 32 * power, -58 * power)
    c.bezierCurveTo(77, -4, 35, -4, -10, 5)
    c.fillStyle = i % 2 ? '#33ceff81' : '#adffffcc'
    c.fill()
  }
  glow(c, 33, '#fff', '#d9ffff8a', '#16eeff00')
  c.restore()
}

export function gather(c: Pen, sec: number, charge: number) {
  const r = 22 + charge * 48
  for (let i = 0; i < 32; i++) {
    const p = (sec * (1.25 + noise(i)) + i * 0.176) % 1
    c.save()
    c.rotate(i * 2.4 + p * 2.5)
    c.globalAlpha *= sin(p * Math.PI)
    arc(c, r + (1 - p) * (92 + 44 * charge), 0, p * 0.9 + 0.2, 2, i % 3 ? ice : '#ffffff')
    c.restore()
  }
  rasengan(c, r + 2 * sin(sec * 27), sec, charge)
}

export function shuriken(c: Pen, t: number, start: number) {
  const grow = ease((t - 0.08) / 0.34) * (1 - ease((t - 0.62) / 0.18))
  const erupt = unit((t - 0.66) / 0.34)
  c.save()
  c.rotate(start + t * 9 + t ** 3 * 34)
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 4; i++) {
    c.rotate(tau / 4)
    c.save()
    c.scale(grow, grow)
    const blade = c.createLinearGradient(60, -48, 80, 50)
    blade.addColorStop(0, '#38bfff00')
    blade.addColorStop(0.45, '#a9fdff9e')
    blade.addColorStop(0.6, '#ffffff')
    blade.addColorStop(0.69, '#ceffff')
    blade.addColorStop(1, '#00b7ff50')
    c.beginPath()
    c.moveTo(12, -90)
    c.bezierCurveTo(76, -16, 165, -24, 280, 0)
    c.bezierCurveTo(162, 10, 89, 22, 32, 67)
    c.lineTo(-2, -12)
    c.fillStyle = blade
    c.fill()
    c.strokeStyle = '#aefaff'
    c.lineWidth = 2.6
    c.stroke()
    for (let j = 0; j < 10; j++) {
      arc(c, 135 + j * 13.2, -0.04, -0.2 - noise(j) * 1.1, j % 3 ? 2 : 6, j % 3 ? '#9aefff99' : '#25cfff68')
    }
    c.restore()
  }
  c.restore()
  rasengan(c, (32 + 42 * grow + 124 * erupt) * ease(t * 6) * (1 - erupt), t * 2.3)
  shock(c, t * 2.3, 268, ice)
  shock(c, erupt, 343, '#b4fcff')
  spray(c, t, 324, ice, 86, 2.8)
  if (erupt > 0) spray(c, erupt, 355, '#f4ffff', 94)
}

function plume(c: Pen, tip: number, bend: number, wave: number, w: number, fill: string | CanvasGradient) {
  c.beginPath()
  c.moveTo(0, -w * 0.25)
  c.bezierCurveTo(tip * 0.34, -bend - w, tip * 0.55, bend - w * 1.7, tip * 0.78, wave - w * 0.6)
  c.quadraticCurveTo(tip * 0.92, wave, tip, wave - 37)
  c.bezierCurveTo(tip * 0.82, wave + w, tip * 0.67, bend + w, tip * 0.48, bend * 0.44 + w * 0.66)
  c.quadraticCurveTo(tip * 0.27, -bend + w * 0.9, 0, w * 0.25)
  c.fillStyle = fill
  c.fill()
}

export function nineFlames(c: Pen, t: number, start: number) {
  const open = ease((t - 0.08) * 2.5)
  const exit = ease((t - 0.75) * 4)
  c.save()
  c.rotate(start - 1.8 * open - 1.2 * t - exit * 1.6)
  glow(c, 300 * open + 1, '#fff598', '#ff940571', '#f83a002c', '#ff510000')
  for (let i = 0; i < 9; i++) {
    c.rotate(-tau / 9)
    const p = ease((t - 0.08 - i * 0.018) * 3.5)
    if (!p) continue
    const swell = 0.84 + 0.16 * sin(t * 16 + 3 * i)
    const length = (258 + 35 * swell) * p
    const bend = 35 + 25 * sin(t * 14 + i * 0.7)
    const wave = 56 * cos(t * 13 + i) - 22
    c.save()
    c.translate(150 * exit, 0)
    c.scale(1 - exit * 0.5, p * (1 - 0.8 * exit))
    const gold = c.createLinearGradient(0, -32, 0, 54)
    gold.addColorStop(0, '#ff6116')
    gold.addColorStop(0.45, '#ffad16')
    gold.addColorStop(1, '#ff640b')
    plume(c, length, bend, wave, 44 * swell, '#fb3b0ab8')
    plume(c, length, bend, wave, 34 * swell, gold)
    plume(c, length, bend, wave, 19 * swell, '#ffe04b')
    plume(c, length * 0.95, bend, wave, 7 * swell, '#fffad2')
    arc(c, length * 0.82, -0.07, 0.58, 2.2, '#ffce4a')
    c.restore()
  }
  c.restore()
  const r = (30 + 53 * ease(t * 3.4)) * (1 - 0.68 * exit)
  glow(c, r * 1.35, '#fffde8', '#ffed60', '#ffae1300')
  seal(c, r, -t * 3.5, true)
  spray(c, t, 364, '#ffb332', 116, -2.4)
  shock(c, (t - 0.15) * 1.55, 308, '#ffe16a')
  shock(c, (t - 0.7) * 3.4, 265, amber)
}

export function bomb(c: Pen, t: number) {
  const charge = ease(t * 2)
  const burst = unit((t - 0.58) / 0.42)
  const r = 5 + charge * 67 - 44 * ease((t - 0.47) * 9)
  if (!burst) {
    glow(c, 207, '#9a37f999', '#4b1cad54', '#4526ab00')
    for (let i = 0; i < 60; i++) {
      c.save()
      const f = (noise(i) + t * 3.2) % 1
      c.rotate(i * 2.4 + f * 1.3)
      c.translate(r + (1 - f) * 134 * (1 - charge * 0.4), 0)
      c.globalAlpha *= sin(f * Math.PI)
      const color = i % 5 ? '#477cff' : '#ff355b'
      glow(c, noise(i) * 11 + 6, '#ffffff', color, color + '00')
      c.restore()
    }
    glow(c, r + 10, '#08000e', '#0a0512', '#42205b', '#be55ff00')
    disk(c, 0, 0, r, '#0b051b')
    for (let i = 0; i < 9; i++) {
      arc(c, r * (0.71 + 0.03 * i), i + t * 11, 2.1, 2, i % 2 ? '#a165fd89' : '#ff9af477')
    }
    arc(c, r, -t * 4, 5.9, 4.3, '#ffd2ff')
    c.save()
    c.scale(1, 0.08)
    glow(c, r * 2.7, '#ffffffef', '#da64ffb4', '#4700ff00')
    c.restore()
  } else {
    glow(c, 226 * ease(burst * 3), '#fffff4', '#ffb9f2b3', '#8428ed00')
    shock(c, burst, 286, '#ce95ff')
    shock(c, burst * 1.45, 240, '#ffdb9b')
    spray(c, burst, 298, '#ffbcef', 78)
  }
}
