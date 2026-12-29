import { accent, arch, at, dot, fill, flake, helm, lake, line, mirror, shard, snow } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#246780',
  accent: '#ba4750',
  paper: '#fbfcfc',
  motion: 'close',
  duration: 1640,
  rule: 'dash',
  base: at(flake, 0, 0, 0.89) + line('M-31 5L24 -5', accent),
  detail: mirror(line('M15 -12L21 -7 18 11 11 7Z')),
  border: 'frost',
  corner: at(shard, -4, 0, 0.86) + at(shard, 6, 0, 0.55),
  tab: 'facet',
  mark: shard + dot(0, 6, 2),
  end: ends.dash,
  seal: helm + line('M-5 -6L5 5', accent),
  scene:
    snow +
    at(arch, 0, 2, 1.3) +
    lake +
    at(fill('M-5 10V-6H5V6L1 5 5 10Z') + line('M0 -6V-12'), 40, 0, 2.6, 25)
} satisfies DocumentArt
