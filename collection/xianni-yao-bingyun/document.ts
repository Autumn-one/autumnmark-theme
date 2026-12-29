import { accent, at, dot, feather, fill, flake, gate, line, mirror, peaks, seal, shard, snow } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#96e7ff',
  accent: '#ffc0d2',
  paper: '#0c1426',
  motion: 'cut',
  duration: 870,
  rule: 'split',
  base: mirror(line('M0 2L9 1 16 8 21 -1 34 3M16 8L20 13')),
  detail: at(feather, 0, -2, 1.26, -7),
  border: 'frost',
  corner: at(flake, 2, 0, 0.98),
  tab: 'wing',
  mark: feather + dot(-5, 6),
  end: ends.split,
  seal: at(seal, 0, 0, 0.9) + at(shard, 0, 0, 0.6),
  scene:
    snow +
    peaks +
    at(gate, 31, -2, 2) +
    fill('M29 0H33L51 40H-42Z', accent, 0.42) +
    at(feather, 68, 13, 1.34)
} satisfies DocumentArt
