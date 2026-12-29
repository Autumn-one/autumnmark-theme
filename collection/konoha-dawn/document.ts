import { accent, at, dot, fill, house, leaf, light, line, mirror, peaks, points, spiral } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#a6411f',
  accent: '#729e3c',
  paper: '#fffcf4',
  motion: 'rise',
  duration: 1380,
  rule: 'wave',
  base: fill('M-13 0H13Q9 10 0 9Q-10 10 -13 0') + line('M-5 10H5', accent, 2),
  detail: mirror(line('M3 -2Q7 -5 4 -7T4 -12', accent)),
  border: 'planks',
  corner: at(points(3, 7), 0, 0),
  tab: 'banner',
  mark: spiral,
  end: ends.knot,
  seal: spiral + at(leaf, 6, -5, 0.6),
  scene:
    dot(17, -12, 19) + peaks + at(house, 54, 17, 1.6) + at(house, 9, 25) + at(light, 77, 9, 0.6)
} satisfies DocumentArt
