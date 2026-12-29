import { accent, at, dot, feather, light, line, mirror, moon, peaks, ring, seal, shard, slash, windowFrame, wing } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff9086',
  accent: '#e5d4ff',
  paper: '#130f1d',
  motion: 'sway',
  duration: 1190,
  rule: 'ink',
  base: ring(10, 0, 0, accent) + line('M-33 3L30 -3', accent),
  detail: at(feather, 1, 0, 1.37),
  border: 'silk',
  corner: at(slash, 0, 0, 0.52, -10) + dot(12, 3),
  tab: 'veil',
  mark: seal,
  end: ends.blade,
  seal: ring(10) + at(mirror(wing), 0, 0, 0.44) + at(shard, 0, 2, 0.55),
  scene: peaks + at(moon, 11, -14, 1.41) + windowFrame + at(light, 60, 5, 1.4)
} satisfies DocumentArt
