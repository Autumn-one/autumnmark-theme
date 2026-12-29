import { accent, at, boat, bolt, fill, hat, house, lake, line, points, radial, repeat } from '../../src/documentBlocks/drawing'
import { katana as blade } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff745a',
  accent: '#f5bd7c',
  paper: '#121011',
  motion: 'cut',
  duration: 740,
  rule: 'blade',
  base: blade + line('M-13 -5Q-25 -9 -27 -2L-25 0', accent, 2),
  detail: at(bolt, 7, -1, 1.05, 12),
  border: 'rivets',
  corner: at(points(3, 10, 2), 0, -3),
  tab: 'veil',
  mark: repeat(3, (i) => line(`M${i * 5 - 4} -7l-3 15`, 'currentColor', 2)),
  end: ends.arc,
  seal: at(hat, 0, 1, 0.62),
  scene:
    lake +
    at(boat, 62, 0, 0.8) +
    at(house, 13, 8) +
    at(radial(fill('M0 0H-4V-15H0Z'), 4), 12, -12, 1.42, 35)
} satisfies DocumentArt
