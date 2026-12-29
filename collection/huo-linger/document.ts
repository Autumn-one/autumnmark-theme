import { accent, at, dot, feather, flower, hills, leaf, line, moon, petals, tree } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff985f',
  accent: '#ffda9e',
  paper: '#19131b',
  motion: 'fall',
  duration: 1630,
  rule: 'ink',
  base: at(flower(), 2, 0, 1.06) + line('M0 0L8 -11M0 0L11 -9', accent),
  detail: at(leaf, -14, -3, 0.58, 89) + dot(13, 6, 2),
  border: 'silk',
  corner: at(flower(), -5, 2, 0.93) + at(flower(), 9, -3, 0.64),
  tab: 'petal',
  mark: at(flower(), 0, 0) + line('M0 0L8 -8', accent),
  end: ends.leaf,
  seal: at(feather, 0, 0, 0.9, -18),
  scene:
    at(moon, -3, -13, 1.45) +
    hills +
    at(tree, 36, 5, 2.9) +
    at(flower(), 15, -18, 1.55) +
    at(flower(), 51, -23, 2.2) +
    at(flower(), 64, -7) +
    at(petals, 28, 26)
} satisfies DocumentArt
