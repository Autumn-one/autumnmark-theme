import { polish, wrappedGrip } from '../../src/themeInteraction/steel'
import type { Pen } from './api'

export const tau = Math.PI * 2
export const clip = (n: number) => Math.min(1, Math.max(0, n))
export const phase = (t: number, start: number, end: number) => clip((t - start) / (end - start))
export const rise = (t: number) => 1 - (1 - clip(t)) ** 3
export const pulse = (t: number) => Math.sin(Math.PI * clip(t))
export const noise = (n: number) => (Math.sin(26.91 * n + 3) * 9876.1 % 1 + 1) % 1
export const ice = '#2866bd'
export const carmine = '#bf173e'
export const gilt = '#cb8631'
export const elements = ['#de9429', '#11825f', '#1764d6', '#d5272d', '#955029']

type Tint = string | CanvasGradient
export function ramp(g: CanvasGradient, ...colors: string[]) {
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function line(c: Pen, color: Tint, width: number, path?: Path2D) {
  c.strokeStyle = color
  c.lineWidth = width
  if (path) c.stroke(path)
  else c.stroke()
}

export function ring(c: Pen, r: number, color: Tint, width = 1, start = 0, end = tau) {
  c.beginPath()
  c.arc(0, 0, r, start, end)
  line(c, color, width)
}

export function halo(c: Pen, x: number, y: number, r: number, color: string, intensity = .65) {
  if (r <= 0 || intensity <= 0) return
  c.save()
  c.globalAlpha *= clip(intensity)
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  c.fillStyle = ramp(g, '#ffffff', color + 'c0', color + '50', color + '10', color + '00')
  c.fillRect(x - r, y - r, r * 2, r * 2)
  c.restore()
}

export function glint(c: Pen, x: number, y: number, r: number, color = '#ffffff', angle = 0) {
  if (r <= 0) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.beginPath()
  for (let i = 0; i < 4; i++) {
    c.moveTo(0, -r)
    c.bezierCurveTo(.052 * r, -.091 * r, .078 * r, -.05 * r, r, 0)
    c.lineTo(0, 0)
    c.rotate(tau / 4)
  }
  c.fillStyle = color
  c.fill()
  c.restore()
}

export function flare(c: Pen, x: number, y: number, r: number, color: string, angle = 0) {
  if (r < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  halo(c, 0, 0, r * .86, color, .72)
  c.scale(1, .054)
  halo(c, 0, 0, r * 1.89, color, 1)
  glint(c, 0, 0, r * 1.6)
  c.scale(.28, 14)
  glint(c, 0, 0, r * .59)
  c.restore()
}

function shape(c: Pen, d: string, fill: Tint, border?: Tint, width = 1) {
  const path = new Path2D(d)
  c.fillStyle = fill
  c.fill(path)
  if (border) line(c, border, width, path)
}

// Cache only the fine strokes. Each rose whorl and spirit moves in its own local space.
function engraving(size: number, paint: (pen: Pen) => void) {
  let image: HTMLCanvasElement | undefined
  return (c: Pen, x: number, y: number, radius: number, angle = 0, squash = 1) => {
    if (radius < .1) return
    if (!image) {
      image = document.createElement('canvas')
      image.width = size
      image.height = size
      const pen = image.getContext('2d')
      if (!pen) return
      pen.translate(size / 2, size / 2)
      pen.scale(size / 200, size / 200)
      paint(pen)
    }
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(1, squash)
    c.drawImage(image, -radius, -radius, radius * 2, radius * 2)
    c.restore()
  }
}

const glass = ['#112255', '#143994', '#1e73eb', '#77cdff', '#f4ffff']
const silk = ['#680d37', '#b61142', '#eb385a', '#ff9f9b', '#ffe8d2']
function petal(c: Pen, colors: string[]) {
  const g = ramp(c.createLinearGradient(5, -4, -24, -95), ...colors)
  shape(c, 'M6 0C-16 -7 -55 -15 -53 -61Q-51 -98 -14 -91C5 -88 8 -99 29 -88Q70 -63 29 -22Q13 -10 6 0Z', g, '#d5f3ffb0')
  shape(c, 'M-53 -57Q-43 -85 -5 -77C21 -73 24 -95 48 -65Q40 -85 25 -90Q12 -96 -6 -91Q-52 -103 -53 -57', '#ffffff52')
  line(c, '#ffffffc4', 1.35, new Path2D('M-48 -64Q-41 -85 -5 -77C21 -73 24 -95 48 -65'))
  shape(c, 'M4 -4Q46 -38 47 -68Q62 -31 4 -4', colors[0] + '85')
  for (let i = -3; i <= 3; i++) {
    c.beginPath()
    c.moveTo(4, -7)
    c.quadraticCurveTo(i * 8 - 7, -25, i * 11, -69 - noise(i) * 13)
    line(c, '#edffff34', .8)
  }
  for (let i = 0; i < 13; i++) glint(c, noise(i) * 66 - 33, -38 - noise(i + 28) * 30, .6 + 2 * noise(4 * i))
}

const loose = [glass, silk].map(colors => engraving(90, c => {
  c.scale(1.52, 1.66)
  c.translate(0, 46)
  petal(c, colors)
}))

export function drift(c: Pen, x: number, y: number, r: number, a: number, red = false) {
  loose[red ? 1 : 0](c, x, y, r, a, .22 + .78 * Math.abs(Math.cos(a * 1.37)))
}

const whorls = [8, 7, 5, 4, 3].map((n, layer) => engraving(layer < 2 ? 512 : 280, c => {
  c.rotate(layer * 2.4)
  for (let i = 0; i < n; i++) {
    c.rotate(tau / n)
    c.save()
    c.scale(1 + layer * .07, .93 + .07 * noise(i))
    c.transform(1, -.34, .2, .88, 2, -4)
    petal(c, glass)
    c.restore()
  }
}))

export function rose(c: Pen, r: number, openness: number, angle: number) {
  const open = clip(openness)
  for (let i = 0; i < whorls.length; i++) {
    const reach = (.24 + rise(open * 1.3 - i * .058) * .76) * .755 ** i
    whorls[i](c, 0, 0, r * reach, angle + (.17 * i - .65) * open, 1 - .12 * open)
  }
  c.save()
  c.scale(r / 100, r / 100)
  c.rotate(-angle * .7)
  for (const side of [-1, 1]) {
    c.beginPath()
    c.moveTo(0, 6)
    c.bezierCurveTo(-16 * side, -4, 18 * side, -24, 13 * side, -39)
    line(c, '#975517', 2.6)
    line(c, '#ffed9c', 1.5)
    halo(c, side * 13, -39, 13, '#ffb424')
    glint(c, side * 13, -39, 8, '#fff5c4')
  }
  c.restore()
}

export const frost = engraving(360, c => {
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    shape(c, 'M0 -96L5 -53 0 -21 -5 -53Z', '#d3faffb5', '#3c83bd', 1.2)
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      const path = new Path2D('M0 0V-88M0 -14L20 -35V-54M0 -39L14 -54M0 -57L18 -74M0 -69L8 -76M20 -39L30 -49')
      line(c, '#257ebd', 3.7, path)
      line(c, '#dfffff', 1.8, path)
      c.restore()
    }
    glint(c, 0, -90, 8, '#91d7ff')
  }
  ring(c, 17, '#6fd9ff', 2)
  glint(c, 0, 0, 23)
})

