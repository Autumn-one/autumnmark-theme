import { accent, at, band, cliffs, clouds, fill, line, paper, ripple } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#246956',
  accent: '#c66b30',
  paper: '#fcf4e2',
  motion: 'jump',
  duration: 1200,
  rule: 'split',
  base: at(ripple, -12, 0, 0.76) + at(ripple, 13, 1, 0.48) + at(ripple, 28, 2, 0.24),
  detail: fill('M-7 -5Q2 -11 9 -6Q7 -2 -7 -5Z', accent),
  border: 'split',
  corner: at(band, -1, 0, 0.53),
  tab: 'slab',
  mark: line('M-10 0H-3L0 -5M0 5L3 0H10', accent, 2),
  end: ends.split,
  seal: fill('M-10 1Q-8 -8 4 -6Q15 0 8 5Q-6 10 -10 1') + line('M-4 -7L1 0 -3 5', paper),
  scene: cliffs + clouds + at(ripple, -1, 33, 0.9)
} satisfies DocumentArt
