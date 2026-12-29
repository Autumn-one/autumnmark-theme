import { accent, at, city, halo, line, mirror, points, radial, rain, repeat, target, tower } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#d6a4ff',
  accent: '#ff6069',
  paper: '#100e1c',
  motion: 'open',
  duration: 740,
  rule: 'split',
  base: target,
  detail:
    radial(line('M0 -6V-13', accent, 2.4), 6) + mirror(line('M19 -9Q27 0 19 9M26 -6Q32 0 26 6')),
  border: 'trigrams',
  corner: points(6, 5, 2),
  tab: 'facet',
  mark: points(3, 6, 2),
  end: points(6, 4),
  seal:
    repeat(4, (i) => line(`M${i * 5 - 7} -8v16`, 'currentColor', 2)) +
    line('M-10 3L10 -3', accent),
  scene: rain + at(halo, 22, 26, 5.5) + city + at(tower, 40, 2, 1.69)
} satisfies DocumentArt
