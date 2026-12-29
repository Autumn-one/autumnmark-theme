import { accent, at, city, drop, eye, halo, line, mirror, repeat, ring, sky, star } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#89d2ff',
  accent: '#bda3ff',
  paper: '#0b101c',
  motion: 'focus',
  duration: 1230,
  rule: 'orbit',
  base: at(drop, 0, 0, 0.52),
  detail: mirror(repeat(4, (i) => line(`M${i * i * 2 + 9} -9q-5 9 0 18`))),
  border: 'scale',
  corner: repeat(5, (i) => line(`M${15 - 2 ** i * 1.86} -6v12`)),
  tab: 'veil',
  mark: eye,
  end: ends.lightning,
  seal: ring(10) + at(star, 0, 0, 0.87),
  scene: sky + city + at(halo, 22, -10, 2.59) + line('M-16 8L25 -3 13 -15 65 -35', accent, 3)
} satisfies DocumentArt
