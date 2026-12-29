import { accent, at, bolt, falls, fire, frame, line, mirror, rain, spiral } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff945e',
  accent: '#96dbed',
  paper: '#0c1921',
  motion: 'cut',
  duration: 630,
  rule: 'storm',
  base: frame + mirror(line('M14 0H33')),
  detail: line('M-12 9L14 -10', accent, 2),
  border: 'armour',
  corner: at(fire, -10, 0, 0.76) + at(bolt, 7, 0, 0.44),
  tab: 'frame',
  mark: line('M-10 4L4 -5M-3 6L9 -2', accent, 2),
  end: ends.lightning,
  seal: at(frame, 0, 0, 0.78, 90) + line('M-10 7L10 -7', accent, 2),
  scene: falls + rain + at(spiral, -21, -6, 1.95) + at(bolt, 38, -8, 1.93, -13)
} satisfies DocumentArt
