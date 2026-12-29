import { accent, dot, line, mirror, points, ring } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#a62442',
  accent: '#c18a46',
  paper: '#fffcf7',
  width: 144,
  motion: 'close',
  duration: 1260,
  detail: mirror(ring(3.6, 52, 0, accent) + dot(52, 0, 1.9, 'currentColor')),
  band: points(6, 5, 1.7) + line('M-13 0H13'),
  extra: `
    .mu-container .mu-content-tabs-end { position: relative; }
    .mu-container .mu-content-tabs-end::after {
      content: ''; position: absolute; inset: 0; margin: auto; pointer-events: none;
      width: 54px; height: 8px;
      background: radial-gradient(circle, #a62442 1.5px, #dfb566 2px, transparent 2.5px) center / 9px 8px repeat-x;
    }`
} satisfies DocumentArt
