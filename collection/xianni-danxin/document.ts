import { accent, at, clouds, dot, fill, fire, hills, light, line, mirror, radial, target, vase } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#87e2ce',
  accent: '#f3d59f',
  paper: '#071a24',
  motion: 'rise',
  duration: 1480,
  rule: 'wave',
  base: mirror(line('M6 0Q12 -9 23 -3L35 0M7 4Q12 11 30 5')) + at(vase, 0, 5, 0.72),
  detail: at(fire, 0, -5, 0.74),
  border: 'mist',
  corner: mirror(line('M2 8Q3 -5 16 -7M6 8Q7 -2 16 -3', accent)),
  tab: 'arch',
  mark: dot(0, 0, 6) + mirror(line('M5 1Q11 0 9 -5')),
  end: ends.ripple,
  seal: at(target, 0, 0, 0.72) + radial(line('M0 -6V-11'), 6),
  scene:
    hills +
    clouds +
    fill('M-18 38Q-7 -38 42 -28L90 8V40H68Q54 0 29 2Q11 4 3 38Z', 'currentColor', 0.6) +
    at(light, 20, 15, 0.66) +
    at(light, 49, 15, 0.66)
} satisfies DocumentArt
