import { accent, at, dot, fill, hills, house, line, moon, paw, points, radial, tree, wing } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#80eac4',
  accent: '#ffcc79',
  paper: '#091b1e',
  motion: 'jump',
  duration: 960,
  rule: 'dash',
  base: at(fill('M-12 0H12Q7 14 -7 10Z') + line('M-12 0H12', accent, 2), -8, -1, 1, 21),
  detail:
    at(radial(fill('M-3 0L0 -10 3 0Z', accent), 15) + points(2, 6, 2), 10, -1) + dot(-23, 0, 2),
  border: 'planks',
  corner: points(3, 8),
  tab: 'soft',
  mark: paw,
  end: ends.dots,
  seal: moon + at(wing, -7, 0, 0.6),
  scene:
    hills +
    at(tree, 46, -1, 3.3) +
    at(house, 7, 17, 1.2) +
    at(house, 76, 23, 1.2) +
    at(paw, 29, 29, 0.5)
} satisfies DocumentArt
