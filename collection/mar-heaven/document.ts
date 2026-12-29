import { at, chain, chainLink, dot, fill, gate, hills, line, mirror, points, ring, spiral, star, tower } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#285a9f',
  accent: '#b6802e',
  paper: '#fffcf3',
  motion: 'bounce',
  duration: 1080,
  rule: 'split',
  base: mirror(line('M5 11V-8L17 -11V10ZM22 -6H31')),
  detail: at(chain, -13, 0, 0.68) + dot(2, 0, 8) + ring(5, 2),
  border: 'seal',
  corner: at(chainLink, 0, 1, 0.9),
  tab: 'arch',
  mark: star + ring(5),
  end: points(8, 4),
  seal: ring(10) + mirror(fill('M0 1Q-4 -3 -9 3L-7 5 -1 4Z')) + dot(0, -4, 2),
  scene:
    hills +
    at(gate, 26, -6, 2.22) +
    at(tower, 67, -3, 1.32) +
    at(spiral, 8, 22, 1.38) +
    at(star, 55, -15)
} satisfies DocumentArt
