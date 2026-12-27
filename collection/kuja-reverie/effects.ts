import type { Pen } from './api'
import { arc, arrow, clamp, ease, fragments, glitter, glow, gold, heart, light, noise, petal, petrify, pulse, rose, serpent, star, step, tau } from './art'
import { blossom, blush, bow, conqueror, kick, kiss, mellow, ninefold, regalia, volley } from './techniques'

// Duration in milliseconds, technique and gesture in each gallery language.
export const effects = {
  clockwise: [2280, '甜甜甘风', '顺时针画圈', 'Love-Love Mellow', 'Circle clockwise'],
  counterclockwise: [2070, '俘虏之箭 · 九重奏', '逆时针画圈', 'Ninefold Volley', 'Circle counterclockwise'],
  click: [650, '手枪之吻', '单击', 'Pistol Kiss', 'Click'],
  context: [1040, '芳香脚', '右键', 'Perfume Femur', 'Right-click'],
  charge: [1660, '心弓引弦', '长按左键', 'Heart Bow', 'Hold left button'],
  release: [1100, '俘虏之箭', '蓄力松手', 'Slave Arrow', 'Release after holding'],
  middle: [1400, '霸王色霸气', '中键', 'Conqueror’s Haki', 'Middle-click'],
  combo: [990, '连环飞吻', '连续点击三次', 'Triple Kiss', 'Triple-click'],
  hover: [1350, '蛇行花迹', '移动鼠标', 'Silk and Petals', 'Move pointer'],
  stroke: [1450, '绯色箭痕', '拖动左键', 'Scarlet Fletching', 'Drag left button'],
  flick: [790, '芳香回旋', '快速甩动', 'Perfume Sweep', 'Flick'],
  dwell: [2230, '金蛇耳坠', '悬停', 'Golden Coil', 'Dwell'],
  wheel: [1070, '无风带的涟漪', '滚动文档', 'Calm Belt Wake', 'Scroll'],
  arrival: [1490, '九蛇开道', '进入文档', 'Kuja Escort', 'Enter document'],
  departure: [1290, '石心归海', '离开文档', 'Marble Tide', 'Leave document'],
  selection: [1260, '金鳞封缄', '选择文字', 'Gilded Scales', 'Select text'],
  task: [900, '心愿得偿', '勾选任务', 'Wish Granted', 'Check a task'],
  writing: [570, '落墨花瓣', '键入文字', 'Petal Ink', 'Type'],
  save: [1120, '蛇姬印记', '保存', 'Empress’s Seal', 'Save'],
  milestone: [1600, '扶桑盛放', '写作里程碑', 'Hibiscus', 'Writing milestone'],
  throne: [2050, '九蛇加冕', '题图一', 'Coronation', 'Cover I'],
  moon: [1780, '月下飞吻', '题图二', 'Kiss by Moonlight', 'Cover II'],
  rain: [1880, '迎击炮火', '题图三', 'Counterfire', 'Cover III'],
  smash: [1500, '芳香脚 · 连踢', '题图四', 'Perfume Barrage', 'Cover IV'],
  dawn: [2060, '蓦然心动', '题图五', 'A Skipped Beat', 'Cover V']
} as const
export type Kind = keyof typeof effects
export const chapters = ['throne', 'moon', 'rain', 'smash', 'dawn'] as const
export interface Pose {
  angle?: number
  power?: number
  time?: number
  span?: number
}

function escort(c: Pen, t: number) {
  const part = ease(t * 1.4)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.translate(part * 150 - 33, (1 - part) * 90)
    c.rotate(-part * 1.4)
    serpent(c, 68, -.55, -Math.PI * 1.44 * ease(t * 3), 14)
    c.restore()
  }
  for (let i = 0; i < 18; i++) {
    const angle = i * 2.4 + t
    const d = (25 + 160 * noise(i)) * part
    petal(c, Math.cos(angle) * d, Math.sin(angle) * d * .66, angle + t * 4, pulse(t) * .96)
  }
  glitter(c, t, 36, 155)
}

function wake(c: Pen, t: number) {
  for (let i = 0; i < 3; i++) {
    const q = step(t, .16 * i, 1)
    c.save()
    c.globalAlpha *= (1 - q) * .86
    c.scale(1, .31)
    arc(c, 122 * ease(q), .38, tau * .9, i === 1 ? gold : '#ff8bb7', 2)
    c.restore()
    const a = q * 3 - i
    petal(c, (i - 1) * 48 + 16 * Math.cos(a), -51 * (1 - q) + 15 * i, a, .72 * pulse(q))
  }
}

function rain(c: Pen, t: number) {
  for (let i = 0; i < 17; i++) {
    const q = step(t, .26 * noise(i), 1 - .21 * noise(i + 8))
    if (q === 0 || q === 1) continue
    const hit = step(q, .51, 1)
    const x = (noise(i + 38) - .5) * 380
    const y = (noise(i + 48) - .5) * 205
    c.save()
    c.translate(x, y)
    if (!hit) {
      const d = (1 - q / .51) * 240
      arrow(c, d, -d * .65, Math.PI - .57, 106, 12)
      petrify(c, 19, step(q, .39, .51))
    } else {
      fragments(c, hit, 6, 42)
      star(c, 0, 0, pulse(hit) * 23)
    }
    c.restore()
  }
}

