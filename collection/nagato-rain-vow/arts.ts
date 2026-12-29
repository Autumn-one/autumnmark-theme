import type { Cue } from './api'

interface Art {
  ms: number
  zh: string
  en: string
  cue?: Cue
}

// The same timelines drive gestures and replays. Charge stays at its final phase until release.
export const arts = {
  click: { ms: 920, zh: '单击 · 神罗天征', en: 'Click · Almighty Push', cue: 'tap' },
  context: { ms: 1200, zh: '右键 · 万象天引', en: 'Right-click · Universal Pull', cue: 'tap' },
  charge: { ms: 1040, zh: '长按 · 六道蓄力', en: 'Hold · Six Paths' },
  release: { ms: 1590, zh: '松开 · 超神罗天征', en: 'Release · Great Push', cue: 'middle' },
  middle: { ms: 1410, zh: '中键 · 黑棒封阵', en: 'Middle · Black Receivers', cue: 'middle' },
  clockwise: { ms: 3060, zh: '顺时针 · 地爆天星', en: 'Clockwise · Planetary Devastation', cue: 'circle' },
  counterclockwise: { ms: 3180, zh: '逆时针 · 轮回天生', en: 'Counterclockwise · Rinne Rebirth', cue: 'milestone' },
  double: { ms: 1240, zh: '双击 · 六道共视', en: 'Double-click · Linked Vision', cue: 'tap' },
  combo: { ms: 1280, zh: '连击 · 修罗弹幕', en: 'Combo · Asura Volley', cue: 'middle' },
  hover: { ms: 590, zh: '移动 · 雨虎游丝', en: 'Move · Rain Threads' },
  dwell: { ms: 1490, zh: '悬停 · 封术吸印', en: 'Dwell · Absorption Seal' },
  flick: { ms: 790, zh: '甩动 · 黑棒穿雨', en: 'Flick · Piercing Rain' },
  stroke: { ms: 850, zh: '拖动 · 外道锁链', en: 'Drag · Outer Path Chains' },
  wheel: { ms: 800, zh: '滚轮 · 逆雨瀑', en: 'Wheel · Rising Rain', cue: 'wheel' },
  arrival: { ms: 1610, zh: '进入文档 · 雨幕初开', en: 'Enter · Veil of Rain' },
  departure: { ms: 1750, zh: '离开文档 · 纸翼归途', en: 'Leave · Wings Homeward' },
  selection: { ms: 1050, zh: '选中 · 查克拉感知', en: 'Select · Chakra Sense' },
  all: { ms: 1820, zh: '全选 · 六道连结', en: 'Select all · Sixfold Link' },
  input: { ms: 590, zh: '输入 · 雨落檐下', en: 'Type · Eavesdrop' },
  task: { ms: 1210, zh: '勾选 · 晓之花', en: 'Task · Paper Blossom', cue: 'task' },
  save: { ms: 1540, zh: '保存 · 雨隐之印', en: 'Save · Rain Seal', cue: 'save' },
  milestone: { ms: 2050, zh: '里程碑 · 破晓', en: 'Milestone · Daybreak', cue: 'milestone' },
  rain: { ms: 1700, zh: '题图一 · 雨虎自在', en: 'Cover I · Rainmaker', cue: 'scene' },
  dawn: { ms: 1960, zh: '题图二 · 三人之愿', en: 'Cover II · Three Wishes', cue: 'story' },
  gravity: { ms: 2060, zh: '题图三 · 引力黑核', en: 'Cover III · Gravity Core', cue: 'circle' },
  repulsion: { ms: 1570, zh: '题图四 · 断流', en: 'Cover IV · Parting Waters', cue: 'middle' },
  rebirth: { ms: 2250, zh: '题图五 · 此生所托', en: 'Cover V · A Life Entrusted', cue: 'milestone' }
} satisfies Record<string, Art>

export type Kind = keyof typeof arts
export const kinds = Object.keys(arts) as Kind[]
export function cueFor(kind: Kind) {
  return (arts[kind] as Art).cue
}
