import { accent, at, fill, flag, line, peaks, radial, ring, shard, snow, wall } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#1367a2',
  accent: '#a43952',
  paper: '#f7fbff',
  motion: 'tick',
  duration: 660,
  rule: 'ticks',
  base: ring(11) + radial(line('M0 -9V-12'), 12),
  detail: line('M-1 8L0 0 7 -6', accent, 2) + at(shard, -4, -1, 0.67, 29),
  border: 'thread',
  corner: line('M-12 -4H12M-12 3H12', 'currentColor', 3) + line('M-12 0H12', accent),
  tab: 'facet',
  mark: fill('M-8 6L0 -9 8 6Z'),
  end: ends.rail,
  seal: radial(fill('M0 0L-3 -4 0 -11 3 -4Z'), 4),
  scene: peaks + snow + at(wall, 24, 13) + at(flag, 38, -10, 1.5) + at(shard, 73, 7, 2.55)
} satisfies DocumentArt
