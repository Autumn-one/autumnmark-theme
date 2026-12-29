import { accent, at, bolt, cliffs, crown, gate, line, mirror, shard, spiral } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff7a9e',
  accent: '#ffce81',
  paper: '#170f19',
  motion: 'rise',
  duration: 1090,
  rule: 'split',
  base: mirror(line('M33 5Q24 10 17 -3Q14 -11 10 -5L16 -3Q21 10 4 8', 'currentColor', 2.1)),
  detail: crown,
  border: 'scales',
  corner: at(shard, 0, 0, 0.71, 34),
  tab: 'wing',
  mark: at(bolt, 0, 0, 0.44) + at(crown, 0, -4, 0.54),
  end: ends.split,
  seal: at(spiral, 0, -2, 0.69) + line('M7 -2Q9 11 -2 10', accent, 2),
  scene:
    cliffs +
    at(gate, 4, -21, 1.63) +
    at(mirror(line('M9 27Q36 12 27 -7Q21 -23 34 -25L41 -22', 'currentColor', 3)), 6, 4)
} satisfies DocumentArt
