import { accent, arrow, at, bow, heart, lake, line, ring, spiral, windowFrame } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff82ab',
  accent: '#ffcc83',
  paper: '#1b111e',
  motion: 'fly',
  duration: 870,
  rule: 'blade',
  base: heart + at(bow, 0, 5, 1.1),
  detail: at(arrow, 1, 0, 1.25, -16),
  border: 'silk',
  corner: ring(10, 0, 0, accent, 2) + at(heart, 0, 0, 0.8),
  tab: 'arch',
  mark: at(arrow, 0, 0, 0.46, -29),
  end: ends.knot,
  seal: line('M-10 -4L0 -10 10 -4V8H-10ZM-10 -4L0 4 10 -4') + at(heart, 0, 2, 0.51),
  scene:
    lake +
    windowFrame +
    at(heart, 35, -13, 0.83) +
    at(spiral, 66, 15, 1.46) +
    line('M80 22Q92 -26 62 -20L57 -15', 'currentColor', 4)
} satisfies DocumentArt
