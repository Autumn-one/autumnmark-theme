import { accent, arch, at, butterfly, city, fill, lake, light, line, moon, rain, slash } from '../../src/documentBlocks/drawing'
import { broadsword as blade } from '../../src/documentBlocks/swords'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#ff6c5c',
  accent: '#fffaf2',
  paper: '#17181b',
  motion: 'cut',
  duration: 650,
  rule: 'blade',
  base: at(blade, 0, 2, 0.98, -18),
  detail: fill('M-27 9Q-2 -15 28 -9Q2 -8 -27 9Z', accent),
  border: 'silk',
  corner: at(slash, 0, 0, 0.54, -31),
  tab: 'veil',
  mark: moon + line('M-8 9L9 -5'),
  end: ends.dash,
  seal: at(butterfly, 0, 0, 0.74) + line('M0 -3V5', accent),
  scene: city + rain + lake + at(arch, 14, 5) + at(light, 49, -8, 0.86)
} satisfies DocumentArt
