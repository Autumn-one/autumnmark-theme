import { dot, ease, fill, stroke, unit, type Pen } from '../arcs/ink'
import { bird, flare, gold, haze, ice, noise, sparks, white } from './ink'

const { sin, cos, PI } = Math

export function memory(c: Pen, t: number) {
  const open = ease(t * 1.94)
  haze(c, 0, 0, 42, 43, '#72dfff39')
  for (let i = 0; i < 11; i++) {
    const angle = 2.4 * i + t * (0.35 + noise(i) * 0.42)
    const distance = (i < 2 ? 12 : 22 + 18 * noise(i + 9)) * open
    const x = cos(angle) * distance
    const y = sin(angle) * distance + 15 * t * (t - 0.87)
    const r = (i < 2 ? 1.15 : 0.43 + noise(i) * 0.45) * (0.4 + 0.6 * open)
    const warm = i % 3 === 0
    c.save()
    c.translate(x, y)
    c.rotate(angle - 1.4 + t * noise(i + 3))
    c.scale(r * (0.32 + 0.68 * Math.abs(cos(angle + t * 3))), r)
    const shard = new Path2D(i % 2 ? 'M-6 -15L10 0 7 8 -8 12Z' : 'M-3 -17L10 -4 -6 13 -9 5Z')
    c.save()
    c.clip(shard)
    c.rotate(-angle + 1.4)
    const sky = c.createLinearGradient(0, -14, 0, 14)
    const colors = warm
      ? ['#402c3c', '#c7633a', '#ffe6a2', '#64352e', '#261e27']
      : ['#113454', '#548fc7', '#ddffff', '#278db1', '#0d3a5b']
    colors.forEach((color, j) => sky.addColorStop(j / 4, color))
    c.fillStyle = sky
    c.fillRect(-23, -23, 46, 46)
    dot(c, -2 + t * 4, -1.6, 2.4, white)
    bird(c, 1 - t * 5, -5 + i % 4, 0.22, t * 7 + i, '#172938')
    c.rotate(0.47)
    c.fillStyle = '#ffffff87'
    c.fillRect((t * 44 + i * 7) % 32 - 16, -25, 2.2, 50)
    c.restore()
    c.lineWidth = 0.39
    c.strokeStyle = warm ? gold : ice
    c.stroke(shard)
    flare(c, -4, -14, 2.3, warm ? gold : ice)
    c.restore()
  }
  sparks(c, t, 35, 42, ice)
}

export function key(c: Pen, t: number) {
  const swing = sin(t * 10) * Math.exp(-t * 3.2)
  const turn = ease((t - 0.14) * 1.9)
  const tilt = 0.18 + 0.82 * Math.abs(cos(turn * PI))
  haze(c, 0, -3, 39, 40, '#ffa14149')
  c.translate(-14, -13 - 18 * (1 - ease(t * 3)))
  c.rotate(-0.68 + swing - 0.34 * turn)
  stroke(c, '#be9059', 0.63, 'M-3 -8Q-16 -27 -25 -34M-2 -8Q-16 -34 -20 -40')
  c.scale(tilt, 1)
  const brass = c.createLinearGradient(-10, -5, 10, 5)
  const colors = ['#cc8745', '#fff6bb', '#92602f', '#f0be6a', '#684122', '#f5bc61', '#fffac7']
  colors.forEach((color, i) => brass.addColorStop(i / 6, color))
  const shape = new Path2D('M-3 8H3V37H13V41H10V44H12V49H-3ZM-1 38H1V46H-1Z')
  c.fillStyle = brass
  c.fill(shape, 'evenodd')
  c.strokeStyle = '#f7d594'
  c.lineWidth = 0.4
  c.stroke(shape)
  c.beginPath()
  c.arc(0, 0, 9.8, 0, 2 * PI)
  c.strokeStyle = '#55331e'
  c.lineWidth = 4
  c.stroke()
  c.strokeStyle = brass
  c.lineWidth = 3.1
  c.stroke()
  for (const y of [10, 12, 15, 34, 36]) {
    c.fillStyle = '#563422'
    c.fillRect(-4.6, y, 9.2, 1.9)
    c.fillStyle = brass
    c.fillRect(-4.6, y, 9.2, 1.3)
  }
  stroke(c, '#ffe2a9', 0.49, 'M-2 17V33M4 38H12')
  flare(c, -7, -7, 5 + 3 * sin(turn * PI))
  flare(c, 2, 45, 6 * sin(turn * PI))
}

