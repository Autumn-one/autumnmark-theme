import { gilt, polish, wrappedGrip } from '../../src/themeInteraction/steel'
import { clamp, type Pen } from './api'
import { foam, glow, gold, ink, jade, line, oval, pearl, pink, rose, shape, star, wash, wine } from './ink'

const sabreEdge = new Path2D('M-5 0Q-2 -54 -15 -76Q8 -65 6 -1L0 4Z')
const swordEdge = new Path2D('M-4 1L-3 -61L0 -76L3 -61L4 1Z')

export function sword(c: Pen, x: number, y: number, length: number, angle = 0, sabre = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 100, length / 100)
  const edge = sabre ? wine : ink
  const light = sabre ? gold : foam
  if (sabre) {
    polish(c, sabreEdge, {
      root: [0, 0], tip: [-3, -76], halfWidth: 5.5,
      shadow: '#651128', tint: '#be512c', light: '#ffedb4'
    })
    shape(c, 'M-1 0Q1 -47 -12 -71Q4 -55 2 -2L0 2Z', wine)
    shape(c, 'M-13 -73Q5 -56 4 -2Q10 -54 -13 -73', pearl)
  } else {
    polish(c, swordEdge, {
      root: [0, 0], tip: [0, -76], halfWidth: 4,
      shadow: ink, tint: jade, light: '#dcfffa'
    })
    shape(c, 'M-3 -2L-2 -19L0 -13L2 -19L3 -2Z', '#9ee9df', edge, .6)
  }
  wrappedGrip(c, [0, 0], [0, 20], 5.4, edge, '#ffeab2')
  const brass = gilt(c, -14, -8, 14, 3)
  shape(c, 'M0 5Q-4 -1 -9 0Q-15 -2 -16 -11L-11 -6Q-5 -7 0 -2Q5 -7 11 -6L16 -11Q15 -2 9 0Q4 -1 0 5Z', brass, '#703b30', .8)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    if (!sabre) {
      shape(c, 'M2 1Q8 -12 10 -13L9 -6Q8 0 2 1Z', brass, '#975022', .6)
      shape(c, 'M2 -1L9 -10L6 -3Z', edge)
      shape(c, 'M2 1Q9 -2 13 -1L5 3Z', brass, '#975022', .5)
    }
    line(c, 4, -2, 11, -3, pearl, .6)
    c.restore()
  }
  shape(c, 'M0 -13Q5 -7 5 -3L0 4L-5 -3Q-5 -7 0 -13Z', light, '#b36f28', 1)
  shape(c, 'M0 -9L2 -4L0 0L-2 -4Z', edge)
  oval(c, 0, 20, 4, 3, gold, wine, .7)
  shape(c, 'M-3 21L0 24L3 21Q0 18 -3 21Z', edge)
  star(c, sabre ? -14 : 0, -74, 4, light)
  c.restore()
}

