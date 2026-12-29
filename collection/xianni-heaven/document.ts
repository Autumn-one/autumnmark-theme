import { accent, at, clouds, fire, hand, line, mirror, peaks, ring } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#2e5f82',
  accent: '#d89539',
  paper: '#fcfaf5',
  motion: 'bounce',
  duration: 1350,
  rule: 'orbit',
  base: at(fire, 0, 4, 0.65) + line('M-18 11Q0 -16 18 11'),
  detail: mirror(line('M5 -7L10 -12M11 -3L21 -12')) + line('M0 -8V-13'),
  border: 'mist',
  corner: line('M-16 4Q0 -6 16 4', accent),
  tab: 'arch',
  mark: fire,
  end: ends.arc,
  seal: ring(10) + at(fire, 0, 0, 0.65),
  scene: peaks + clouds + at(hand, 29, -13, 2.9, 169) + at(fire, 9, 24, 0.82)
} satisfies DocumentArt
