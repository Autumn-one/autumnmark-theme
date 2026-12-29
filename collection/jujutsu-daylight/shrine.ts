import { clamp, ease, noise, type Pen, tau } from './api'
import { arc, blue, cyan, debris, disc, fill, flare, flash, glow, gold, ink, line, red, star } from './light'

const roof = new Path2D('M-170 -95Q-133 -65 -54 -104L0 -138 54 -104Q133 -65 170 -95L143 -61 118 -58 118 -48 78 -42 0 -72 -78 -42 -118 -48 -118 -58 -143 -61Z')
const gable = new Path2D('M-93 -38Q-51 -45 0 -108Q51 -45 93 -38L78 -28Q42 -30 0 -76Q-42 -30 -78 -28Z')
const horn = new Path2D('M100 -59Q152 -78 125 -142Q166 -112 151 -75L163 -83Q158 -61 127 -50L111 -52Z')
const portal = new Path2D('M-55 80V-14L0 -61 55 -14V80Z')
const torii = new Path2D('M-166 -115Q0 -91 166 -115L152 -92Q0 -72 -152 -92ZM-136 -62H136V-48H-136ZM-10 -91H10V-50H-10Z')

function temple(c: Pen, t: number) {
  for (let i = 0; i < 6; i++) {
    const w = 71 + i * 10
    c.fillStyle = ink
    c.fillRect(-w, 75 + 9 * i, w * 2, 10)
    c.fillStyle = '#f65342'
    c.fillRect(-w, 75 + 9 * i, w * 2, 2)
  }
  c.fillStyle = '#6c0d20'
  c.fillRect(-93, -65, 186, 140)
  fill(c, ink, portal)
  line(c, '#ff573d', 4, portal)
  fill(c, ink, roof)
  line(c, red, 3, roof)
  fill(c, '#0c0917', gable)
  line(c, gold, 2.5, gable)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    fill(c, ink, horn)
    line(c, '#fe6534', 1.4, horn)
    for (let i = 0; i < 10; i++) {
      const x = 48 + i * 10
      const y = -111 + Math.sin(i * .235) * 32
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - 11, y + 20)
      line(c, '#c63733', 2.6)
      disc(c, x - 11, y + 21, 1.5, gold)
    }
    for (const x of [61, 92]) {
      c.fillStyle = '#100b17'
      c.fillRect(x - 7, -40, 16, 118)
      c.fillStyle = '#ea2531'
      c.fillRect(x - 5, -34, 4, 104)
      for (const y of [-34, -28, 52, 57]) {
        c.fillStyle = '#f9933b'
        c.fillRect(x - 9, y, 20, 3)
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = 7 + i * 8
      const y = -49 + x * .8
      c.beginPath()
      c.moveTo(x - 4, y - 3)
      c.lineTo(x + 4, y + 3)
      c.lineTo(x - 3, y + 16 + 7 * noise(i))
      c.fillStyle = '#ffcca3'
      c.fill()
    }
    c.translate(122, -54)
    c.rotate(.18 * Math.sin(t * 11))
    c.fillStyle = ink
    c.fillRect(-1, 0, 2, 61)
    c.fillRect(-8, 26, 16, 29)
    glow(c, 0, 40, 29, red)
    c.fillStyle = '#ffbd59'
    c.fillRect(-5, 29, 10, 22)
    c.restore()
  }
  glow(c, 0, 8, 71, red)
  flare(c, 0, 0, 23, gold, -.12)
}

export function cleave(c: Pen, t: number, angle: number, wide = 1) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.rotate(angle)
  const u = ease(t * 2)
  const x = (u - .5) * 506 * wide
  const size = flash(t ** .58)
  c.globalAlpha *= clamp((1 - t) * 2)
  for (let i = 0; i < 3; i++) {
    const h = [14, 6, 2][i] * size
    const reach = 266 * wide
    c.beginPath()
    c.moveTo(-reach, 0)
    c.lineTo(x * .55, -h)
    c.lineTo(x, 0)
    c.lineTo(x * .55, h)
    c.closePath()
    c.fillStyle = [ink, red, '#fff'][i]
    c.fill()
  }
  for (let i = 0; i < 20; i++) {
    const px = x - 260 * noise(i) * u
    const py = (i % 2 ? -1 : 1) * (6 + noise(2 * i) * 38) * size
    star(c, px, py, 2.7 * noise(i + 2), i % 3 ? red : ink, -.3, 5)
  }
  flare(c, x, 0, 28 * size, red, -.3)
  c.restore()
}

