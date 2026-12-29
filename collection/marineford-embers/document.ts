import { accent, at, band, chainLink, dot, fill, fire, gate, hat, lake, line, points, steps } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#b8371e',
  accent: '#e45721',
  paper: '#fdfaf2',
  motion: 'fall',
  duration: 1550,
  rule: 'split',
  base:
    at(hat, 12, 1, 0.78, 12) +
    at(hat, -11, 1, 0.83, -8) +
    line('M-26 1L-29 -4M2 -1L5 -5', 'currentColor', 2),
  detail: dot(-6, -10, 2) + dot(28, -5) + dot(-25, 8) + at(fire, 0, 4, 0.56),
  border: 'ridge',
  corner: line('M-14 -6L-9 -3 -7 -6 7 3 10 -2 16 0'),
  tab: 'fold',
  mark: at(points(5, 4, 1.8), 0, 1),
  end: ends.dots,
  seal: at(chainLink, -5, 0, 0.82, -45) + at(chainLink, 5, 0, 0.82, -45),
  scene:
    lake +
    at(steps, 46, -12) +
    at(gate, 46, -22) +
    fill('M-51 3Q-20 18 8 3Q39 -13 38 8Q35 29 -31 19Z') +
    line('M-29 3V-16M-9 4V-29M10 4V-20M-35 -10H17', accent, 2) +
    fill('M-30 -16H-16V-1H-30ZM-10 -24H6V-5H-10ZM11 -17H23V-3H11Z') +
    at(band, 8, 25, 2.2)
} satisfies DocumentArt
