import { at, butterfly, compass, dot, line, mirror, seal, shard, vase } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff6b81',
  accent: '#ffce92',
  paper: '#170f19',
  motion: 'close',
  duration: 1180,
  rule: 'twin',
  base: dot(0, 0, 4) + mirror(line('M13 3L26 -3 35 1')),
  detail: at(butterfly, 0, 0, 1.35),
  border: 'diamonds',
  corner: at(seal, 1, 0, 0.7, 45),
  tab: 'facet',
  mark: seal + dot(0, 0, 3),
  end: ends.fold,
  seal: compass + at(shard, 0, 0, 0.9, 50),
  scene:
    at(shard, 47, 1, 3.76) +
    at(shard, 68, 8, 2.5) +
    at(shard, 26, 11, 1.96) +
    at(vase, 0, 19, 1.39) +
    at(butterfly, 0, -14, 0.74) +
    at(butterfly, 76, -18, 0.66, 35)
} satisfies DocumentArt
