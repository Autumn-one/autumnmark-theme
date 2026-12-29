import { accent, at, chainLink, dot, fill, frame, halo, hills, line, points, radial, tree } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff7468',
  accent: '#dbac80',
  paper: '#151315',
  motion: 'sink',
  duration: 1360,
  rule: 'split',
  base: line('M-36 5L-14 4 -9 10 -6 6 5 7 12 3 33 6M-3 7L-7 12'),
  detail:
    dot(-4, -4, 7, 'currentColor') + dot(7, -8, 3.4) + line('M-12 -10L-15 -6M6 -2L10 -5', accent),
  border: 'rivets',
  corner: at(frame, 0, 0),
  tab: 'slab',
  mark: points(3, 7, 2.4),
  end: ends.split,
  seal:
    at(fill('M0 -10C-10 -10 -8 -2 -4 0Q-11 8 0 10Q11 8 4 0C8 -2 10 -10 0 -10'), -2, 0) +
    at(chainLink, 6, 3, 0.49, -68),
  scene: at(halo + radial(dot(0, -9, 0.7), 9), 26, -8, 3.2) + hills + at(tree, 60, 7, 3.12)
} satisfies DocumentArt
