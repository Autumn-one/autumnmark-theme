import { accent, arrow, at, bird, bolt, dot, fill, lake, line, ring, tree } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#e9bc84',
  accent: '#96dadf',
  paper: '#11191c',
  motion: 'fly',
  duration: 1460,
  rule: 'split',
  base: ring(6, -16) + line('M-10 0H17V5H11M5 0V6', 'currentColor', 3),
  detail: line('M17 1L27 -4 31 -10M25 -3L34 -2M17 1L32 7', accent),
  border: 'fracture',
  corner: at(bolt, 1, -1, 0.6),
  tab: 'step',
  mark: at(arrow, 0, 0, 0.48),
  end: ends.blade,
  seal: ring(9) + dot(0, -3, 3, 'currentColor') + fill('M0 -4L4 7H-4Z'),
  scene: lake + at(tree, 24, -3, 3.9) + at(bird, -24, -16, 0.79) + at(bird, 69, -23, 0.67)
} satisfies DocumentArt
