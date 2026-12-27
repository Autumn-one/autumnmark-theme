import { bead, flame, glow, gold, jade, line, star, turn, type Pen } from './art'

function panel(p: Pen, shape: string, fill: string | CanvasGradient, stroke = '#d6a461') {
  const path = new Path2D(shape)
  p.fillStyle = fill
  p.fill(path)
  line(p, path, stroke, 1.2)
}

export function coffin(p: Pen, aperture: number, time: number) {
  p.save()
  p.rotate(-0.14)
  const bronze = p.createLinearGradient(-92, 0, 95, 0)
  for (const [at, tone] of [
    '#463530',
    '#b68646',
    '#3e3230',
    '#ffe697',
    '#805335',
    '#ffeeaa',
    '#403238'
  ].entries()) {
    bronze.addColorStop(at / 6, tone)
  }
  const wood = p.createLinearGradient(0, -24, 0, 46)
  wood.addColorStop(0, '#092f38')
  wood.addColorStop(0.55, '#141322')
  wood.addColorStop(1, '#271c24')
  panel(p, 'M-94 -14L77 -14L102 3L-75 3Z', '#051718')
  glow(p, 0, -11, 108, jade, aperture)
  p.save()
  p.scale(1, 0.17)
  glow(p, 2, -36, 112, '#dcffff', aperture)
  p.restore()
  panel(p, 'M-94 -14L-75 3V42L-94 24Z', '#291d23')
  panel(p, 'M-75 3H102L100 42H-75Z', wood)
  panel(p, 'M-80 36H104V44H-80Z', bronze)
  for (const x of [-65, -31, 57, 91]) {
    p.save()
    p.translate(x, 3)
    panel(p, 'M-5 0H5V32H-5Z', bronze)
    bead(p, 0, 8, 3, gold)
    bead(p, 0, 25, 3, gold)
    p.restore()
  }
  p.save()
  p.translate(13, 20)
  for (const sign of [-1, 1]) {
    p.save()
    p.scale(sign, 1)
    line(p, new Path2D('M7 -8L27 -8L36 1L24 12L16 4L24 -2L28 2L24 6M9 9L15 15H36'), gold, 1.8)
    panel(p, 'M0 -10L22 -14L10 -4L12 6L0 14Z', '#704629')
    p.restore()
  }
  bead(p, 0, 0, 8)
  p.restore()
  p.translate(-16 * aperture, -49 * aperture)
  p.rotate(-0.13 * aperture)
  panel(p, 'M-99 -20L78 -20L105 -3H-77Z', '#504039')
  panel(p, 'M-77 -4L-99 -20V-12L-77 5Z', bronze)
  panel(p, 'M-77 -4H105V5H-77Z', bronze)
  panel(p, 'M-90 -20L-82 -28H72L95 -10L101 -4H-73Z', '#0e2027')
  line(p, new Path2D('M-77 -21H68L81 -10H-65Z M-55 -16H-12L0 -22L14 -16H57'), gold, 1.7)
  for (const x of [-68, -35, 53, 87]) {
    p.save()
    p.translate(x, 0)
    panel(p, 'M-24 -27H-14L10 -5V4H0V-5Z', bronze)
    p.restore()
  }
  if (aperture > 0.02) {
    const edge = new Path2D('M-75 6H102')
    line(p, edge, jade + '90', 4)
    line(p, edge, '#e3ffea', 1)
    star(p, 14 + 72 * Math.cos(time * 4), 6, 8 * aperture, jade)
  }
  p.restore()
}

export function lantern(p: Pen, x: number, y: number, size: number, phase: number) {
  p.save()
  p.translate(x, y)
  p.rotate(Math.sin(phase) * 0.19)
  p.scale(size / 18, size / 18)
  glow(p, 0, 0, 53, '#ff8529', 0.72)
  const paper = p.createLinearGradient(0, -18, 0, 17)
  paper.addColorStop(0, '#b23921')
  paper.addColorStop(0.5, '#ff8e26')
  paper.addColorStop(0.96, '#fffac9')
  panel(p, 'M-13 -14Q0 -21 13 -14L9 14Q0 17 -9 14Z', paper, gold)
  line(p, new Path2D('M-5 -16L-4 15M5 -16L4 15M-12 -10Q0 -15 12 -10'), '#ae3b218c')
  p.beginPath()
  p.ellipse(0, 14, 9, 2, 0, 0, turn)
  p.fillStyle = '#bc5425'
  p.fill()
  flame(p, 0, 15, 0, 2.1, phase, gold)
  p.restore()
}
