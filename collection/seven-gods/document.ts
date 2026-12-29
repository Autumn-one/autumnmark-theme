import { at, dot, fire, gate, mirror, points, repeat, seal, shard, wall, wing } from '../../src/documentBlocks/drawing'
import { broadsword as blade } from '../../src/documentBlocks/swords'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ffd989',
  accent: '#ef8244',
  paper: '#101d20',
  motion: 'fall',
  duration: 940,
  rule: 'blade',
  base: at(blade, 0, 3, 1.1, -14),
  detail: repeat(7, (i) => at(fire, i * 8 - 24, -6, 0.42, -21)),
  border: 'key',
  corner: points(7, 5),
  tab: 'shield',
  mark: at(mirror(wing), 0, 0, 0.5) + dot(0, 0),
  end: points(7, 4),
  seal: seal + at(shard, 0, 0, 0.45),
  scene:
    at(wall, 22, 15) +
    at(gate, 24, 1, 1.58) +
    repeat(7, (i) => at(fire, i * 19 - 37, -23, 0.75, -15)) +
    dot(24, 12, 3)
} satisfies DocumentArt
