import { accent, at, eye, fade, fork, frame, line, mirror, repeat, ring } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff7693',
  accent: '#ffd291',
  paper: '#160f19',
  motion: 'focus',
  duration: 980,
  rule: 'split',
  base: ring(10, -10, 1, 'currentColor', 3) + fade(ring(9, 21, -3, accent)),
  detail: ring(9, 13, -1, accent, 3) + at(eye, 0, 0, 0.55),
  border: 'wire',
  corner: mirror(line('M-4 -9L-14 8', 'currentColor', 3)),
  tab: 'frame',
  mark: line('M-3 -10L4 -2 -4 2 2 9', accent, 2),
  end: ends.dash,
  seal: fork,
  scene:
    repeat(4, (i) => at(frame, 26, 1, i + 0.7, i * 7)) +
    at(ring(8) + ring(4), 68, -7, 2.25) +
    at(ring(8), -19, 1, 1.94)
} satisfies DocumentArt
