import { at, band, bolt, fill, helm, hills, line, mirror, points, repeat, shard } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#77d6df',
  accent: '#c8a4ff',
  paper: '#0c161f',
  motion: 'cut',
  duration: 840,
  rule: 'wave',
  base: mirror(fill('M2 -9L10 -7 15 3 10 9 2 8Z')),
  detail: at(band, 0, 0, 1.09, -11),
  border: 'chess',
  corner: mirror(at(shard, 5, 1, 0.74)),
  tab: 'facet',
  mark: at(bolt, 0, 0, 0.52, -29),
  end: ends.leaf,
  seal: helm + line('M-4 -3L-8 -12M4 -3L8 -12'),
  scene:
    hills +
    repeat(8, (i) => at(points((i % 4) + 3, 5, 2.2), i * 18 - 45, -27, 1, 90)) +
    fill('M-20 12H68L79 25H-20Z') +
    at(points(6, 13, 2.2), 23, 17)
} satisfies DocumentArt