export function gourd(c: Pen, x: number, y: number, size: number, tilt: number, fill = 1, open = false) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(size / 100, size / 100)
  const body = 'M-8 -44C-6 -36 -19 -37 -20 -22Q-21 -13 -12 -5C-41 6 -35 48 0 48S41 6 12 -5Q21 -13 20 -22C19 -37 6 -36 8 -44Z'
  const glaze = wash(c, -32, -8, 32, 10, ink, '#1e9293', '#94efe0', '#24b6a3', '#055463', ink)
  shape(c, body, glaze, ink, 2)
  c.save()
  c.clip(new Path2D(body))
  c.rotate(-tilt)
  const h = 48 - 93 * clamp(fill)
  c.fillStyle = wash(c, 0, h, 0, h + 60, '#ffed9add', '#ee8b1dcb', '#ab3a20b3')
  c.fillRect(-62, h, 124, 112)
  oval(c, 0, h, 63, 2, pearl)
  c.restore()
  shape(c, 'M-30 13Q-32 40 -9 44Q-22 38 -30 13M-17 -23Q-12 -34 -9 -31Q-13 -29 -17 -23', '#fffdecbd')
  oval(c, 0, 17, 14, 14, '#80202d', gold, 1.7)
  c.fillStyle = pearl
  c.font = 'bold 17px KaiTi, serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('酒', 0, 18)
  if (!open) shape(c, 'M-7 -43L-9 -53H9L7 -43Z', '#b62a2e', '#812729', 1.4)
  shape(c, 'M-26 28Q-13 40 0 35Q13 40 26 28Q20 41 0 40Q-20 41 -26 28', '#f4c979')
  line(c, -10, -44, 10, -44, wine, 6.4)
  line(c, -10, -45, 10, -45, gold, 3)
  if (open) oval(c, 0, -46, 7.5, 1.7, ink, gold, 1)
  shape(c, 'M-16 -10Q0 -6 17 -11L16 -4Q1 0 -17 -4Z', '#c52e3d', '#822536', 1)
  shape(c, 'M15 -8C46 -41 48 -13 21 -7C56 -12 40 16 67 8C42 30 47 -5 19 -2Q34 7 37 26Q24 9 15 -8Z', '#cc2846', '#842843', .9)
  shape(c, 'M22 -6C44 -9 47 16 62 10Q51 17 40 5Q34 -4 22 -6', pink)
  star(c, 16, -6, 6.4, gold)
  c.restore()
}

export function cup(c: Pen, x: number, y: number, w: number, tilt = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(w / 60, w / 60)
  shape(c, 'M-14 21Q-16 13 -5 12H5Q16 13 14 21Z', jade, ink, 1.5)
  shape(c, 'M-30 -12Q-25 16 0 16Q25 16 30 -12Z', wash(c, -30, 0, 30, 0, ink, jade, foam, pearl, jade), ink, 1.4)
  oval(c, 0, -12, 30, 7, '#fff5cb', ink, 1.2)
  oval(c, 0, -11, 26, 4.8, wash(c, -26, 0, 26, 0, wine, gold, pearl, gold, wine), gold, 1.5)
  shape(c, 'M-25 -4Q0 5 25 -4Q0 8 -25 -4', gold)
  line(c, -13, 20, 13, 20, gold, 2)
  star(c, 18, -11, 6, gold)
  c.restore()
}

export function moon(c: Pen, x: number, y: number, r: number) {
  glow(c, x, y, r * 1.6, '#ffdc7b')
  oval(c, x, y, r, r, wash(c, x, y - r, x, y + r, pearl, '#fff0be', '#f6b24fa1'), '#cb8432', .9)
  oval(c, x, y, r * .94, r * .94, 'transparent', pearl, .9)
}

export function jar(c: Pen, x: number, y: number, scale: number, lift: number) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  shape(c, 'M-17 -24Q-17 -20 -23 -16Q-42 -2 -19 32Q0 39 19 32Q42 -2 23 -16Q17 -20 17 -24Z', wash(c, -31, 0, 31, 0, ink, jade, '#68bea9', '#0f7378', ink), ink, 1.7)
  oval(c, 0, -24, 21, 5, ink, gold, 2)
  shape(c, 'M-14 6L0 -9L14 6L0 21Z', '#be3440', gold, 1)
  c.fillStyle = pearl
  c.font = 'bold 14px KaiTi, serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('酿', 0, 6)
  shape(c, 'M-24 18Q0 30 24 18Q8 34 -15 25Z', gold)
  shape(c, 'M-23 -9Q-27 -4 -25 9Q-19 2 -18 -12Z', '#f7fff29e')
  c.translate(-lift * 7, -lift * 33)
  c.rotate(-lift * .35)
  shape(c, 'M-21 -27Q0 -36 21 -27L26 -15L17 -18L9 -12L0 -16L-17 -13L-27 -17Z', rose, '#892436', 1.2)
  line(c, -20, -23, 20, -23, gold, 2.3)
  c.restore()
}
