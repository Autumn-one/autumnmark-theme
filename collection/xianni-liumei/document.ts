import { accent, at, bow, eye, fade, feather, gate, lake, line, radial } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#74e5d1',
  accent: '#f5cd8d',
  paper: '#0c1722',
  motion: 'focus',
  duration: 1600,
  rule: 'twin',
  base: at(eye, -9, 1, 0.85) + at(feather, 20, 0, 1.12, -18),
  detail: fade(at(eye, 3, 0, 0.87), 0.72),
  border: 'fan',
  corner: radial(line('M0 -3Q5 -6 0 -10'), 9),
  tab: 'wing',
  mark: at(eye, 0, 0, 0.67),
  end: ends.double,
  seal: bow + line('M1 1L-4 11M1 1L5 10', accent),
  scene:
    lake +
    at(gate, 24, -9, 1.83) +
    fade(at(gate, 24, 20, 1.1, 180), 0.38) +
    at(feather, 65, -2, 2, -24)
} satisfies DocumentArt
