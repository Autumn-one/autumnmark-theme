import { accent, at, band, dot, fade, falls, fan, fill, lake, leaf, line, points, radial, ring, ripple } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#89e3c3',
  accent: '#fa614c',
  paper: '#071417',
  motion: 'cut',
  duration: 560,
  rule: 'wave',
  base: band + fade(at(fan, -17, -2, 0.63), 0.34),
  detail: radial(fill('M-2 0L0 -12 6 -6 2 -5 2 1Z'), 4) + dot(0, 0, 2),
  border: 'current',
  corner: line('M-16 -2H12M-8 2H17'),
  tab: 'petal',
  mark: line('M-10 4L9 0M-8 0L7 -4', 'currentColor', 2) + dot(-9, 1, 2),
  end: points(3, 4),
  seal: ring(10) + radial(fill('M0 -10L5 -4 -1 -1Z', accent), 4),
  scene: falls + lake + at(leaf, 15, 16, 1.16, 32) + at(ripple, 8, 23, 1.18)
} satisfies DocumentArt
