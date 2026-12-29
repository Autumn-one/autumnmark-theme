import { at, crown, dot, gate, hills, points, radial, ring, rose, snow, tower } from '../../src/documentBlocks/drawing'
import { swordSeal as sword } from '../../src/documentBlocks/swords'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#1965a6',
  accent: '#a62644',
  paper: '#f8fbff',
  motion: 'open',
  duration: 1520,
  rule: 'stars',
  base: at(radial(dot(0, -11, 1.4), 5), 0, 0),
  detail: at(rose, 0, 0, 0.85) + points(2, 5, 1.7),
  border: 'frost',
  corner: points(5, 7),
  tab: 'peak',
  mark: crown + at(points(2), 0, 7),
  end: points(5, 4),
  seal: sword,
  scene:
    snow +
    at(ring(30) + radial(dot(0, -30, 2.5), 5), 29, -1) +
    at(gate, 29, 5, 2) +
    at(tower, 68, 10) +
    hills
} satisfies DocumentArt
