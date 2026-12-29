import { at, band, bird, dot, fire, house, line, mirror, peaks, ring, spiral } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ffac56',
  accent: '#70dcff',
  paper: '#101929',
  motion: 'charge',
  duration: 780,
  rule: 'storm',
  base: mirror(line('M36 3Q17 5 4 -6M29 -6L9 4')),
  detail: dot(0, 0, 11) + at(spiral, 0, 0, 0.9) + at(band, 0, 0, 0.55),
  border: 'blaze',
  corner: at(fire, 4, 0),
  tab: 'soft',
  mark: mirror(dot(7, 0, 3)) + ring(4),
  end: ends.split,
  seal: spiral,
  scene:
    dot(26, -7, 24, 'currentColor') +
    peaks +
    at(house, 55, 22, 1.38) +
    at(house, 14, 26) +
    at(bird, 49, -21, 0.58)
} satisfies DocumentArt
