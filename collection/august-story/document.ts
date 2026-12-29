import { accent, at, butterfly, dot, fill, frame, hat, hills, line, paper, points, repeat, snow } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#095dc5',
  accent: '#dc8720',
  paper: '#f8fcff',
  motion: 'drift',
  duration: 1330,
  rule: 'dash',
  base: line('M-31 0H-22V4H-17M14 -1H22V-6H27') + at(butterfly, 23, 5, 0.45),
  detail: at(hat, -2, -2, 1, -13),
  border: 'film',
  corner: points(8, 4),
  tab: 'step',
  mark: at(frame, 0, 0, 0.74) + dot(0, 0, 3),
  end: ends.dash,
  seal: at(frame, 0, 0, 0.78) + line('M6 -5V-10') + dot(1, 0, 3),
  scene:
    snow +
    hills +
    line('M-80 -34Q-7 16 95 -34M-70 -36Q-7 2 95 -38', accent, 3) +
    fill('M0 1H56L63 19H0Z') +
    repeat(4, (i) => fill(`M${i * 13 + 4} 5h9v8h-9Z`, paper)) +
    at(points(2, 37, 5), 30, 20)
} satisfies DocumentArt
