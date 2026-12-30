import type { Ornament } from './types'

// The mark fits in either 19px gutter. Only fine strokes fit the 4px above and below the label.
const crest = 'var(--am-doc-mark) left 2px center / 16px 16px no-repeat'
const engraving = 'var(--am-doc-end) center bottom / min(78%, 32px) 5px no-repeat'
const trim = 'var(--am-doc-band) bottom / 20px 4px repeat-x'
const seal = 'var(--am-doc-mark) right 2px center / 16px 16px no-repeat'
const inlay = 'linear-gradient(var(--am-doc-foil) 0 0)'

export const tabArt: Record<Ornament['tab'], string> = {
  bound: `var(--am-doc-mark) right 2px top 3px / 15px 15px no-repeat,
    ${inlay} left 5px center / 2px 100% no-repeat,
    ${inlay} left 9px center / 1px 100% no-repeat,
    var(--am-doc-rail) center bottom -1px / 60px 6px repeat-x`,
  petal: `var(--am-doc-mark) left 2px bottom 2px / 16px 16px no-repeat,
    var(--am-doc-corner) right 2px top 1px / 16px 12px no-repeat,
    ${engraving}`,
  wing: `${crest}, ${seal},
    linear-gradient(155deg, transparent 42%, var(--am-doc-foil) 43% 53%, transparent 54%) bottom / 12px 4px repeat-x`,
  arch: `${seal}, ${engraving},
    radial-gradient(ellipse at right, color-mix(in srgb, var(--am-doc-foil) 28%, transparent), transparent 62%)`,
  soft: `var(--am-doc-mark) right 3px bottom 1px / 16px 16px no-repeat,
    var(--am-doc-corner) left 2px top 2px / 17px 13px no-repeat,
    var(--am-doc-rail) center top / 52% 5px no-repeat`,
  frame: `${seal}, var(--am-doc-corner) left 2px center / 16px 12px no-repeat,
    ${inlay} center top 2px / 78% 1px no-repeat, ${engraving}`,
  stone: `${crest}, var(--am-doc-rail) bottom / 50px 5px repeat-x`,
  capsule: `${seal},
    radial-gradient(ellipse at center bottom, transparent 59%, var(--am-doc-foil) 70%, transparent 83%) center top / 100% 5px no-repeat,
    radial-gradient(ellipse at center top, transparent 59%, var(--am-doc-foil) 70%, transparent 83%) center bottom / 100% 5px no-repeat`,
  slab: `var(--am-doc-mark) left 1px top 1px / 16px 16px no-repeat,
    ${inlay} left top / 18px 2px no-repeat, ${inlay} left top / 2px 18px no-repeat,
    ${inlay} right bottom / 18px 2px no-repeat, ${inlay} right bottom / 2px 18px no-repeat,
    ${engraving}`,
  shield: `${crest}, ${trim},
    linear-gradient(70deg, var(--am-doc-ink) 0 3px, transparent 4px),
    linear-gradient(-70deg, var(--am-doc-ink) 0 3px, transparent 4px)`,
  banner: `${seal},
    var(--am-doc-band) top / 20px 4px repeat-x,
    ${inlay} left 5px center / 1px 100% no-repeat,
    ${inlay} left 9px center / 1px 100% no-repeat`,
  ticket: `${seal}, repeating-linear-gradient(var(--am-doc-foil) 0 2px, transparent 2px 5px) right 18px center / 1px 100% no-repeat, ${engraving}`,
  stamp: `${seal}, ${trim}, radial-gradient(circle at 3px 0, var(--editorBgColor) 2px, transparent 2.5px) left top / 6px 3px repeat-x`,
  veil: `var(--am-doc-mark) left 2px bottom / 17px 17px no-repeat,
    var(--am-doc-rail) center top / 50px 5px repeat-x,
    linear-gradient(-45deg, var(--am-doc-foil) 0 7px, transparent 8px)`,
  blade: `${crest},
    linear-gradient(45deg, transparent 46%, var(--am-doc-foil) 48% 56%, transparent 58%) right top / 15px 15px no-repeat,
    var(--am-doc-rail) center bottom / 50px 5px repeat-x`,
  fold: `var(--am-doc-mark) right 3px bottom 1px / 15px 15px no-repeat,
    linear-gradient(45deg, var(--am-doc-foil) 0 48%, transparent 50%) right top / 11px 11px no-repeat,
    ${engraving}`,
  facet: `${seal},
    linear-gradient(55deg, var(--am-doc-foil) 0 36%, transparent 38%) left bottom / 16px 65% no-repeat,
    linear-gradient(125deg, var(--am-doc-ink) 0 36%, transparent 38%) left top / 16px 50% no-repeat,
    var(--am-doc-end) top / 32px 5px no-repeat`,
  peak: `${crest}, var(--am-doc-rail) center bottom / 50px 5px repeat-x,
    radial-gradient(circle, var(--am-doc-foil) 1px, transparent 1.5px) center top / 18px 4px repeat-x`,
  step: `${crest}, ${trim},
    ${inlay} center top 2px / calc(100% - 20px) 1px no-repeat,
    var(--am-doc-corner) right 2px center / 15px 12px no-repeat`
}
