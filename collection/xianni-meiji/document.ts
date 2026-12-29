import { at, dot, fade, leaf, repeat } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#a54b77',
  accent: '#ce9c59',
  paper: '#fffbfc',
  width: 332,
  motion: 'rise',
  duration: 1380,
  detail: fade(
    repeat(9, (i) =>
      at(
        leaf + dot(0, 0, 3),
        i < 5 ? -158 + 8 * i : 126 + 9 * (i - 5),
        i % 2 ? -4 : 4,
        0.32,
        i * 43
      )
    ),
    0.78
  ),
  band: at(leaf, 0, 0, 0.48, 17) + dot(0, 0),
  extra: `
    :root .markdown-body .toc-container {
      --toc-paper: #fffbfa; --toc-ink: #592552; --toc-text: #69455e; --toc-accent: #8e285d;
      --toc-number: #995630; --toc-rule: #e6cedd; --toc-twig: #d9a0a4; --toc-highlight: #f4d7e9;
      --toc-heading: var(--mj-kai);
      --toc-ribbon: var(--mj-crest) center 42% / 1.65em auto no-repeat, linear-gradient(100deg,#edbd78,#ffedbd,#d9a05a);
      --toc-sky: linear-gradient(92deg,#f7e6ef 9%,#fff4eda8 53%,#ffe7ed33),var(--am-art-1) left 49% / 194% auto no-repeat;
    }
    .markdown-body .mu-export-tablist > button[aria-selected='true'] {
      color: #ffefd1; background: linear-gradient(112deg,#572350,#963868); border-bottom-color: #dea65e;
    }`
} satisfies DocumentArt
