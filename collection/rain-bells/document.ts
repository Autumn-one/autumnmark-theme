import { accent, at, bell, city, fill, line, mirror, page, rain, repeat, tower } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#f07479',
  accent: '#c6c3bb',
  paper: '#171719',
  motion: 'sway',
  duration: 1850,
  rule: 'dash',
  base: mirror(line('M18 -9L14 6M24 -4L21 8M31 -8L28 5', accent)),
  detail: bell,
  border: 'rain',
  corner: repeat(13, (i) => line(`M${i * 2.4 - 15} -4v8`)),
  tab: 'fold',
  mark: page + line('M-9 4L10 -4', accent, 2),
  end: ends.still,
  seal: page + fill('M-6 -9H1V-1Z'),
  scene:
    rain +
    city +
    at(tower, 41, -7, 1.46) +
    at(bell, 41, -7, 0.55) +
    line('M-55 21H93M-55 31H93', accent)
} satisfies DocumentArt
