import { accent, at, band, bird, dot, house, lake, ring } from '../../src/documentBlocks/drawing'
import { broadsword as blade, swordSeal as sword } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#efc781',
  accent: '#74ccff',
  paper: '#0d151f',
  motion: 'cut',
  duration: 1040,
  rule: 'blade',
  base: at(band, 1, 5) + at(band, 3, -6, 0.85),
  detail: at(blade, 0, 0, 1.28),
  border: 'wave',
  corner: at(band, 0, 0, 0.8),
  tab: 'slab',
  mark: at(blade, 0, 0, 0.42),
  end: ends.blade,
  seal: ring(8, 0, 0, accent) + sword,
  scene:
    lake +
    at(band, 12, 24, 2.5) +
    at(bird, 45, -16, 2.1) +
    at(house, -27, 0, 0.51) +
    dot(-25, 0, 1.5, 'currentColor')
} satisfies DocumentArt
