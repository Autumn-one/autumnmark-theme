import { at, dot, line, points } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#b83061',
  accent: '#29749c',
  paper: '#fffaf8',
  width: 344,
  motion: 'drift',
  duration: 960,
  detail: dot(-156, -2, 3, 'currentColor') + at(points(2, 6, 1.65), 154, 2),
  band: line('M-15 0H15', '#d6ad76') + dot(4, 0, 3, 'currentColor'),
  extra: `
    .markdown-body .mu-export-tablist > button[aria-selected='true'] {
      color: #81224d; padding-inline-start: 2.25em; border-bottom-color: #c49247;
      background: var(--fox-mask) .63em 47% / 1.13em auto no-repeat,linear-gradient(#fff0e1,#fbd8e4);
    }
    .markdown-body .mu-table-inner thead th:first-child {
      padding-inline-start: 2em; color: #742346;
      background: var(--fox-mask) .5em center / 1.16em auto no-repeat,
        var(--fox-gold) top / 100% 2px no-repeat,linear-gradient(#fff0e1,#fbd8e4);
    }`
} satisfies DocumentArt
