import { accent, at, band, boat, bow, clouds, compass, dot, flag, lake, line, mirror, pine, radial, ring, spiral } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#146882',
  accent: '#b74228',
  paper: '#fdf7e8',
  motion: 'sway',
  duration: 1450,
  rule: 'wave',
  base: at(band, 0, 5),
  detail: mirror(at(spiral, 9, -3, 0.78, 180)) + at(bow, 0, 4, 0.62),
  border: 'braid',
  corner: at(compass, 7, 0, 0.86),
  tab: 'blade',
  mark: flag,
  end: ends.dash,
  seal: ring(7) + radial(line('M0 0V-11'), 8) + dot(0, 0, 2),
  scene:
    clouds +
    lake +
    at(boat, 37, -6, 1.55) +
    at(spiral, 68, 4, 0.79) +
    at(pine, -27, 2, 0.76) +
    line('M-40 10Q-18 1 3 12', accent, 2)
} satisfies DocumentArt
