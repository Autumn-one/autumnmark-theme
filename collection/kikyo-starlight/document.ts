import { accent, arrow, at, dot, feather, fill, line, pine, radial, sky, star } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#d8bbff',
  accent: '#97f3eb',
  paper: '#171a30',
  motion: 'rise',
  duration: 1840,
  rule: 'stars',
  base: arrow + line('M-16 -11Q-4 0 -16 11L-23 0Z', accent),
  detail: at(star, 5, -4, 0.77) + dot(19, -7),
  border: 'wire',
  corner: at(feather, 0, 0, 0.96),
  tab: 'slab',
  mark: at(star, -4, 1, 0.8) + dot(5, -3),
  end: ends.dots,
  seal: radial(fill('M0 0L-4 -6 0 -11 4 -6Z'), 5) + dot(0, 0, 3),
  scene:
    sky +
    at(pine, 59, 13, 2.83) +
    at(pine, 80, 19, 2) +
    at(pine, -3, 20, 1.5) +
    line('M-19 6L36 -22', accent) +
    at(star, -19, 6)
} satisfies DocumentArt
