import { at, fire, lake, line, moon, petals, points, ripple } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#83f1e6',
  accent: '#f2d5a0',
  paper: '#0c1726',
  motion: 'rise',
  duration: 1230,
  rule: 'wave',
  base: line('M-32 6H33', 'currentColor', 3) + at(points(6, 7, 1), -6, 6),
  detail: at(fire, 4, -3, 0.85) + at(moon, 6, -2, 0.91, 25),
  border: 'reed',
  corner: points(6, 5),
  tab: 'petal',
  mark: at(fire, 0, 0, 0.9, -19),
  end: ends.leaf,
  seal: at(moon, -1, 3, 0.83, -58) + at(fire, 2, -3, 0.61),
  scene:
    lake +
    at(moon, 36, -9, 2.1, 20) +
    at(ripple, 36, 19, 1.72) +
    at(petals, 5, 5) +
    at(petals, 74, -16, 0.75, -20)
} satisfies DocumentArt
