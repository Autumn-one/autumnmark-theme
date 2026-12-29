import { accent, at, fill, flower, helm, line, paper, peaks, pine, points, repeat, ring, shard, vase } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#93dacc',
  accent: '#f1cea0',
  paper: '#0b151b',
  motion: 'open',
  duration: 1720,
  rule: 'stars',
  base: ring(11, 0, 0, accent, 2) + points(5, 13, 1),
  detail: at(flower(8), 0, 0, 0.88),
  border: 'wire',
  corner: vase,
  tab: 'bound',
  mark: at(shard, 0, 0, 1, -23) + line('M-3 -3L8 1', accent),
  end: ends.leaf,
  seal: helm + line('M-4 4Q1 -2 4 4', accent),
  scene:
    repeat(9, (i) => at(pine, i * 19 - 65, (i % 2) * 5 + 7, 0.96 + (i % 3) * 0.38)) +
    peaks +
    fill('M14 38L23 -35 28 38Z', paper, 0.86)
} satisfies DocumentArt
