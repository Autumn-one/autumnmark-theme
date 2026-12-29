import type { Paint } from './jade'
import { ignition, kindle, mend, spiral } from './moonfire'
import { charge, downpour, formation, phoenix, reflection, sever, slash } from './spirit'
import { bead, crossing, descend, farewell, halo, mark, pool, restore, spring, trailDemo, unfurl } from './water'

function art(zh: string, en: string, radius: number, duration: number, paint: Paint) {
  return { zh, en, radius, duration, paint }
}

export const arts = {
  clockwise: art('顺时针 · 青月焚天', 'Clockwise · Moonfire vortex', 290, 2410, ignition),
  counterclockwise: art('逆时针 · 补天回溯', 'Counterclockwise · Mend the sky', 286, 2650, mend),
  click: art('单击 · 青月焰', 'Click · Azure flame', 87, 830, kindle),
  context: art('右键 · 神识成刃', 'Right click · Spirit blade', 178, 1120, sever),
  charge: art('长按 · 月华凝剑', 'Hold · Gather moonlight', 161, 1580, charge),
  release: art('松手 · 神魂剑雨', 'Release · Sword rain', 245, 1680, downpour),
  middle: art('中键 · 元神镜像', 'Middle click · Twin spirits', 226, 1720, reflection),
  double: art('双击 · 双刃破空', 'Double click · Crossed blades', 135, 1130, crossing),
  combo: art('连击 · 凤翔九天', 'Combo · Phoenix ascendant', 273, 1850, phoenix),
  hover: art('移动 · 青焰游丝', 'Move · Threads of flame', 207, 1450, trailDemo(false)),
  stroke: art('拖动 · 月弧留痕', 'Drag · Crescent wake', 207, 1450, trailDemo(true)),
  dwell: art('悬停 · 眉间莲印', 'Dwell · Lotus sigil', 78, 1370, halo),
  flick: art('疾划 · 神识斩', 'Flick · Mind slash', 139, 730, slash),
  wheel: art('滚轮 · 月相流转', 'Scroll · Lunar phases', 92, 940, descend),
  arrival: art('移入 · 月华初照', 'Mouse in · First light', 102, 940, unfurl),
  departure: art('移出 · 镜花归水', 'Mouse out · Falling bloom', 111, 910, farewell),
  enter: art('入卷 · 青莲出水', 'Open · Lotus rising', 239, 1670, unfurl),
  leave: art('离卷 · 月沉镜湖', 'Leave · A setting moon', 230, 1220, farewell),
  selection: art('全选 · 双月同辉', 'Select all · Twin moons', 210, 1720, pool),
  writing: art('书写 · 焰滴', 'Type · Ink and flame', 33, 560, bead),
  save: art('保存 · 封月印', 'Save · Moon seal', 86, 1060, mark),
  task: art('勾选 · 桃花开', 'Check · Peach bloom', 64, 990, spring),
  kindling: art('题图一 · 焰轮', 'Cover I · Wheel of fire', 199, 1670, spiral),
  academy: art('题图二 · 天仙花雨', 'Cover II · Blossom shower', 207, 1880, spring),
  blade: art('题图三 · 神魂化器', 'Cover III · Blades of light', 234, 1760, formation),
  mirror: art('题图四 · 水月相映', 'Cover IV · Moon on water', 206, 1880, pool),
  mending: art('题图五 · 五色补天', 'Cover V · Jade heavens', 234, 1970, restore)
}

export type Art = keyof typeof arts
export const covers = ['kindling', 'academy', 'blade', 'mirror', 'mending'] as const

export function group(key: Art) {
  if (key === 'clockwise' || key === 'counterclockwise') return 'circle'
  if (covers.some(id => key === id)) return 'scene'
  if (key === 'enter' || key === 'leave') return 'document-' + key
  return key
}
