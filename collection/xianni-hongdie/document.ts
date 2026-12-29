import { accent, at, dot, line, mirror, peaks, repeat, rose, snow, spiral, tower } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff8796',
  accent: '#91dffa',
  paper: '#0c1523',
  motion: 'sway',
  duration: 1310,
  rule: 'ink',
  base: mirror(line('M0 5L34 -4M17 1L20 -6M24 -1L29 4', accent)),
  detail: rose,
  border: 'current',
  corner: mirror(line('M0 4H14L11 -4', accent)),
  tab: 'blade',
  mark: at(rose, 0, 0, 0.82),
  end: ends.arc,
  seal: at(spiral, 0, 0, 0.83) + dot(6, -7),
  scene:
    snow +
    peaks +
    at(tower, 39, -6, 1.4) +
    repeat(5, (i) => dot(40 - i * 16, i * 6 + 9, i * 0.48 + 0.7))
} satisfies DocumentArt
