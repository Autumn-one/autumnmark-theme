import { accent, at, book, dot, light, line, mirror, ring, seal, spiral, vase, windowFrame } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#93e7e0',
  accent: '#f5d39b',
  paper: '#0a1928',
  motion: 'appear',
  duration: 1820,
  rule: 'twin',
  base: line('M-21 -6H20V6H-21ZM-16 -7V7M14 -7V7M21 1Q27 1 27 10') + dot(27, 10),
  detail: line('M-12 -2Q-8 6 -4 -2Q0 6 4 -2Q8 6 12 -2', accent, 2),
  border: 'seal',
  corner: mirror(line('M8 -9V9M12 -9V9', accent)),
  tab: 'frame',
  mark: ring(3, 0, -4) + line('M0 -1V10M-3 8L0 4 3 8'),
  end: ends.dots,
  seal: seal + at(spiral, 0, 0, 0.65),
  scene:
    windowFrame +
    line('M-70 24H95', 'currentColor', 3) +
    at(light, 46, 6, 1.55) +
    at(book, 1, 16) +
    at(vase, 76, 16, 0.7)
} satisfies DocumentArt
