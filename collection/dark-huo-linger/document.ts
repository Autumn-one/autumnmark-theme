import { at, chainLink, city, dot, fade, feather, gate, knot, leaf, line, mirror, shard, wing } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ffb370',
  accent: '#b8aeba',
  paper: '#100f16',
  motion: 'close',
  duration: 940,
  rule: 'split',
  base: line('M-35 0H35', 'currentColor', 1.7) + at(leaf, 0, 3, 0.52, 83),
  detail: mirror(at(chainLink, 17, 0, 1.16, 37)),
  border: 'fracture',
  corner: at(feather, 5, -1),
  tab: 'facet',
  mark: mirror(at(shard, 5, 0, 0.62, 18)),
  end: ends.split,
  seal: at(knot, 0, 0, 0.68, 48) + at(knot, 0, 0, 0.68, -48),
  scene:
    fade(city, 0.48) +
    at(gate, 26, -2, 2) +
    at(wing, 28, -6, 2.78) +
    fade(at(wing, 22, -6, 2.5, 180), 0.42) +
    dot(12, 24, 1.8, 'currentColor')
} satisfies DocumentArt
