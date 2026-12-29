import { accent, arch, at, dot, feather, fill, gate, lake, line, mirror, ring, ripple, wing } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#bbccff',
  accent: '#ffdea2',
  paper: '#0d1224',
  motion: 'close',
  duration: 1440,
  rule: 'wave',
  base: line('M0 -10L-3 -3 2 2 -1 10', accent),
  detail: mirror(fill('M2 -11A11 11 0 0 1 2 11L4 2 1 -4Z')),
  border: 'tiles',
  corner: at(gate, 0, 0, 0.82),
  tab: 'arch',
  mark: ring(6, -4) + ring(6, 4, 0, accent) + dot(0, -6),
  end: ends.ripple,
  seal: at(mirror(wing), 0, 0, 0.51) + at(feather, 1, 5, 0.47),
  scene: dot(25, -13, 19) + at(arch, 16, 5) + lake + at(gate, 67, -7, 1.3) + at(ripple, 25, 22)
} satisfies DocumentArt