export const splinter = engraving(180, c => {
  shape(c, 'M0 -99L23 10 0 88 -19 -11Z', ramp(c.createLinearGradient(-17, 0, 22, 0), '#abefff', '#ffffff', '#2261bc', '#80bffa'), '#bfeeff')
  shape(c, 'M0 -94L-4 22 22 10Z', '#92edff')
  shape(c, 'M-19 -11L-4 22 0 85Z', '#155aba')
  shape(c, 'M-19 -11L-4 22 0 -96Z', '#ecffffa8')
})

export const sword = engraving(840, c => {
  const blade = new Path2D('M0 -98L5 -77 6 46 0 57 -6 46 -5 -77Z')
  const gold = ramp(c.createLinearGradient(-13, -3, 15, 0), '#874019', '#ffdb7f', '#b06a28', '#fff4bc', '#ce7123')
  polish(c, blade, {
    root: [0, 45], tip: [0, -98], halfWidth: 6, shadow: '#102861', tint: '#328be2', light: '#cffbff'
  })
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    line(c, '#ffffffbb', .55, new Path2D('M0 -97L4.4 -76 5.2 40M0 -67Q7 -45 0 -31Q6 -18 0 8Q5 17 4 36'))
    shape(c, 'M0 15L1 9 2 21 6 26 3 34Z', gold, '#fffcc7', .42)
    c.restore()
  }
  shape(c, 'M0 -97L1 41 0 45 -1 41Z', '#fffef3')
  for (let i = 0; i < 7; i++) {
    const y = 33 - i * 13
    c.save()
    c.translate(0, y)
    line(c, '#c8fcff', .38, new Path2D('M0 3L-3 -1 0 -9 3 -1Z'))
    glint(c, 0, -2, 1.7)
    c.restore()
  }
  shape(c, 'M-3 52H3V85H-3Z', '#0e3a73', gold, 1)
  wrappedGrip(c, [0, 53], [0, 85], 6, '#0e3a73', '#ffd29a')
  for (const side of [1, -1]) {
    c.save()
    c.scale(side, 1)
    shape(c, 'M0 55C8 46 24 59 29 36Q23 45 11 41Q4 39 0 28Q-2 40 0 55Z', gold, '#83431b', .6)
    shape(c, 'M4 50C11 43 19 53 26 41Q22 48 13 45Q8 43 4 50Z', '#183761', '#ffeda6', .55)
    shape(c, 'M0 43Q7 47 16 29Q9 32 0 22', gold, '#945722', .55)
    line(c, '#fffcca', .7, new Path2D('M4 44C13 48 17 39 26 40M5 48Q12 46 12 38Q17 34 20 37Q15 40 7 39'))
    shape(c, 'M6 36Q10 32 12 33Q11 36 6 36Z', '#007f9e', '#ffe798', .58)
    c.restore()
  }
  shape(c, 'M0 35L8 46 0 58 -8 46Z M0 80L6 87 0 96 -6 87Z', gold, '#663111', .6)
  shape(c, 'M0 39L4 46 0 53 -4 46Z M0 83L3 87 0 92 -3 87Z', '#b71739', '#fff0aa', .65)
  glint(c, -1, 44, 3)
  glint(c, 5, -53, 7)
})

