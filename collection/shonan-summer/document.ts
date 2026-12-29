import { accent, at, bird, dot, fill, frame, lake, line, paper, repeat, ring } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#b92e28',
  accent: '#719836',
  paper: '#fffdf8',
  motion: 'jump',
  duration: 860,
  rule: 'dash',
  base: line('M-35 6Q-12 -20 15 0M10 1H28L23 10H14ZM28 2V-11'),
  detail: dot(3, -4, 6, 'currentColor') + line('M-2 -4H8M3 -9V1', paper),
  border: 'planks',
  corner: at(frame, 0, 0, 0.9) + line('M0 -7V7'),
  tab: 'shield',
  mark: line('M-10 -6L0 5 10 -6M-9 -1L0 9 9 -1', accent, 2),
  end: ends.double,
  seal: ring(6, -4, 2) + line('M0 -2L8 -8 10 -5 2 3'),
  scene:
    lake +
    line('M-13 -28L90 -17M54 -26V30M42 -13H62V-1H42Z') +
    fill('M-39 -6H27V14H-39Z', accent) +
    repeat(5, (i) => fill(`M${i * 12 - 34} -3h8v8h-8Z`, paper)) +
    at(bird, 22, -25, 0.58)
} satisfies DocumentArt
