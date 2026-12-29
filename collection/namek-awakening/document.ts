import { at, bolt, dot, fire, hills, lake, mirror, points, radial, ring, ripple, shard } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#c5680d',
  accent: '#1376b7',
  paper: '#fbfdf3',
  motion: 'rise',
  duration: 770,
  rule: 'storm',
  base: ripple + mirror(at(shard, 20, -3, 0.36, 63)),
  detail: at(fire, 0, -2, 1.03) + mirror(dot(15, -8, 1.5)),
  border: 'fracture',
  corner: at(bolt, 0, 0, 0.7),
  tab: 'peak',
  mark: at(bolt, 0, 0, 0.49, -41),
  end: points(7, 4),
  seal: ring(10) + radial(dot(0, -4, 2), 4),
  scene:
    lake +
    hills +
    at(fire, 33, -4, 3.1) +
    at(shard, -11, -8, 0.94, 53) +
    at(shard, 76, -24, 0.71, 34)
} satisfies DocumentArt
