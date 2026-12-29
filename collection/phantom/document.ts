import { accent, at, butterfly, crown, frame, knot, line, moon, repeat, ring, shard } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff779c',
  accent: '#c1a7ff',
  paper: '#100f20',
  motion: 'close',
  duration: 1500,
  rule: 'twin',
  base: at(knot, 0, 0, 1.62),
  detail: at(butterfly, 4, -2, 0.87),
  border: 'chess',
  corner: at(frame, 0, 0, 0.93),
  tab: 'step',
  mark: ring(8) + at(knot, 0, 0, 0.63),
  end: ends.rail,
  seal: at(shard, 0, 0) + line('M-9 0L8 -7M-8 5L8 -2M-5 9L8 3', accent),
  scene:
    at(moon, 47, -14, 2) +
    at(frame, 15, 1, 3.78) +
    repeat(6, (i) => line(`M16 6L${i * 34 - 73} 41`)) +
    line('M-12 15H40M-34 23H59M-53 32H85') +
    at(crown, 13, 1)
} satisfies DocumentArt
