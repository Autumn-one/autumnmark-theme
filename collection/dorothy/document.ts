import { accent, at, chainLink, clouds, dot, fill, line, mirror, moon, shard, spiralWind, star, tower } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff96bf',
  accent: '#a9beff',
  paper: '#101228',
  motion: 'fly',
  duration: 1020,
  rule: 'stars',
  base: spiralWind + at(star, 21, -4, 0.65),
  detail: line('M-19 5L25 -8', 'currentColor', 2) + fill('M-11 2L-21 0 -28 9 -17 10Z', accent),
  border: 'zip',
  corner: at(chainLink, 9, 2, 0.83, -64),
  tab: 'fold',
  mark: at(chainLink, 0, 0, 1.07, -58),
  end: ends.dots,
  seal: mirror(fill('M0 -7Q11 -10 10 5L7 8 4 2 0 5Z')) + dot(0, 2, 3) + at(star, -5, -7, 0.42),
  scene:
    at(moon, 48, -11, 2.3) +
    clouds +
    at(tower, 7, -4, 1.96) +
    at(spiralWind, 32, 17, 2.17) +
    at(shard, 72, 8, 0.88, 37)
} satisfies DocumentArt