export function wings(c: Pen, t: number) {
  const spread = ease(t * 2.26)
  haze(c, 0, 0, 43, 31, '#ffb16557')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.translate(0, 11 - 12 * t)
    c.rotate(0.92 * (1 - spread) - sin(t * 6) * 0.12)
    for (let i = 0; i < 9; i++) {
      const u = unit(3.2 * t - 0.12 * i)
      const length = ease(u) * (1 - 0.061 * i)
      if (!length) continue
      c.save()
      c.translate(1, i * 1.3)
      c.rotate(-0.85 + i * 0.13)
      c.scale(length, 0.89)
      const feather = new Path2D('M0 1Q9 -7 27 -3L46 -5Q36 2 25 2L28 2Q17 6 0 1Z')
      const shade = c.createLinearGradient(0, 0, 45, 0)
      shade.addColorStop(0, side < 0 ? '#2f607e' : '#c39572')
      shade.addColorStop(0.69, side < 0 ? ice : '#fff1cd')
      shade.addColorStop(1, '#fcffff')
      c.fillStyle = shade
      c.fill(feather)
      stroke(c, '#29435390', 0.43, 'M0 1Q22 1 42 -4')
      c.restore()
    }
    c.restore()
  }
  flare(c, 0, 10 - 12 * t, 8)
  sparks(c, t, 34, 49)
}

export function gate(c: Pen, t: number) {
  const open = ease(t * 1.5)
  haze(c, 0, 2, 66, 34, '#fd7535c1')
  haze(c, 0, 7, 54, 12, '#ffaf54dd')
  dot(c, 0, 8 - open * 9, 5.5, '#fff2b6')
  for (let i = 0; i < 20; i++) {
    const x = (noise(i) - 0.5) * 102 + 6 * t
    const y = -20 + noise(i + 7) * 26
    haze(c, x, y, 16, 2, i % 2 ? '#482d385c' : '#ffd89a56')
  }
  for (let i = -8; i <= 8; i++) {
    const y = 9 + 2 * cos(i * 0.34)
    c.fillStyle = '#543336'
    c.fillRect(i * 6, y, 6.1, 11)
    c.fillStyle = '#ffcd8b'
    c.fillRect(i * 6, y, 6, 0.52)
    c.fillStyle = '#2c262e'
    c.fillRect(i * 6, y - 1, 1, 12)
  }
  for (let i = 0; i < 34; i++) {
    c.save()
    c.translate(i * 2.7 - 46, 12 + noise(i) * 7)
    fill(c, i % 2 ? '#31232b' : '#1f2128', 'M-3 1L0 -2 4 0V5H-3Z')
    fill(c, '#f6b04f', 'M0 1H1V2H0Z')
    c.restore()
  }
  for (let i = 0; i < 4; i++) bird(c, 25 * t + i * 7 - 19, -13 + sin(i * 6.8) * 7 - 8 * t, 0.17, i + 9 * t, '#251f29')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.translate(open * 47, 0)
    const shade = c.createLinearGradient(0, 0, 29, 0)
    shade.addColorStop(0, '#5d3930')
    shade.addColorStop(0.26, '#241d21')
    shade.addColorStop(1, '#191c2200')
    c.fillStyle = shade
    c.fillRect(0, -32, 29, 63)
    stroke(c, gold, 0.66, 'M0 -32V30')
    stroke(c, '#b5835665', 0.4, 'M3 -29V28M8 -31V29M0 -11H14M0 14H17')
    flare(c, 0, 1, 6)
    c.restore()
  }
}
