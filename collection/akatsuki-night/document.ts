import { at, bird, cloud, dot, fill, rain } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff7d80',
  accent: '#c8b3be',
  paper: '#15151e',
  motion: 'fly',
  duration: 1160,
  rule: 'dash',
  base: at(cloud, -6, 3, 1.1),
  detail: at(bird, 10, -6, 0.78) + at(bird, 24, 2, 0.46),
  border: 'rain',
  corner: at(rain, 0, 0, 0.19),
  tab: 'veil',
  mark: at(cloud, 0, 0, 0.73),
  end: ends.dash,
  seal: at(cloud, 0, -2, 0.81) + dot(0, 8),
  scene:
    rain +
    fill('M-90 41L22 15 66 -10 99 -2V9L65 1 44 18 74 40Z', 'currentColor', 0.46) +
    at(bird, 5, -15) +
    at(bird, 32, -21, 0.54) +
    at(bird, -33, -3, 0.7)
} satisfies DocumentArt
