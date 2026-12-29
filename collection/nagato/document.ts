import { accent, at, city, drop, fade, fill, halo, line, points, rain, ripple } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#c4b5ff',
  accent: '#ff888a',
  paper: '#10131d',
  motion: 'ripple',
  duration: 1540,
  rule: 'wave',
  base: at(drop, 0, -5, 0.68),
  detail: at(ripple, 0, 2, 1.23) + at(ripple, 0, 3, 0.65),
  border: 'mist',
  corner: points(3, 7, 2.5),
  tab: 'arch',
  mark: drop,
  end: ends.ripple,
  seal: halo,
  scene:
    rain +
    fade(city, 0.6) +
    fill('M-10 0Q20 -42 50 0Z', accent) +
    line('M20 -24V22', 'currentColor', 2) +
    at(points(3, 14, 5), 19, 7) +
    at(points(3, 14, 6.5), 19, 20)
} satisfies DocumentArt