export function shrine(c: Pen, t: number) {
  const rise = ease(t * 3.9)
  const cut = clamp((t - .55) * 2.4)
  c.save()
  c.scale(rise, rise)
  glow(c, 0, 0, 248, red)
  const sun = c.createLinearGradient(0, -190, 0, 175)
  sun.addColorStop(0, '#fa1837')
  sun.addColorStop(.45, '#ff7742')
  sun.addColorStop(.76, '#be002e')
  sun.addColorStop(1, '#140b1b')
  disc(c, 0, -14, 163, sun)
  c.save()
  c.translate(0, -14)
  for (let i = 0; i < 56; i++) {
    const a = i * tau / 56 - t * 1.88
    arc(c, 166 + noise(i + 1) * 36, i % 5 ? ink : red, 1 + 4 * noise(i + 6), a, .04 + .26 * noise(i))
    const r = 171 + noise(i + 11) * 48
    star(c, r * Math.cos(a), r * Math.sin(a), i % 4 ? 3 : 10, i % 3 ? ink : red, a - 1.4, 3)
  }
  c.restore()
  // Each diagonal strip slips independently once the cuts pass through the shrine.
  for (let i = 0; i < (cut ? 7 : 1); i++) {
    c.save()
    if (cut) {
      c.translate((i % 2 ? -1 : 1) * cut ** 3 * 102, (i - 3) * cut ** 2 * 23)
      c.rotate(-.26)
      c.beginPath()
      c.rect(-218, -210 + i * 60, 436, 60)
      c.clip()
      c.rotate(.26)
    }
    c.translate(0, 104 * (1 - rise))
    temple(c, t)
    c.restore()
  }
  for (let i = 0; i < 9; i++) {
    const u = clamp((t - .31 - i * .051) * 3.15)
    c.save()
    c.translate(0, (i % 5 - 2) * 47)
    cleave(c, u, i % 3 === 1 ? 1.06 : -.26)
    c.restore()
  }
  debris(c, t, ink, 61, 225)
  debris(c, cut, red, 60, 247)
  c.restore()
}

export function curtain(c: Pen, t: number, leaving: boolean) {
  const u = leaving ? 1 - ease(t * 1.23) : ease(t * 1.8)
  const h = 190 * flash(t ** .84)
  for (let i = 0; i < 65; i++) {
    const x = (i - 32) * 7.8
    const d = 1 - (x / 258) ** 2
    const v = h * (noise(i) + .6) * d
    const y = (leaving ? 1 : -1) * (t - .5) * 310
    const g = c.createLinearGradient(x, y - v - 1, x, y + v + 1)
    g.addColorStop(0, '#09154e00')
    g.addColorStop(.52, leaving ? '#130e29de' : '#1122579c')
    g.addColorStop(1, '#13275a00')
    c.fillStyle = g
    c.fillRect(x, y - v, 8.1, 2 * v)
    star(c, x, y + v * .84, 4, i % 5 ? cyan : red, 1.57, 3)
  }
  for (let i = 2; i >= 0; i--) {
    c.save()
    const size = (.22 + u) * .61 ** i
    c.scale(size, size)
    c.translate(0, 56 * (1 - u))
    c.globalAlpha *= .86 - i * .23
    fill(c, ink, torii)
    line(c, '#54b6ff', 1.4, torii)
    for (const x of [-103, 103]) {
      c.fillStyle = ink
      c.fillRect(x - 8, -94, 16, 215)
      c.fillStyle = leaving ? red : '#459aff'
      c.fillRect(x - 5, -90, 4, 194)
    }
    c.restore()
  }
  flare(c, 0, 0, 68 * flash(t), leaving ? red : '#309aff')
  debris(c, t, leaving ? ink : blue, 42, 200, leaving)
}
