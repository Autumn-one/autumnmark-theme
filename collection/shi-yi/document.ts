import { accent, at, clouds, eye, gate, line, mirror, points, star, steps } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#75e5ce',
  accent: '#e9be78',
  paper: '#061419',
  motion: 'open',
  duration: 910,
  rule: 'twin',
  base: at(star, 0, 0, 1.28),
  detail: mirror(line('M9 10V-10L19 -6V9ZM15 6V-5M24 -5H34', 'currentColor', 1.8)),
  border: 'stair',
  corner: at(steps, 0, -3, 0.26),
  tab: 'slab',
  mark: mirror(line('M7 -10V10M10 -9V9', accent, 2)),
  end: points(9, 4),
  seal: mirror(line('M2 10L5 -5 10 -9M5 -3L2 -9', 'currentColor', 2)),
  scene: clouds + at(steps, 28, 11) + at(gate, 28, -9, 2) + at(eye, 28, -5, 0.84)
} satisfies DocumentArt
