import { at, dot, fill, flower, lake, line, mirror, points, radial, rain, repeat, shard } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#256758',
  accent: '#ae382e',
  paper: '#fcfaf4',
  motion: 'open',
  duration: 1200,
  rule: 'ink',
  base: mirror(line('M5 5L21 2 34 -7M11 4L21 8')),
  detail: radial(fill('M0 1L-3 -6 0 -12 3 -6Z'), 5) + dot(0, 0, 3),
  border: 'bone',
  corner: at(shard, 0, 0, 0.77) + points(3, 10),
  tab: 'petal',
  mark: flower(5),
  end: ends.leaf,
  seal: at(points(2, 8, 2), 0, -6) + at(shard, 0, 4, 0.66),
  scene:
    rain +
    lake +
    repeat(6, (i) => line(`M${i * 6 + 35} -41q-30 ${i * 8 + 6} -5 ${40 + i * 5}`)) +
    at(shard, -8, 16, 2, 10),
  resetFern: true
} satisfies DocumentArt
