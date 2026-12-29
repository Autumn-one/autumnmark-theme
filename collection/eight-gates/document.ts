import { accent, at, bolt, dot, fill, fire, line, mirror, repeat, ring, ripple, spiralWind } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff684c',
  accent: '#ffcb89',
  paper: '#100e10',
  motion: 'cut',
  duration: 580,
  rule: 'storm',
  base: mirror(line('M35 7Q20 -5 5 4M34 4Q22 -5 12 0')),
  detail:
    fill('M-29 0Q-5 -14 10 -6L20 -9 17 -4 27 -1 22 5 16 0Q10 10 -5 9Q11 -2 -10 -4Z') +
    dot(17, -1),
  border: 'blaze',
  corner: repeat(8, (i) => line(`M${i * 4 - 16} 5l5 -10`, i === 7 ? accent : 'currentColor', 2)),
  tab: 'veil',
  mark: at(bolt, 0, 1, 0.48),
  end: ends.arc,
  seal: repeat(5, (i) => ring(i + 2, i * 3 - 6, 0)),
  scene: at(ripple, 17, 24, 3.2) + at(fire, 20, -9, 2.3) + at(spiralWind, 20, -2, 2)
} satisfies DocumentArt
