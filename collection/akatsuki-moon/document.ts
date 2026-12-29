import { accent, at, dot, fill, frame, line, moon, radial, ring, slash, target, windowFrame } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff6372',
  accent: '#8d9fca',
  paper: '#0d0f16',
  motion: 'turn',
  duration: 1120,
  rule: 'twin',
  base: ring(11) + dot(0, 0, 3, 'currentColor'),
  detail: radial(dot(0, -7, 2.4, 'currentColor') + line('M0 -9L5 -8'), 3),
  border: 'planks',
  corner: at(slash, 0, 0, 0.51, -18),
  tab: 'frame',
  mark: moon,
  end: ends.double,
  seal: at(frame, -2, -2, 0.7) + at(moon, 2, 2, 0.69),
  scene:
    windowFrame +
    at(moon, 36, -7, 2.3) +
    fill('M50 1L7 41H-61L21 -3Z', accent, 0.2) +
    at(target, 74, 17, 1.64)
} satisfies DocumentArt
