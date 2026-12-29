import { accent, at, band, crown, leaf, line, mirror, points, repeat, spiral, steps, tree, wing } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#f2c47e',
  accent: '#83e6cb',
  paper: '#08121f',
  motion: 'rise',
  duration: 1170,
  rule: 'wave',
  base: at(tree, 0, 0, 0.95) + at(leaf, 6, -5, 0.55),
  detail: at(band, 0, 0) + at(band, 4, -2, 0.89, 180),
  border: 'scales',
  corner: repeat(10, (i) => line(`M${i * 3 - 14} -4v8`)),
  tab: 'slab',
  mark: mirror(line('M2 6L9 2V-8L5 -1 2 2', accent, 2)),
  end: points(10, 4),
  seal: crown + at(points(5, 3, 0.68), 0, 5),
  scene:
    at(steps, 22, 15, 1.4) +
    at(tree, 15, -1, 1.57) +
    at(spiral, 38, -4, 3.17) +
    at(wing, 39, -13, 2)
} satisfies DocumentArt
