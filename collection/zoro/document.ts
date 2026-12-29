import { accent, at, hills, line, moon, repeat, ring, shard } from '../../src/documentBlocks/drawing'
import { katana as blade } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#76ebbc',
  accent: '#f9d692',
  paper: '#0b1716',
  motion: 'cut',
  duration: 570,
  rule: 'blade',
  base: at(blade, 0, 0) + at(blade, 2, 1, 0.86, 25),
  detail: at(blade, -1, 0, 1.04, -20),
  border: 'diamonds',
  corner: at(shard, -6, 0, 0.92) + at(shard, 7, 0, 0.92),
  tab: 'blade',
  mark: repeat(3, (i) => line(`M${i * 6 - 9} 8l7 -16`, 'currentColor', 2)),
  end: ends.blade,
  seal: repeat(
    3,
    (i) => ring(3, i * 7 - 7, i * 3 - 3, accent) + line(`M${i * 7 - 7} ${i * 3}v7`, accent)
  ),
  scene:
    at(moon, 4, -12, 1.75) +
    hills +
    line('M8 31V-15M55 31V-15', 'currentColor', 3) +
    repeat(3, (i) => at(blade, 30, i * 12 - 7, 1.63))
} satisfies DocumentArt
