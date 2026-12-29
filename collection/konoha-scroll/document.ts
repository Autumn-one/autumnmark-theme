import { at, bell, bow, fill, hills, knot, line, pine, points, repeat, seal } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#9c3917',
  accent: '#987339',
  paper: '#fdf8ee',
  motion: 'sway',
  duration: 800,
  rule: 'crease',
  base: line('M-35 -5Q0 -1 35 -5') + at(bow, 17, -5, 0.54),
  detail: at(bell, -13, 2, 0.75, 12) + at(bell, 2, 3, 0.75, -12),
  border: 'seal',
  corner: points(3, 8, 3),
  tab: 'bound',
  mark: line('M-6 -8H6V8H-6ZM-10 -8H10M-10 8H10'),
  end: ends.knot,
  seal: seal + at(bow, 0, 1, 0.74),
  scene:
    hills +
    at(pine, -17, 0, 2) +
    repeat(3, (i) => fill(`M${i * 22 + 6} 29v-39h13v39Z`)) +
    at(knot, 34, 4, 0.72)
} satisfies DocumentArt
