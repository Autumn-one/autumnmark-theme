import { at, clouds, dot, drop, flower, hills, leaf, vase } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#147874',
  accent: '#b34e52',
  paper: '#fafcf9',
  motion: 'fall',
  duration: 1350,
  rule: 'ink',
  base: at(leaf, -17, -3, 1.04, 62) + at(vase, 12, 2, 0.98, -20),
  detail: at(drop, -2, 0, 0.56) + dot(1, 6, 1),
  border: 'reed',
  corner: at(leaf, -4, -2, 0.96) + at(leaf, 8, 4, 0.55),
  tab: 'petal',
  mark: at(leaf, 0, 0, 0.85) + dot(6, 6, 2.6),
  end: ends.leaf,
  seal: flower(6),
  scene:
    clouds +
    hills +
    at(leaf, 45, -17, 2.45, 81) +
    at(leaf, 76, -8, 2, -12) +
    at(vase, 18, 14, 1.4) +
    at(flower(), 65, 20)
} satisfies DocumentArt
