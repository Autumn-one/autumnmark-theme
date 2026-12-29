import { at, band, bow, cloud, fill, flag, gate, light, line, paper, ring, slash, steps } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#a52b24',
  accent: '#ad7427',
  paper: '#fffbf5',
  motion: 'flash',
  duration: 620,
  rule: 'split',
  base: band + fill('M-10 -8H10Q9 2 1 3V8H6V10H-6V8H-1V3Q-9 1 -10 -8'),
  detail: line('M4 -8L0 -4 3 -3 -1 2', paper, 1.5),
  border: 'silk',
  corner: at(bow, 0, 0),
  tab: 'fold',
  mark: at(slash, 0, 0, 0.43, -35),
  end: ends.knot,
  seal: ring(10) + at(cloud, 0, 0, 0.56),
  scene:
    at(steps, 11, 8, 1.36) +
    at(gate, 13, -9, 1.96) +
    at(flag, 63, -1, 2.4, 15) +
    at(light, -23, -13, 0.68, 38) +
    at(light, 42, -13, 0.68, 38)
} satisfies DocumentArt
