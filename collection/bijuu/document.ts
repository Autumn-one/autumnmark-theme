import { accent, at, dot, fill, lake, line, mirror, points, repeat, seal, spiral } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff964d',
  accent: '#c0a1ea',
  paper: '#161514',
  motion: 'charge',
  duration: 1340,
  rule: 'orbit',
  base: repeat(9, (i) => at(fill('M0 0Q-4 -9 1 -12Q0 -5 3 0Z'), 0, 2, 1, i * 23 - 92)),
  detail: dot(0, 3, 8) + at(spiral, 0, 3, 0.6),
  border: 'seal',
  corner: at(seal, 3, 0, 0.79, 20),
  tab: 'soft',
  mark: seal,
  end: points(9, 4),
  seal: at(spiral, 1, 0, 0.8) + line('M-9 -9V9H0'),
  scene:
    lake +
    mirror(repeat(4, (i) => line(`M${i * 11 + 9} -40V12`, 'currentColor', 5))) +
    at(points(9, 9), 0, -8) +
    fill('M0 -40L10 13 -10 13Z', accent, 0.48)
} satisfies DocumentArt
