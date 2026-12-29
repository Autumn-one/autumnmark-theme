import { accent, at, bow, dot, frame, hills, leaf, line, radial, ring, ripple, tree } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ac3923',
  accent: '#a75b9e',
  paper: '#fffaf1',
  motion: 'fall',
  duration: 1460,
  rule: 'orbit',
  base: at(ripple, 0, 2) + ring(7, 10, 0, accent) + dot(-22, 0),
  detail: at(radial(leaf, 5), -3, -3, 0.57, 13),
  border: 'braid',
  corner: at(bow, 0, 0, 0.87),
  tab: 'peak',
  mark: ring(9) + dot(1, -1, 6),
  end: ends.leaf,
  seal: line('M-4 -10L3 -5 -4 0 3 5 -2 10', 'currentColor', 3) + dot(6, 4, 3),
  scene:
    hills +
    at(tree, 54, -2, 3.7) +
    at(frame, 2, 18, 1.38) +
    at(leaf, 4, -13, 1.12) +
    at(leaf, -23, 1, 0.61)
} satisfies DocumentArt
