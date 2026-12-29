import { accent, at, city, fill, line, mirror, radial, rain, shard, wing } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#b6caff',
  accent: '#ffa38e',
  paper: '#0e1726',
  motion: 'close',
  duration: 1220,
  rule: 'crease',
  base: line('M-36 3L-21 -1 -12 5M10 6L27 -4 36 0'),
  detail: mirror(fill('M0 2L16 -10 10 3 4 9Z') + line('M1 2L10 3 15 -9M5 8L8 -3', accent)),
  border: 'thread',
  corner: line('M-10 -8H9V5H-10ZM-6 -5H13V9H-6Z'),
  tab: 'fold',
  mark: fill('M-9 -9H9V9Z', accent) + line('M-9 -9V9H9'),
  end: ends.dash,
  seal: radial(fill('M0 0L-2 -10 6 -7Z'), 6),
  scene:
    rain +
    city +
    at(mirror(wing), 20, -5, 3.2) +
    at(shard, 77, -23, 0.58, 25) +
    at(shard, 69, 3, 0.7, 54)
} satisfies DocumentArt
