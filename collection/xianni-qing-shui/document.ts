import { accent, dot, line, repeat } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#156183',
  accent: '#bf9555',
  paper: '#f8fbfd',
  width: 336,
  motion: 'fall',
  duration: 1210,
  detail: repeat(
    3,
    (i) =>
      line(`M${-154 + i * 8} -9l-4 ${9 + i * 3}`) +
      line(`M${139 + i * 8} -9l-4 ${15 - i * 3}`, accent)
  ),
  band: line('M-16 0H16', 'currentColor', 2) + dot(5, 0, 3),
  extra: `
    .mu-container .mu-content-tabs-end { position: relative; }
    .mu-container .mu-content-tabs-end::after {
      content: ''; position: absolute; top: -3px; left: 31%; pointer-events: none;
      width: 6px; height: 6px; border-radius: 70% 0; transform: rotate(-45deg);
      background: #156183; box-shadow: 7px 7px #bf9555;
    }`
} satisfies DocumentArt
