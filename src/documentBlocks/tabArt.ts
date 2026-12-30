import type { Ornament } from './types'

// The shortest label still leaves 19px on each side and 10px above and below the line box.
const crown = 'var(--am-doc-mark) center top / 12px 12px no-repeat'
const engraving = 'var(--am-doc-end) center bottom / min(78%, 64px) 9px no-repeat'
const trim = 'var(--am-doc-band) bottom / 26px 5px repeat-x'
const seal = 'var(--am-doc-mark) right 2px center / 16px 16px no-repeat'
const inlay = 'linear-gradient(var(--am-doc-foil) 0 0)'

export const tabArt: Record<Ornament['tab'], string> = {
  bound: `var(--am-doc-mark) right 2px top 3px / 15px 15px no-repeat,
    ${inlay} left 5px center / 2px 100% no-repeat,
    ${inlay} left 9px center / 1px 100% no-repeat,
    var(--am-doc-rail) bottom / 92px 8px repeat-x`,
  petal: `var(--am-doc-mark) left 2px bottom 2px / 16px 16px no-repeat,
    var(--am-doc-corner) right 2px top 1px / 16px 12px no-repeat,
    ${engraving}`,
  wing: `var(--am-doc-mark) left 2px center / 16px 16px no-repeat, ${seal},
    linear-gradient(155deg, transparent 45%, var(--am-doc-foil) 46% 51%, transparent 52%) bottom / 13px 6px repeat-x`,
  arch: `${crown}, ${engraving},
    radial-gradient(ellipse at top, color-mix(in srgb, var(--am-doc-foil) 28%, transparent), transparent 62%)`,
  soft: `var(--am-doc-mark) right 3px bottom 1px / 16px 16px no-repeat,
    var(--am-doc-corner) left 2px top 2px / 17px 13px no-repeat,
    var(--am-doc-rail) center top / 52% 8px no-repeat`,
  frame: `${seal}, var(--am-doc-corner) left 2px center / 16px 12px no-repeat,
    ${inlay} center top 4px / 78% 1px no-repeat, ${engraving}`,
  stone: `${crown}, var(--am-doc-rail) bottom / 100px 10px repeat-x`,
  capsule: `${seal},
    radial-gradient(ellipse at center bottom, transparent 63%, var(--am-doc-foil) 69%, transparent 78%) center top / 100% 10px no-repeat,
    radial-gradient(ellipse at center top, transparent 63%, var(--am-doc-foil) 69%, transparent 78%) center bottom / 100% 10px no-repeat`,
  slab: `var(--am-doc-mark) left 1px top 1px / 16px 16px no-repeat,
    ${inlay} left top / 18px 2px no-repeat, ${inlay} left top / 2px 18px no-repeat,
    ${inlay} right bottom / 18px 2px no-repeat, ${inlay} right bottom / 2px 18px no-repeat,
    ${engraving}`,
  shield: `${crown}, ${trim},
    linear-gradient(70deg, var(--am-doc-ink) 0 3px, transparent 4px),
    linear-gradient(-70deg, var(--am-doc-ink) 0 3px, transparent 4px)`,
  banner: `var(--am-doc-mark) center bottom / 12px 12px no-repeat,
    var(--am-doc-band) top / 25px 5px repeat-x,
    ${inlay} left 5px center / 1px 100% no-repeat,
    ${inlay} right 5px center / 1px 100% no-repeat`,
  ticket: `${seal}, repeating-linear-gradient(var(--am-doc-foil) 0 2px, transparent 2px 5px) right 18px center / 1px 100% no-repeat, ${engraving}`,
  stamp: `${seal}, ${trim}, radial-gradient(circle at 3px 0, var(--editorBgColor) 2px, transparent 2.5px) left top / 6px 3px repeat-x`,
  veil: `var(--am-doc-mark) left 2px bottom / 17px 17px no-repeat,
    var(--am-doc-rail) center top / 88px 9px repeat-x,
    linear-gradient(-45deg, var(--am-doc-foil) 0 7px, transparent 8px)`,
  blade: `var(--am-doc-mark) left 2px center / 16px 16px no-repeat,
    linear-gradient(45deg, transparent 46%, var(--am-doc-foil) 48% 56%, transparent 58%) right top / 15px 15px no-repeat,
    var(--am-doc-rail) center bottom / 96% 10px no-repeat`,
  fold: `var(--am-doc-mark) right 3px bottom 1px / 15px 15px no-repeat,
    linear-gradient(45deg, var(--am-doc-foil) 0 48%, transparent 50%) right top / 11px 11px no-repeat,
    ${engraving}`,
  facet: `var(--am-doc-mark) center bottom / 12px 12px no-repeat,
    linear-gradient(55deg, var(--am-doc-foil) 0 36%, transparent 38%) left bottom / 16px 65% no-repeat,
    linear-gradient(-55deg, var(--am-doc-ink) 0 36%, transparent 38%) right bottom / 16px 65% no-repeat,
    var(--am-doc-end) top / 60px 8px no-repeat`,
  peak: `${crown}, var(--am-doc-rail) center bottom / 80px 9px repeat-x,
    radial-gradient(circle, var(--am-doc-foil) 1px, transparent 2px) center top 4px / 24px 5px repeat-x`,
  step: `${crown}, ${trim},
    ${inlay} center top 4px / 62% 1px no-repeat,
    var(--am-doc-corner) right 2px center / 15px 12px no-repeat`
}