export const seal = engraving(620, c => {
  const gold = ramp(c.createLinearGradient(-72, -30, 62, 55), '#91521e', '#fbc76e', '#a55820', '#ffe19b', '#93542a')
  for (const r of [61, 65, 82, 88]) ring(c, r, gold, r === 82 ? 1.25 : .48)
  for (let i = 0; i < 120; i++) {
    c.rotate(tau / 120)
    c.fillStyle = gold
    c.fillRect(-.23, -87, .46, i % 5 === 0 ? 4 : 2)
    if (i % 10) continue
    line(c, gold, .58, new Path2D('M-18 -68Q-5 -68 0 -96Q5 -68 18 -68M-14 -71Q0 -91 14 -71Q0 -76 -14 -71Z'))
    shape(c, 'M0 -94L2 -87 0 -82 -2 -87Z', '#753252', gold, .4)
    shape(c, 'M0 -49Q-2 -62 -9 -64L0 -72 9 -64Q2 -62 0 -49Z', '#dbf5ff70', gold, .6)
    glint(c, 0, -65, 5, '#f5a732')
  }
})

export const spirits = elements.map((color, i) => engraving(176, c => {
  const g = ramp(c.createRadialGradient(0, 13, 2, 0, 0, 74), color, color, '#142e56')
  c.fillStyle = g
  c.beginPath()
  c.arc(0, 0, 75, 0, tau)
  c.fill()
  ring(c, 73, '#ffdf95', 5)
  ring(c, 82, color, 2)
  ring(c, 63, '#fff6cd', 1.3)
  c.fillStyle = '#fffbed'
  c.font = 'bold 91px STKaiti, KaiTi, "Songti SC", serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('金木水火土'[i], 0, 2)
  glint(c, -46, -54, 23)
  glint(c, 54, 48, 14)
}))
