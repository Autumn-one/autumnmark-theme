import { at, dot, drop, leaf } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#127361',
  accent: '#e6bd68',
  paper: '#fcfdf8',
  width: 160,
  motion: 'sink',
  duration: 1620,
  detail: at(drop, 14, 10, 0.46) + dot(15, 11, 1.5),
  band: at(leaf, 0, 0, 0.64, 31) + dot(7, 0),
  extra: `
    :root .markdown-body .toc-container {
      --toc-paper: #fcfdf6; --toc-ink: #124a3b; --toc-text: #335347; --toc-accent: #075d49;
      --toc-number: #945c20; --toc-rule: #d0e3d4; --toc-twig: #a2cdb4; --toc-highlight: #dff1e3;
      --toc-heading: var(--jade-type);
      --toc-sky: linear-gradient(90deg,#f4faed 2%,#faffeedb 34%,transparent 70%),var(--jade-panorama) center .5% / 100% 515% no-repeat;
      --toc-ribbon: var(--jade-crest) center 32% / 1.86em auto no-repeat, linear-gradient(#0b584b,#08785b);
    }
    .markdown-body .mu-export-tablist > button[aria-selected='true'] {
      padding-inline-start: 2.2em; color: #fff9df; border-bottom-color: #e6bd68;
      background: var(--jade-crest) .49em center / 1.4em auto no-repeat,linear-gradient(100deg,#105243,#127361);
    }
    .markdown-body .mu-table-inner thead ~ tbody tr:first-child td {
      color: var(--editorColor); background: transparent; box-shadow: none;
      padding-inline-start: var(--mu-cell-padding-x); font: inherit; letter-spacing: normal;
      --table-border-color: var(--tableBorderColor);
    }`
} satisfies DocumentArt
