import { accent, at, fade, flower, house, line, mirror, peaks, shard, steps } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#d3b7ff',
  accent: '#ffd598',
  paper: '#151321',
  motion: 'sway',
  duration: 1580,
  rule: 'orbit',
  base: line('M-34 -8Q2 10 34 -8M-19 -3V4M19 -3V4'),
  detail: at(shard, -19, 3, 0.84) + fade(at(shard, 19, 3, 0.84), 0.55),
  border: 'diamonds',
  corner: at(shard, 0, 0) + mirror(at(shard, 10, 0, 0.51)),
  tab: 'facet',
  mark: shard + line('M4 2L10 10M4 2L6 10', accent),
  end: ends.dots,
  seal: flower(7),
  scene: peaks + at(steps, 10, 20) + fade(at(shard, 42, 1, 3.9), 0.68) + at(house, 42, 5, 0.61)
} satisfies DocumentArt
