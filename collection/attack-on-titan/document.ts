import { accent, at, dot, helm, hills, line, mirror, pine, points, wall, wing } from '../../src/documentBlocks/drawing'
import { scoutBlade as blade } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#28614e',
  accent: '#926c37',
  paper: '#f8f5e8',
  motion: 'open',
  duration: 1070,
  rule: 'dash',
  base: line('M-36 7L0 0 36 7M-36 -6L0 5 36 -6', accent),
  detail: mirror(wing),
  border: 'wire',
  corner: at(points(5, 6), 0, 0, 1, -19),
  tab: 'shield',
  mark: at(blade, 0, 0, 0.46, 39) + at(blade, 0, 0, 0.46, -39),
  end: ends.split,
  seal: helm + at(mirror(wing), 0, 0, 0.57),
  scene:
    dot(10, -6, 20) +
    hills +
    at(pine, 36, 1, 1.54) +
    at(pine, 49, -1, 2) +
    at(wall, 84, 6, 1.23) +
    line('M-64 41L10 16L0 8', 'currentColor', 3)
} satisfies DocumentArt
