import { accent, at, book, dot, fill, knot, line, paper, ring, tree, windowFrame } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#146368',
  accent: '#ab422e',
  paper: '#faf8f2',
  motion: 'focus',
  duration: 1310,
  rule: 'wave',
  base: line('M-34 2C-9 -14 -6 12 14 3L30 -6M-31 8Q0 -10 32 4', accent) + ring(8),
  detail: dot(0, 0, 5, 'currentColor') + dot(-2, -1, 1.6, paper),
  border: 'current',
  corner: at(tree, 0, 0, 0.84, 57),
  tab: 'petal',
  mark: dot(-4, 0, 4) + dot(4, 0, 4, 'currentColor'),
  end: ends.still,
  seal: at(knot, 0, 0, 0.74, 55) + at(knot, 0, 0, 0.71, -55),
  scene:
    windowFrame +
    at(book, 19, 19, 1.53) +
    line('M-42 30H97M69 29V-11H51', accent, 3) +
    fill('M50 -20L35 -3H63Z') +
    line('M-34 28Q-15 -16 23 17', 'currentColor', 3)
} satisfies DocumentArt
