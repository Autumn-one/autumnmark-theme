import { accent, at, bolt, clouds, dot, fade, fill, gate, line, mirror, points, ring, shard } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#7ce3df',
  accent: '#ebc58a',
  paper: '#09131e',
  motion: 'focus',
  duration: 1190,
  rule: 'crease',
  base: mirror(line('M0 -9Q10 -10 24 0Q11 10 0 9')),
  detail: ring(7, -3) + ring(5, 4, 1, accent) + dot(-4, 0) + dot(4, 1, 2, 'currentColor'),
  border: 'fracture',
  corner: at(bolt, 0, 0, 0.7, -22),
  tab: 'arch',
  mark: points(2, 8, 3),
  end: ends.split,
  seal: ring(8, -3) + ring(7, 4, 1, accent),
  scene:
    clouds +
    fade(at(gate, 35, -7, 1.91)) +
    at(gate, 28, -6, 1.91) +
    fill('M-8 14H63L41 30 27 23 8 39Z') +
    at(shard, 72, 22, 0.94)
} satisfies DocumentArt
