import { at, book, fill, hand, moon, radial, repeat, ring, sun, windowFrame } from '../../src/documentBlocks/drawing'
import { ends } from '../../src/documentBlocks/borders'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#88eddc',
  accent: '#f1c787',
  paper: '#12111c',
  motion: 'close',
  duration: 1160,
  rule: 'crease',
  base: book,
  detail: fill('M0 6Q2 -5 -11 -11L-12 3Z', 'currentColor', 0.7),
  border: 'thread',
  corner: repeat(4, (i) => at(i === 3 ? ring(3) : fill('M-3 -3H3V3H-3Z'), i * 8 - 12, 0)),
  tab: 'banner',
  mark: at(hand, 0, 0, 0.95),
  end: ends.double,
  seal: at(sun, 0, -5, 0.53) + at(moon, 0, 5, 0.61),
  scene:
    windowFrame +
    at(radial(at(ring(6), 0, -9), 8) + ring(18), 29, -9, 1.53) +
    at(book, 23, 25, 1.59)
} satisfies DocumentArt
