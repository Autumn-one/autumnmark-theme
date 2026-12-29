import { accent, at, bolt, fill, fire, line, mirror, radial, rain, repeat, ring } from '../../src/documentBlocks/drawing'
import { jian as blade } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#88d5ff',
  accent: '#c6a3ff',
  paper: '#0b1020',
  motion: 'flash',
  duration: 540,
  rule: 'storm',
  base: blade + at(fire, 16, -4, 0.78) + at(fire, 25, -4, 0.53),
  detail: at(bolt, -12, -3, 0.76, 12) + at(bolt, -6, 4, 0.5, -18),
  border: 'armour',
  corner: at(bolt, -1, 0, 0.64),
  tab: 'blade',
  mark: at(fire, 1, 0, 0.96, 22),
  end: ends.lightning,
  seal: radial(fill('M0 -11L4 0 -4 0Z'), 6) + ring(5, 0, 0, accent),
  scene:
    rain +
    at(
      mirror(
        repeat(4, (i) => line(`M2 ${i * 12 - 24} Q45 ${i * 10 - 39} 50 ${i * 10 - 6}`, accent, 3))
      ),
      27,
      1
    ) +
    at(bolt, 24, 7, 1.52, -18)
} satisfies DocumentArt
