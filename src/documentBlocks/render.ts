import { borders, tabs } from './borders'
import { accent, dot, fill, line } from './drawing'
import type { DocumentArt, Ornament } from './types'

const rails: Record<Ornament['rule'], string> = {
  ink: fill('M0 6L44 3 63 5 100 4 100 5Z') + line('M2 3L34 2M36 7L78 6', accent, 0.6),
  crease: line('M0 5H100M62 8H92', 'currentColor', 0.9),
  dash: '<path d="M0 5H100" stroke="currentColor" stroke-dasharray="6 4"/>',
  twin: line('M0 3H100M0 7H100', 'currentColor', 0.9),
  wave: line('M0 4Q12.5 1 25 4T50 4T75 4T100 4M0 7H100', 'currentColor', 0.85),
  ticks: line('M0 5H100M20 1V9M50 2V8M80 1V9'),
  orbit: line('M0 5Q25 0 50 5T100 5') + dot(72, 7, 1.9),
  split: line('M0 6H43L49 1M51 9L57 4H100'),
  stars: line('M0 5H100', 'currentColor', 0.7) + dot(21, 5) + dot(83, 5, 2) + dot(67, 1, 0.8),
  blade: fill('M0 5L66 3 99 5 35 6Z'),
  storm: line('M0 5H19L30 2 27 7 46 4 73 5 82 2 80 7 100 5')
}

const shifts: Record<Ornament['motion'], string> = {
  sway: 'rotate(8deg)',
  fly: 'translate(5px,-2px) rotate(-4deg)',
  drift: 'translate(5px,2px) rotate(6deg)',
  ripple: 'scale(1.12,1.22)',
  focus: 'translateX(-3px) scaleX(.93)',
  turn: 'rotate(22deg)',
  open: 'scale(1.12,1.04)',
  sink: 'translateY(2px)',
  appear: 'scale(1.04)',
  tick: 'rotate(30deg)',
  rise: 'translateY(-3px)',
  jump: 'translate(3px,-3px) rotate(8deg)',
  flash: 'scale(1.1,.85)',
  close: 'scaleX(.82)',
  cut: 'translateX(5px) skewX(-9deg)',
  charge: 'rotate(-15deg) scale(.83)',
  bounce: 'scale(1.13,.85)',
  fall: 'translate(1px,3px) rotate(4deg)'
}

const cuts: Partial<Record<Ornament['tab'], string>> = {
  blade: 'polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%)',
  facet: 'polygon(8px 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%,0 8px)',
  fold: 'polygon(0 0,calc(100% - 9px) 0,100% 9px,100% 100%,0 100%)',
  step: 'polygon(0 9px,5px 9px,5px 4px,10px 4px,10px 0,calc(100% - 10px) 0,calc(100% - 10px) 4px,calc(100% - 5px) 4px,calc(100% - 5px) 9px,100% 9px,100% 100%,0 100%)',
  ticket:
    'polygon(0 0,100% 0,100% 40%,calc(100% - 4px) 50%,100% 60%,100% 100%,0 100%,0 60%,4px 50%,0 40%)'
}

export function renderDocument(
  art: DocumentArt,
  writeSvg: (key: string, svg: string) => void,
  blocks: string,
  feedback: string
): string {
  function image(key: string, body: string, width = 24, height = 24, centered = true) {
    const origin = centered ? `${-width / 2} ${-height / 2}` : '0 0'
    const path = `document/${key}.svg`
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${origin} ${width} ${height}" color="${art.ink}" style="--accent:${art.accent};--paper:${art.paper}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
    writeSvg(path, svg)
    return `am-file(${path})`
  }
  const common = `
    --am-doc-ink: ${art.ink};
    --am-doc-shift: ${shifts[art.motion]};
    --am-doc-duration: ${art.duration}ms;`

  // Packs that already draw the four blocks own the base layer, including their choice of header artwork.
  if ('width' in art) {
    return `:root {${common}
      --am-doc-band: ${image('band', art.band, 32, 8)};
      --am-doc-moving: ${image('moving', art.detail, art.width, 32)};
    }
    :root .mu-container hr.mu-thematic-break:not(.mu-active) {
      height: max(2.5em, 42px);
      overflow: visible;
    }
    :root .mu-container .mu-thematic-break:not(.mu-active)::after {
      content: '';
      position: absolute;
      pointer-events: none;
      top: 50%;
      left: 50%;
      translate: -50% -50%;
      width: min(98%, ${art.width / 16}em);
      height: 2em;
      background: var(--am-doc-moving) center / contain no-repeat;
    }
    ${art.extra}
    ${feedback}`
  }
  const bandAtTop = art.tab === 'stamp' || art.border === 'signal'
  const firstCell = art.resetFern ? `
    :root .mu-container .mu-table-inner tr:first-of-type:not(:where(thead ~ tbody > tr)) > :is(th, td):first-child {
      padding-left: var(--mu-cell-padding-x, 12px);
    }` : ''
  return `:root {${common}
    --am-doc-foil: ${art.accent};
    --am-doc-rail: ${image('rail', rails[art.rule], 100, 10, false)};
    --am-doc-still: ${image('still', art.base, 72, 28)};
    --am-doc-moving: ${image('moving', art.detail, 72, 28)};
    --am-doc-band: ${image('band', borders[art.border], 32, 6, false)};
    --am-doc-band-edge: ${bandAtTop ? 'top' : 'bottom'};
    --am-doc-corner-edge: ${bandAtTop ? 'bottom' : 'top'};
    --am-doc-corner: ${image('corner', art.corner, 36, 24)};
    --am-doc-tab-shape: ${tabs[art.tab]};
    --am-doc-tab-cut: ${cuts[art.tab] ?? 'none'};
    --am-doc-perforation: ${art.tab === 'stamp' ? 'radial-gradient(circle at 3px 0, var(--editorBgColor) 2px, transparent 2.5px) left top / 6px 3px repeat-x' : 'none'};
    --am-doc-seal-shape: ${art.tab === 'stamp' || art.rule === 'orbit' ? '50%' : tabs[art.tab]};
    --am-doc-mark: ${image('mark', art.mark)};
    --am-doc-end: ${image('end', art.end, 64, 10)};
    --am-doc-seal: ${image('seal', art.seal, 26, 26)};
    --am-doc-landscape: ${image('landscape', art.scene, 192, 80)};
  }
  ${blocks}
  ${firstCell}
  ${feedback}`
}
