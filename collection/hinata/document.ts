import { at, beams, city, dot, flower, house, line, points, sun } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#81559d',
  accent: '#ce7137',
  paper: '#fffdfa',
  motion: 'rise',
  duration: 1420,
  rule: 'orbit',
  base: at(sun, 4, -3, 0.72),
  detail: line('M-27 0Q-4 18 22 -3M-19 1Q-1 10 17 -1', 'currentColor', 2),
  border: 'mist',
  corner: sun,
  tab: 'soft',
  mark: at(sun, 0, 2, 0.73),
  end: ends.arc,
  seal: flower(9),
  scene:
    dot(25, 4, 20) + at(beams, 25, 4, 1.6) + city + at(house, -8, 21, 1.4) + at(points(2), 55, 31)
} satisfies DocumentArt
