import { at, dot, feather, line, mirror, points, radial, ring, snow, steps, sun, wing } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#146980',
  accent: '#ad455c',
  paper: '#f9fcfd',
  motion: 'appear',
  duration: 1680,
  rule: 'ticks',
  base: ring(11) + radial(line('M0 -8V-13'), 7),
  detail: at(sun, 0, 0, 0.69),
  border: 'wire',
  corner: points(7, 4),
  tab: 'slab',
  mark: at(sun, 0, 5, 0.7),
  end: points(7, 4),
  seal: at(feather, 0, 0, 0.84, -28) + dot(0, 0),
  scene:
    dot(31, -11, 15, 'currentColor') + snow + at(steps, 20, 13) + at(mirror(wing), 22, 1, 3.34)
} satisfies DocumentArt
