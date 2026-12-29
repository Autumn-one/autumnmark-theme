import { at, bolt, chain, dot, drop, fade, points, rain, shard } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#79e4c8',
  accent: '#f1c783',
  paper: '#0e131d',
  motion: 'flash',
  duration: 820,
  rule: 'storm',
  base: chain + points(3, 9, 2.6),
  detail: fade(dot(25, 0, 3), 0.68) + at(bolt, 11, -5, 0.88),
  border: 'links',
  corner: at(bolt, 0, 0, 0.6),
  tab: 'frame',
  mark: drop + dot(0, 2, 3),
  end: points(4, 4),
  seal: at(points(3, 6, 2.4), 0, -3, 1, 90) + fade(dot(0, 9, 2.4), 0.41),
  scene:
    rain +
    at(shard, -6, -9, 1.57, 57) +
    at(shard, 59, 18, 1.9, -40) +
    at(points(3, 14, 5), 23, 3) +
    fade(dot(52, 0, 5)) +
    at(bolt, 38, -16, 2)
} satisfies DocumentArt
