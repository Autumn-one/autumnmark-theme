import { accent, at, band, cliffs, dot, knot, lake, ring } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ffae54',
  accent: '#85b5ff',
  paper: '#071328',
  motion: 'close',
  duration: 1720,
  rule: 'wave',
  base: band,
  detail: ring(7, -5, 0, 'currentColor', 2) + ring(7, 5, 0, accent, 2),
  border: 'mist',
  corner: at(knot, 0, 0, 0.91),
  tab: 'capsule',
  mark: at(band, 0, 0, 0.37),
  end: ends.ripple,
  seal: ring(6, -4, 0) + ring(6, 4, 0, accent),
  scene: cliffs + dot(0, -6, 13, 'currentColor') + lake + at(knot, 0, 10, 1.6)
} satisfies DocumentArt
