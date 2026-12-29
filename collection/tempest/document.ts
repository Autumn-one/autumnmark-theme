import { accent, at, band, butterfly, lake, line, paper, spiralWind, tree, vase } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#41a8a5',
  accent: '#ea6a51',
  paper: '#0d1e28',
  motion: 'drift',
  duration: 1580,
  rule: 'wave',
  base:
    line('M-36 -6Q-14 -7 -7 6M-29 3L-19 -3M-20 -3L-27 -9') +
    line('M36 -6Q14 -7 7 6M29 3L19 -3M20 -3L27 -9', accent),
  detail: at(vase, 0, 0, 0.96, 18) + line('M-4 0L2 5', paper),
  border: 'reed',
  corner: at(tree, 0, 0, 1, -35),
  tab: 'wing',
  mark: at(butterfly, 0, 0, 0.78),
  end: ends.ripple,
  seal: at(vase, 0, 0, 1, -18),
  scene:
    lake +
    at(spiralWind, 20, -23, 2) +
    at(tree, -2, 4, 1.82) +
    at(`<g color="${accent}">${tree}</g>`, 52, -5, 2.2) +
    at(band, 23, 19, 2.2)
} satisfies DocumentArt
