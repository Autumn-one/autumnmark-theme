import { accent, at, city, fire, halo, leaf, line, mirror, moon, points, radial, ring } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#c3abff',
  accent: '#85dfff',
  paper: '#101225',
  motion: 'close',
  duration: 860,
  rule: 'twin',
  base: ring(7) + ring(4, 0, 0, accent),
  detail: mirror(at(fire, 17, -1, 1.1, 39) + line('M18 8L29 2 26 -4')),
  border: 'trigrams',
  corner: at(points(4, 6, 2), 0, 0),
  tab: 'facet',
  mark: mirror(at(fire, 5, 1, 0.57)),
  end: points(8, 4),
  seal: ring(7) + mirror(line('M6 -3L11 -7M6 3L11 7', accent)),
  scene:
    at(moon, 53, -15, 1.88) +
    city +
    at(halo + radial(line('M-2 -12H2'), 8), 11, 5, 2.3) +
    at(leaf, 74, 0, 0.6)
} satisfies DocumentArt
