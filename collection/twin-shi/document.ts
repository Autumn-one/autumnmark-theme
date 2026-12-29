import { at, bolt, clouds, eye, fill, mirror, shard, star, wing } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ffba45',
  accent: '#69e6ff',
  paper: '#111822',
  motion: 'flash',
  duration: 700,
  rule: 'storm',
  base: at(wing, -5, -2, 1.24, 180) + at(eye, 22, 0, 0.66),
  detail: at(bolt, 13, 0, 0.63) + at(star, 1, 1),
  border: 'stair',
  corner: at(shard, 0, 1, 0.9),
  tab: 'step',
  mark: star,
  end: ends.fold,
  seal: at(shard, -6, 0, 0.7) + at(eye, 4, 0, 0.42),
  scene:
    clouds +
    at(mirror(fill('M18 0H62L53 22 33 38ZM21 -7H57V-2H21Z')), 9, -6) +
    at(shard, 8, 24, 0.56, 40) +
    at(shard, 63, -25, 0.81, 14)
} satisfies DocumentArt
