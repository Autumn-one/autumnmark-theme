import { at, bird, dot, fan, feather, hills, line, points, ring } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff716e',
  accent: '#f8c2b9',
  paper: '#0d0c10',
  motion: 'drift',
  duration: 1480,
  rule: 'ink',
  base: fan + ring(11),
  detail: at(feather, 19, -5, 0.64) + at(feather, 29, 3, 0.43, 57) + at(feather, 13, 7, 0.34),
  border: 'flare',
  corner: line('M-16 9Q-4 -10 16 -6M-9 10Q7 -5 17 -2'),
  tab: 'wing',
  mark: feather,
  end: ends.arc,
  seal: points(2, 8, 3) + line('M-8 5Q0 10 8 5'),
  scene:
    dot(31, -7, 24) +
    hills +
    line('M-93 -15Q36 21 99 -16M67 -36V42M56 -22H78', 'currentColor', 2) +
    at(bird, 26, -11, 1.35, 36) +
    at(feather, 29, -7, 0.85, -48)
} satisfies DocumentArt
