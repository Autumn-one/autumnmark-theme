import { accent, at, band, dot, fade, fan, fill, line, moon, ring, tree } from '../../src/documentBlocks/drawing'
import { jian as blade } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#d6afff',
  accent: '#ffce74',
  paper: '#100e18',
  motion: 'drift',
  duration: 1320,
  rule: 'wave',
  base: blade + fade(at(band, -1, 4), 0.35),
  detail: line('M-29 8C-4 -14 -6 15 12 -3Q22 -12 26 -3', 'currentColor', 2.6) + dot(25, -4, 1.7),
  border: 'scales',
  corner: line('M-15 -4Q-9 10 -3 -4Q3 10 9 -4'),
  tab: 'frame',
  mark: ring(8, 0, 0, accent) + fill('M0 -9L2 0 0 9 -2 0Z', accent),
  end: ends.ripple,
  seal: ring(10) + fan,
  scene:
    at(moon, 6, -16, 1.76) +
    at(tree, 66, 5, 3) +
    at(band, 10, 21, 2.1) +
    fade(at(band, 4, 26, 1.8))
} satisfies DocumentArt
