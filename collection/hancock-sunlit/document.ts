import { at, band, bird, boat, clouds, heart, lake, line, mirror, repeat, ring, shard, sun } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#a9274c',
  accent: '#12736c',
  paper: '#fffcf6',
  motion: 'sway',
  duration: 1500,
  rule: 'wave',
  base: at(band, 0, 5) + at(sun, 0, -3, 0.94),
  detail: mirror(line('M4 7Q14 5 16 -4Q19 -12 23 -6L16 -3Q18 8 9 10', 'currentColor', 2.4)),
  border: 'wave',
  corner: repeat(3, (i) => at(shard, 10 * i - 10, i * 4 - 5, 0.49)),
  tab: 'soft',
  mark: at(heart, 0, -3, 0.72) + at(band, 0, 5, 0.4),
  end: ends.ripple,
  seal: ring(10) + at(sun, 0, 3, 0.73),
  scene: clouds + lake + at(boat, 27, -6, 1.9) + at(bird, -26, -15) + at(bird, 59, -20, 0.7)
} satisfies DocumentArt
