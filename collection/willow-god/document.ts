import { accent, at, bolt, dot, hills, leaf, line, points, repeat, ring, tree } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#90dfbe',
  accent: '#e5c37e',
  paper: '#0c1e1b',
  motion: 'sway',
  duration: 1780,
  rule: 'ink',
  base: line('M-34 -6Q-16 -6 3 2L31 -8M-20 -3L-23 -9', 'currentColor', 2),
  detail: repeat(3, (i) => at(leaf + dot(0, 0), i * 13 - 15, i === 1 ? 4 : 1, 0.75, 130)),
  border: 'reed',
  corner: at(tree, 0, 0, 0.81),
  tab: 'petal',
  mark: at(leaf, 0, 0, 0.97) + ring(3, 6, 6, accent),
  end: points(3, 4),
  seal: leaf + at(bolt, 0, 0, 0.42, -32),
  scene:
    hills +
    at(tree, 35, 1, 3.64) +
    repeat(
      6,
      (i) =>
        line(`M${i * 14 - 3} -18q-10 5 -7 ${(i % 3) * 9 + 17}`, accent) +
        ring(4, i * 14 - 10, (i % 3) * 9 + 3)
    )
} satisfies DocumentArt
