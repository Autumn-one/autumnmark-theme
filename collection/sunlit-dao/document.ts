import { accent, at, dot, leaf, mirror, repeat, ring } from '../../src/documentBlocks/drawing'
import type { DocumentArt } from '../../src/documentBlocks/types'

export default {
  ink: '#197166',
  accent: '#bb924f',
  paper: '#fffdf7',
  width: 410,
  motion: 'close',
  duration: 1150,
  detail: mirror(
    repeat(5, (i) => ring(2 + i * 0.34, 161 + i * 10, 0, i % 2 ? accent : 'currentColor', 1))
  ),
  band: at(leaf, 0, 0, 0.51) + dot(2, 0, 1.5),
  extra: `
    .mu-container .mu-content-tabs-end {
      background: radial-gradient(circle at 34% 50%, #bb924f 2px, transparent 2.5px),
        linear-gradient(90deg,#bb924f,#197166,transparent) center / 100% 1px no-repeat;
    }
    :root .markdown-body .toc-container {
      --toc-paper: #fffaf0; --toc-ink: #153f40; --toc-text: #304f4b; --toc-accent: #11645f;
      --toc-number: #98551f; --toc-rule: #ddcfaa; --toc-twig: #cdb280; --toc-highlight: #e3efe3;
      --toc-heading: var(--dao-brush);
      --toc-ribbon: var(--dao-sun) center 39% / 1.9em auto no-repeat,linear-gradient(125deg,#102f33,#196863);
      --toc-sky: linear-gradient(90deg,#f9f2dc,#fff9e7bf 27%,transparent 65%),var(--am-art-2) left 54% / 142% auto no-repeat;
    }
    .markdown-body .mu-export-tablist > button[aria-selected='true'] {
      color: #fff8d9; padding-inline-start: 2.35em; border-bottom-color: #f0c365;
      background: var(--dao-sun) .56em center / 1.35em no-repeat,linear-gradient(105deg,#103e3e,#166862);
    }`
} satisfies DocumentArt
