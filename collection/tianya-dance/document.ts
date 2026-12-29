import { accent, arch, at, band, dot, lake, light, line, points, repeat, shard } from '../../src/documentBlocks/drawing'
import { jian as blade, swordSeal as sword } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#23669b',
  accent: '#d16684',
  paper: '#f5faff',
  motion: 'sway',
  duration: 1560,
  rule: 'wave',
  base: at(blade, 1, -1, 1.13, -13),
  detail: line('M-33 -3C-13 26 3 -17 34 2M-28 -4C-13 19 2 -20 32 -2', accent, 1.5),
  border: 'wave',
  corner: at(light, 3, 0, 0.78),
  tab: 'wing',
  mark: at(band, 0, 0, 0.41) + dot(1, 2),
  end: ends.ripple,
  seal: at(shard, 0, 0) + sword,
  scene:
    at(arch, 19, -1) +
    lake +
    line('M-64 -28Q38 -2 96 -32') +
    repeat(6, (i) => at(light, i * 22 - 32, -14 - (i - 2) ** 2, 0.53)) +
    at(points(2, 8, 3), 12, 16)
} satisfies DocumentArt