export function trailPoint(c: Pen, kind: 'hover' | 'stroke', x: number, y: number, angle: number, age: number, index: number) {
  const r = clamp(1 - age)
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.globalAlpha *= r
  const yOffset = 7 * Math.sin(index * .63) * r
  glow(c, 0, yOffset, 12, rose, .36)
  if (kind === 'stroke') arrow(c, 0, 0, 0, 32, 6 * r)
  else if (index % 5 === 0) petal(c, 0, yOffset - 18 * age, index + age * 3, .64 * r)
  else {
    star(c, 0, yOffset, r * 5, '#ffb9ce')
    star(c, -4, -yOffset, r * 2.6, gold)
  }
  c.restore()
}

export function paint(c: Pen, kind: Kind, t: number, pose: Pose = {}) {
  const { angle = 0, power = 1 } = pose
  c.save()
  c.globalAlpha *= (kind === 'charge' ? 1 : 1 - step(t, .76, 1)) * clamp(t * 18)
  switch (kind) {
    case 'click':
    case 'combo':
      kiss(c, t, kind === 'click' ? 1 : 3)
      break
    case 'context':
    case 'smash':
      kick(c, t, kind === 'smash')
      break
    case 'middle':
      conqueror(c, t)
      break
    case 'charge':
      c.rotate(angle)
      bow(c, Math.min(1, t * 1.46), pose.time ?? t)
      break
    case 'release':
      c.rotate(angle)
      volley(c, t, power)
      break
    case 'clockwise':
      mellow(c, t, angle)
      break
    case 'counterclockwise':
      ninefold(c, t, angle)
      break
    case 'arrival':
      escort(c, t)
      break
    case 'departure': {
      const q = step(t, .43, 1)
      c.translate(0, 131 * q ** 2 - 42)
      if (q === 0) petrify(c, 53 * ease(t * 6), step(t, .08, .43))
      else fragments(c, q, 32, 113)
      c.translate(0, 49)
      wake(c, t)
      break
    }
    case 'flick':
      c.rotate(angle + .5)
      kick(c, t)
      break
    case 'wheel':
      c.scale(1, Math.cos(angle))
      wake(c, t)
      break
    case 'dwell':
      glow(c, 0, 0, 116, gold, .36 * pulse(t))
      serpent(c, 54, -Math.PI / 2 + ease(t * 1.64) * tau * .9, ease(t * 1.64) * tau * .9, 13)
      heart(c, 0, 0, 19 * ease(t * 4), 0, rose, true)
      glitter(c, t, 15, 86)
      break
    case 'selection': {
      const span = pose.span ?? 282
      const x = span * ease(t * 1.22)
      c.translate(-span / 2, 0)
      const ribbon = c.createLinearGradient(0, 0, x, 0)
      ribbon.addColorStop(0, rose + '28')
      ribbon.addColorStop(.88, gold)
      ribbon.addColorStop(1, light)
      c.fillStyle = ribbon
      c.fillRect(0, 0, x, 1.6)
      for (let i = 0; i < x; i += 14) star(c, i, 0, 3.5, gold)
      heart(c, x, 0, 7, -.25, rose, true)
      break
    }
    case 'task':
      heart(c, 0, -47 * ease(t), 30 * pulse(t), -.15, rose, true)
      glitter(c, t, 18, 81)
      break
    case 'writing':
      petal(c, 18 * Math.sin(t * 3), -52 * t, t * 4, pulse(t))
      star(c, 0, -14, 9 * pulse(t), gold)
      break
    case 'save':
    case 'throne':
      regalia(c, t, kind === 'save')
      break
    case 'milestone':
      blossom(c, t, 100)
      break
    case 'moon':
      arc(c, 92, -1.88, ease(t * 3) * Math.PI * 1.27, gold, 5)
      for (let i = 0; i < 8; i++) {
        const q = step(t, i * .054, .62 + i * .054)
        const a = i * 2.4 + q
        const d = ease(q) * 190
        heart(c, Math.cos(a) * d, Math.sin(a) * d, pulse(q) * 19, a, '#ff6faf', true)
      }
      kiss(c, step(t, .16, .9))
      break
    case 'rain':
      rain(c, t)
      break
    case 'dawn':
      blush(c, t)
      break
    case 'hover':
    case 'stroke':
      for (let i = 0; i < 60; i++) {
        const p = i / 60
        if (p > t || p + .49 < t) continue
        trailPoint(c, kind, 382 * (p - .5), Math.sin(p * tau) * 51, .69 * Math.cos(p * tau), (t - p) * 2, i)
      }
      break
  }
  c.restore()
}
