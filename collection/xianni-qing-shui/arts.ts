function art(duration: number, radius: number, name: string, gesture: string, en: string, action: string) {
  return { duration, radius, name, gesture, en, action }
}

export const arts = {
  clockwise: art(2860, 375, '六龙呼风', '顺时针画圈', 'Six Dragons of the Gale', 'Circle clockwise'),
  counterclockwise: art(2630, 370, '万雨冰封', '逆时针画圈', 'Still the Rain', 'Circle counterclockwise'),
  charge: art(1350, 188, '一念成山', '长按左键凝聚山魂', 'Raise the Peaks', 'Hold the left button'),
  release: art(1950, 336, '山崩', '蓄力后松开左键', 'Mountainfall', 'Release the left button'),
  middle: art(2360, 328, '撒豆成兵', '点击鼠标中键', 'Spirit Host', 'Middle-click'),
  click: art(670, 112, '极境赤电', '单击左键', 'Crimson Bolt', 'Click'),
  context: art(1280, 184, '唤雨', '右键点击', 'Summon Rain', 'Right-click'),
  double: art(924, 164, '吞雷', '双击左键', 'Devour Thunder', 'Double-click'),
  combo: art(1460, 226, '三重杀念', '连续三击', 'Three Strikes', 'Triple-click'),
  arrival: art(1480, 216, '护在身前', '进入文档', 'Under My Protection', 'Enter a document'),
  departure: art(1280, 204, '风归画卷', '离开文档', 'Return to the Scroll', 'Leave a document'),
  hover: art(530, 90, '流云引水', '移动鼠标', 'Threads of Mist', 'Move the pointer'),
  stroke: art(630, 135, '赤电留痕', '按住拖动', 'Trail of Lightning', 'Drag'),
  flick: art(840, 204, '阴风破空', '快速甩动', 'Rending Gale', 'Flick'),
  dwell: art(1410, 83, '雨珠悬空', '停留片刻', 'Suspended Drop', 'Dwell'),
  wheel: art(920, 165, '回风卷雨', '滚动滚轮', 'Turning Wind', 'Scroll'),
  selection: art(840, 150, '雨润经脉', '选择文字', 'Healing Stream', 'Select text'),
  all: art(2290, 354, '白凡传承', '全选文档', 'Bai Fan’s Legacy', 'Select all'),
  save: art(1190, 112, '仙君落印', '保存文档', 'Seal the Scroll', 'Save'),
  reward: art(1320, 127, '师门一脉', '勾选任务或达成里程碑', 'Kindred Spirits', 'Task or milestone'),
  dragon: art(1940, 233, '黑龙出画', '题图 · 六龙呼风', 'Wind Dragon', 'Cover I'),
  drop: art(1800, 224, '一滴封雷', '题图 · 一念雨封', 'Thunder in a Drop', 'Cover II'),
  pearls: art(1950, 239, '玄空聚魂', '题图 · 撒豆成兵', 'Soul Pearls', 'Cover III'),
  crags: art(1810, 214, '山魂裂隙', '题图 · 一指山崩', 'Fissure', 'Cover IV'),
  lightning: art(1730, 232, '杀戮本源', '题图 · 极境赤雷', 'Essence of Slaughter', 'Cover V')
}

export type Art = keyof typeof arts
export const chapters: Art[] = ['dragon', 'drop', 'pearls', 'crags', 'lightning']
