import { at, boat, bow, clouds, dot, fade, fill, helm, lake, leaf, mirror, ring, slash, wing } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ffba5c',
  accent: '#ff5075',
  paper: '#101320',
  motion: 'cut',
  duration: 880,
  rule: 'split',
  base: dot(2, 0, 7, 'currentColor') + dot(4, -2, 2),
  detail: mirror(fill('M3 7Q17 7 17 -4Q18 -11 30 -10Q26 -6 25 0Q21 11 3 7')),
  border: 'wire',
  corner: at(slash, -2, 2, 0.48),
  tab: 'wing',
  mark: at(leaf, -3, 2, 0.69) + fade(at(leaf, 4, -1, 0.68)),
  end: ends.dash,
  seal: ring(8) + at(bow, 0, -7, 0.52) + dot(0, 0, 4),
  scene: lake + clouds + at(boat, 43, 3, 1.85) + at(helm, 2, 17, 1.19) + at(wing, 2, 15, 1.54)
} satisfies DocumentArt
