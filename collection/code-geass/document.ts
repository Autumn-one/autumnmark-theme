import { accent, at, bird, cross, feather, helm, line, shard, star, steps } from '../../src/documentBlocks/drawing'
import { swordSeal as sword } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#e5bf83',
  accent: '#f6536c',
  paper: '#15111e',
  motion: 'fall',
  duration: 1280,
  rule: 'blade',
  base: at(sword, 14, 0, 1, 32) + at(helm, 24, 4, 0.72),
  detail: at(cross, -7, 2, 1.23, -68) + line('M-20 -8L-24 6', 'currentColor', 3),
  border: 'wire',
  corner: line('M-11 6H11V-6H-11Z', accent),
  tab: 'facet',
  mark: at(bird, 0, 1, 0.84) + at(shard, 0, 3, 0.46),
  end: ends.dots,
  seal: at(cross, 0, -1, 0.97, 12) + line('M-7 9H6', accent),
  scene:
    at(steps, 23, 7, 1.48) +
    at(star, 23, -8, 2.65) +
    at(bird, 57, -17, 0.9) +
    at(bird, 77, -28, 0.49) +
    at(feather, 1, 2)
} satisfies DocumentArt
