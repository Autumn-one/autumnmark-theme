import { accent, at, bolt, dot, fill, gate, line, shard, tree, wall } from '../../src/documentBlocks/drawing'
import { broadsword as blade } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff897b',
  accent: '#ce9c70',
  paper: '#171416',
  motion: 'sink',
  duration: 900,
  rule: 'split',
  base: at(wall, 0, 6, 0.41),
  detail: at(blade, -1, -3, 0.82, 9) + at(bolt, 1, -3, 0.82, -4),
  border: 'wall',
  corner: at(tree, 0, 0, 0.83, 46),
  tab: 'slab',
  mark: at(shard, -2, 0, 0.9, 35),
  end: ends.split,
  seal: tree + line('M-5 5L6 1', accent),
  scene:
    dot(23, -10, 25, 'currentColor') +
    at(wall, 30, 3) +
    at(gate, 20, -14) +
    fill('M-40 40L17 14 22 14 1 40', accent, 0.6)
} satisfies DocumentArt
