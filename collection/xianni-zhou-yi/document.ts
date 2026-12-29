import { at, dot, drop, gate, hills, line, radial, rain, tower } from '../../src/documentBlocks/drawing'
import { jian as blade, swordSeal as sword } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#84ddd9',
  accent: '#ffb277',
  paper: '#0b1820',
  motion: 'fall',
  duration: 1570,
  rule: 'dash',
  base: at(blade, 0, 0, 1, 11) + line('M-11 -10L-13 -5M1 -10L-1 -4M14 -7L12 -2'),
  detail: at(drop, 26, 9, 0.4),
  border: 'rain',
  corner: at(gate, 0, 0, 0.92),
  tab: 'blade',
  mark: sword + dot(5, 6),
  end: ends.dash,
  seal: radial(line('M0 -4V-10'), 5) + sword,
  scene: rain + hills + at(tower, 35, -2, 1.87) + dot(35, -21, 3) + at(blade, -8, 4, 1.23, -58)
} satisfies DocumentArt
