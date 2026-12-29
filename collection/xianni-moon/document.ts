import { accent, at, fill, line, moon, points, ring, sky, star } from '../../src/documentBlocks/drawing'
import { jian as blade } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#91defd',
  accent: '#edabdf',
  paper: '#101628',
  motion: 'cut',
  duration: 960,
  rule: 'stars',
  base: at(moon, 0, 0, 1.2, 43) + line('M-3 -12L0 -3 -5 0 1 4'),
  detail: at(blade, 0, 0, 1.12, -15),
  border: 'fracture',
  corner: star,
  tab: 'blade',
  mark: at(moon, -3, 0, 0.82) + at(moon, 2, 0, 0.59, 174),
  end: ends.dots,
  seal: at(star, -5, 0, 0.69) + at(star, 5, -2, 0.84) + ring(10),
  scene:
    sky +
    fill('M-98 41Q17 -9 100 19V41Z', 'currentColor', 0.44) +
    line('M4 -40L34 -17 16 -9 45 10', accent, 2) +
    at(points(2, 7, 2.5), 32, 17) +
    at(points(2, 8, 4), 32, 24)
} satisfies DocumentArt
