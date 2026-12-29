import { accent, at, bolt, cloud, fire, hills, line, mirror, ring } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff7156',
  accent: '#ffcd9e',
  paper: '#151214',
  motion: 'bounce',
  duration: 720,
  rule: 'storm',
  base: mirror(at(cloud, 20, 1, 0.83, 20)),
  detail:
    line('M-10 -7Q-3 -13 9 -8Q17 -4 3 0Q-16 5 -9 9Q-5 13 8 8', 'currentColor', 4) +
    at(bolt, 6, -1, 0.66),
  border: 'blaze',
  corner: at(fire, 0, 0, 0.87, 65),
  tab: 'soft',
  mark: at(bolt, 0, 0, 0.42, -21),
  end: ends.lightning,
  seal: ring(9, 0, 0, accent) + at(fire, 0, 0, 0.75),
  scene: hills + at(cloud, 37, -8, 2.36) + at(cloud, -7, 8, 1.1) + at(bolt, 35, 7, 2.85, -26)
} satisfies DocumentArt
