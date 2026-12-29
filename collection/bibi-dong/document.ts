import { accent, at, crown, dot, gate, line, mirror, moon, radial, ring, shard, steps, windowFrame } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#d5b6ff',
  accent: '#ffcf88',
  paper: '#14111f',
  motion: 'close',
  duration: 1090,
  rule: 'twin',
  base: mirror(line('M-35 -9L0 9 -33 0M-32 10L-2 -7M-21 -3L-12 4 -14 -2')),
  detail: mirror(at(radial(line('M0 -1V-7'), 8) + dot(0, 0, 4), 8, 0, 1, 26)),
  border: 'wire',
  corner: at(radial(line('M0 -3V-11'), 8) + ring(6), 0, 0),
  tab: 'peak',
  mark: mirror(at(shard, 5, 0, 0.58)),
  end: ends.arc,
  seal: at(crown, 0, -4, 0.7) + line('M0 0V11', accent, 2),
  scene:
    windowFrame +
    at(steps, 23, 11) +
    at(gate, 23, -11, 2.2) +
    at(mirror(at(moon, 27, 0, 1.5)), 23, -5)
} satisfies DocumentArt
