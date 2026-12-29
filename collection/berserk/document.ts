import { accent, at, dot, fill, fire, frame, hills, line, ring, slash, star } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#dde6f5',
  accent: '#ff6947',
  paper: '#151314',
  motion: 'sink',
  duration: 1140,
  rule: 'blade',
  base: at(star, 24, -4, 0.58) + dot(32, 3),
  detail: fill('M-17 -5H21L30 1 21 5H-17ZM-32 -2H-17V2H-32Z') + line('M-17 -8V8', accent, 2),
  border: 'rivets',
  corner: at(frame, 1, 1, 0.78),
  tab: 'slab',
  mark: at(slash, 0, 0, 0.36) + dot(7, 2),
  end: ends.dash,
  seal: line('M0 -11V11L-7 3 6 -4 0 -10 -6 -4 7 3 0 11', accent, 1.9),
  scene:
    ring(21, 29, -8, accent, 3) +
    hills +
    fill('M-13 28L5 4 24 28ZM41 29L60 1 82 29Z') +
    at(fire, 33, 20, 0.94)
} satisfies DocumentArt
