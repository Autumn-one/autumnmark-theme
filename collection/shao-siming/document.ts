import { accent, at, drop, fill, gate, leaf, line, mirror, paper, points, repeat, steps, tree } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#684580',
  accent: '#167463',
  paper: '#fcfbf7',
  motion: 'turn',
  duration: 1100,
  rule: 'ink',
  base: line('M-35 2L-8 -1M10 0L33 -3', accent),
  detail: mirror(at(leaf, 7, -3, 0.85, 5) + at(leaf, 6, 6, 0.5, 88)),
  border: 'wire',
  corner: repeat(3, (i) => at(points(3, 7, 2), 0, i * 6 - 6)),
  tab: 'petal',
  mark: fill('M-10 -8L10 0 -10 8Z') + line('M-8 -4L6 1', paper),
  end: ends.leaf,
  seal: tree,
  scene:
    at(steps, 14, 12) + at(gate, 15, -8, 2) + at(leaf, 64, 9, 2.5, 18) + at(drop, 73, -12, 0.74)
} satisfies DocumentArt
