import { accent, at, dot, fill, helm, line, points, repeat, shard } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#b44326',
  accent: '#cb8629',
  paper: '#fbf8ef',
  motion: 'close',
  duration: 920,
  rule: 'split',
  base: fill('M-34 6Q-14 -17 -3 1Q-11 -1 -10 7Z', accent),
  detail: fill('M0 6L8 -10 7 6 16 -6 14 7 25 -4 22 7Z'),
  border: 'stones',
  corner: at(shard, 10, 1, 0.8) + at(points(3), -5, -1, 1),
  tab: 'wing',
  mark: at(helm, -1, 0, 0.84) + dot(5, -4),
  end: ends.dots,
  seal:
    dot(0, -5, 5, 'currentColor') + dot(0, 4, 7, 'currentColor') + line('M-5 -1H5', accent, 2),
  scene:
    fill('M-93 28Q-11 -21 45 6L96 -14V44H-94Z', accent, 0.58) +
    repeat(8, (i) => at(shard, i * 16 - 30, 25 - i * 2, 1.3 + (i % 3), 13))
} satisfies DocumentArt
