function art(duration: number, radius: number, name: string, gesture: string, en: string, action: string) {
  return { duration, radius, name, gesture, en, action }
}

export const arts = {
  clockwise: art(2540, 356, '禁幡引劫', '顺时针画圈', 'Storm of Seals', 'Circle clockwise'),
  counterclockwise: art(2180, 370, '极境破空', '逆时针画圈', 'Ji Realm Rift', 'Circle counterclockwise'),
  click: art(630, 113, '极境赤电', '左键点击', 'Scarlet Lightning', 'Left-click'),
  context: art(1140, 162, '封灵禁制', '右键点击', 'Spirit Lock', 'Right-click'),
  charge: art(1260, 151, '指间聚雷', '长按左键', 'Gather Thunder', 'Hold the left button'),
  release: art(1510, 320, '一指天劫', '蓄力后松开', 'Heaven’s Verdict', 'Release after holding'),
  middle: art(1860, 308, '天逆空间', '中键点击', 'Heaven Defying Bead', 'Middle-click'),
  arrival: art(1550, 245, '破阵入宗', '进入文档', 'Break the Gate', 'Enter document'),
  departure: art(1440, 199, '红绸归心', '离开文档', 'Parting Silk', 'Leave document'),
  hover: art(460, 104, '绯丝留痕', '移动鼠标', 'Silk Trace', 'Move pointer'),
  dwell: art(1070, 81, '魂血凝珠', '悬停', 'Soul Blood', 'Dwell'),
  wheel: art(893, 169, '风卷喜绸', '滚动滚轮', 'Wedding Streamers', 'Scroll'),
  flick: art(740, 181, '破空瞬移', '快速甩动', 'Instant Step', 'Flick'),
  stroke: art(530, 115, '连笔成禁', '按住拖动', 'Trace a Seal', 'Drag'),
  double: art(815, 153, '双雷交错', '双击', 'Twin Bolts', 'Double-click'),
  combo: art(1270, 225, '三叠禁制', '连续三击', 'Three Seals', 'Triple-click'),
  selection: art(790, 145, '金禁缀行', '选中文字', 'Gilded Lines', 'Select text'),
  save: art(1090, 98, '封存魂血', '保存文档', 'Entrusted', 'Save'),
  reward: art(1320, 147, '丹成花开', '勾选任务或达成里程碑', 'Pill Blossom', 'Task or milestone'),
  gate: art(1860, 229, '长阶断锦', '题图 · 云天抢亲', 'Split the Silk', 'Cover I'),
  flash: art(1500, 230, '一念分光', '题图 · 极境一念', 'Flash of Will', 'Cover II'),
  banner: art(2100, 237, '黑幡蔽日', '题图 · 古神禁幡', 'Unfurl the Banner', 'Cover III'),
  storm: art(1950, 246, '劫云压殿', '题图 · 天劫镇宗', 'Tribulation Clouds', 'Cover IV'),
  reunion: art(2140, 233, '执手红尘', '题图 · 与婉同归', 'Reunion', 'Cover V')
}

export type Art = keyof typeof arts
export const chapters: Art[] = ['gate', 'flash', 'banner', 'storm', 'reunion']
