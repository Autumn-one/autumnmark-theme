import type { Pen } from './api'
import {
  arc, blossom, blush, clamp, fill, flare, glint, gold, gradient, halo, jewel, line, noise,
  out, path, ramp, sea, shaft, silk, tau, wave, white, wine
} from './art'
import { bow, freeHeart, haki, kick, petrify, rubble, serpent, sparks, volley } from './techniques'

export const effects = {
  clockwise: [2390, '甜甜甘风 · 石化', '顺时针画圈', 'Love-Love Mellow', 'Circle clockwise'],
  counterclockwise: [2480, '飞吻 · 解除石化', '逆时针画圈', 'A Kiss of Freedom', 'Circle counterclockwise'],
  click: [675, '手枪之吻', '左键单击', 'Pistol Kiss', 'Left-click'],
  context: [1000, '芳香脚', '右键单击', 'Perfume Femur', 'Right-click'],
  middle: [1350, '霸王色霸气', '按下中键', 'Conqueror’s Haki', 'Middle-click'],
  charge: [1450, '芳心满弓', '按住左键', 'Draw the Heart', 'Hold the left button'],
  release: [1280, '俘虏之箭', '蓄力后松开', 'Slave Arrow', 'Release the bow'],
  combo: [1270, '九蛇连射', '连续点击三次或五次', 'Ninefold Barrage', 'Click three or five times'],
  arrival: [1550, '九蛇迎驾', '进入正文或打开文档', 'Royal Tide', 'Enter or open a document'],
  departure: [1190, '石潮退去', '离开正文或切换文档', 'Ebb of Stone', 'Leave or switch documents'],
  hover: [1100, '金蛇游丝', '移动鼠标', 'Gilded Scales', 'Move the pointer'],
  flick: [730, '破浪一吻', '快速划过', 'Sea Splitter', 'Flick'],
  wheel: [960, '无风带涟漪', '滚动滚轮', 'Calm Belt Ripples', 'Scroll'],
  dwell: [1800, '恋之病', '停留两秒', 'Lovesick', 'Rest for two seconds'],
  stroke: [1100, '蛇鳞石径', '按住左键拖动', 'Stone Scales', 'Drag'],
  selection: [920, '金链封印', '选中文字', 'Golden Chain', 'Select text'],
  writing: [560, '指尖心印', '输入文字', 'Heart in Ink', 'Type'],
  task: [1080, '盖上心印', '勾选任务', 'Signed and Sealed', 'Finish a task'],
  save: [1280, '情书寄出', '保存文档', 'Love Letter', 'Save'],
  milestone: [1710, '百合盛典', '写作里程碑', 'Lilies in Bloom', 'Writing milestone'],
  dawn: [1630, '女帝加冕', '题图一 · 九蛇朝阳', 'Crowning Glory', 'I · Dawn on Amazon Lily'],
  breeze: [1570, '芳心三叠', '题图二 · 甜甜甘风', 'Three Heartbeats', 'II · Love-Love Mellow'],
  marble: [1390, '石镜崩裂', '题图三 · 芳香碎石', 'Marble Mirror', 'III · Perfume Femur'],
  shower: [1660, '蔷薇箭雨', '题图四 · 俘虏之箭', 'Rain of Roses', 'IV · Slave Arrow'],
  lagoon: [1920, '双蛇守莲', '题图五 · 萨罗梅', 'Serpent Lagoon', 'V · Salome'],
  blush: [1780, '一封回信', '题图六 · 见字如面', 'An Answer', 'VI · Yours, Always']
} as const
export type Kind = keyof typeof effects
export type Trail = 'hover' | 'stroke'
export const chapters = ['dawn', 'breeze', 'marble', 'shower', 'lagoon', 'blush'] as const
export interface Pose {
  angle?: number
  power?: number
  span?: number
  time?: number
}

export function trailMark(c: Pen, kind: Trail, index: number, u: number, angle: number) {
  const dy = Math.sin(index * .48 + u * 4) * (5 + 7 * u)
  c.save()
  c.globalAlpha *= 1 - clamp(u)
  c.rotate(angle)
  c.translate(0, dy)
  if (kind === 'stroke') {
    line(c, path(-10, 0, 2, 0), sea, 1.5)
    if (index % 2 === 0) {
      c.rotate(-Math.PI / 2)
      jewel(c, 5, 1 - u)
    }
  } else {
    line(c, path(-8, 0, 2, 0), gold, 2.6)
    line(c, path(-8, 0, 2, 0), white, 1)
    if (index % 6 === 0) {
      c.rotate(-angle + .45)
      c.translate(0, -17 * u)
      jewel(c, 6 - 2 * u)
    } else if (index % 2) glint(c, 0, -dy, 4.7, blush, angle)
  }
  c.restore()
}

function tiara(c: Pen, rise: number) {
  c.save()
  c.scale(rise, rise)
  const crown = path(-82, -41, -40, -5, -32, -54, -16, -11, 0, -85, 16, -11, 32, -54,
    40, -5, 82, -41, 63, 21, 0, 35, -63, 21, -82, -41)
  fill(c, crown, gradient(c, 0, -63, 6, 35, gold, '#ffed91', '#bd4f14', '#ffd249'))
  line(c, crown, '#aa531e', 2)
  line(c, path(-62, 15, 0, 27, 62, 15), white, 3)
  for (const side of [-1, 1]) {
    blossom(c, side * 45, 2, 16, .4)
    glint(c, side * 82, -41, 14)
  }
  jewel(c, 21)
  glint(c, 0, -85, 23)
  c.restore()
}

function envelope(c: Pen, t: number, open: boolean) {
  const f = out(ramp(t, 0, .25))
  c.save()
  c.translate(open ? 0 : 185 * ramp(t, .5, 1) ** 2, 23 - 87 * ramp(t, .4, 1) ** 2)
  c.scale(f, f)
  c.rotate(-.14)
  const back = path(-80, -46, 80, -46, 80, 46, -80, 46, -80, -46)
  fill(c, back, '#ffdfb6')
  line(c, back, '#9e5c26', 2)
  const flap = path(-80, -46, 0, 11 - (open ? 113 * out(ramp(t, .17, .44)) : 0), 80, -46)
  fill(c, flap, white)
  line(c, flap, gold, 2)
  if (open) {
    const rise = out(ramp(t, .36, .66))
    c.fillStyle = '#fffcf6'
    c.fillRect(-68, -34 - 55 * rise, 136, 78)
    c.save()
    c.translate(0, -50 * rise)
    jewel(c, 22 * rise)
    c.restore()
  }
  const front = path(-80, -44, -15, 0, 0, 9, 15, 0, 80, -44, 80, 46, -80, 46, -80, -44)
  fill(c, front, gradient(c, 0, 3, 0, 48, '#ffe0ae', white))
  line(c, front, gold, 1.5)
  line(c, path(-80, 46, -15, 0, 0, 10, 15, 0, 80, 46), gold)
  if (!open) jewel(c, 18)
  c.restore()
}

function tide(c: Pen, t: number, leaving: boolean, span: number) {
  const rise = out(ramp(t, 0, .42))
  const phase = leaving ? t : 1 - t
  const r = span * .5
  const w = r * (leaving ? out(t) : 1 - rise * .52)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 7; i++) {
      const p = path(r, 30 + i * 7)
      p.bezierCurveTo(r * .63, -84 + i * 7, w * .49, 138 + i * 4, w * .11, -40 + 45 * phase + i * 9)
      const color = leaving ? '#496381' : sea
      line(c, p, gradient(c, 0, 0, r, 0, color + '00', i % 3 ? color : gold, color + '00'), i === 2 ? 4 : 1)
    }
    if (!leaving) {
      c.translate(w * .61 - 39, 10)
      serpent(c, 56, t * 2 - 1.57, rise * 3.7)
    }
    c.restore()
  }
  if (leaving) {
    jewel(c, 51 * (1 - out(ramp(t, .32, .71))), ramp(t, 0, .28))
    rubble(c, ramp(t, .28, 1), 139, 28)
  } else tiara(c, rise * .84)
  sparks(c, t, 168, 24, leaving ? sea : gold)
}

function rain(c: Pen, t: number) {
  c.rotate(.5)
  for (let i = 0; i < 28; i++) {
    const x = (noise(i) - .5) * 356
    const f = ramp(t, noise(i + 9) * .53, .47 + noise(i + 9) * .53)
    if (f <= 0 || f >= 1) continue
    const y = -192 + Math.min(.8, f) * 389
    if (f < .8) shaft(c, x, y, Math.PI / 2, 105, 6 + noise(i + 27) * 9)
    else blossom(c, x, y, 26 * Math.sin((f - .8) * 5 * Math.PI), f * 5)
  }
}

export function paint(c: Pen, kind: Kind, t: number, pose: Pose = {}) {
  const { angle = 0, power = 1, span = 480, time = t * 1.3 } = pose
  const rise = out(ramp(t, 0, .28))
  const f = out(t)
  if (kind !== 'charge') c.globalAlpha *= 1 - ramp(t, .78, 1)
  c.globalAlpha *= ramp(t, 0, .045)
  switch (kind) {
    case 'clockwise': petrify(c, t, angle); break
    case 'counterclockwise': freeHeart(c, t, angle); break
    case 'context': kick(c, t); break
    case 'middle': haki(c, t); break
    case 'charge':
      c.scale(Math.cos(angle), 1)
      c.scale(rise, rise)
      bow(c, out(t), time)
      break
    case 'release':
      c.scale(Math.cos(angle), 1)
      volley(c, t, power)
      break
    case 'combo':
      for (let i = 0; i < 9; i++) {
        const a = i * tau / 9 + 1.32 * t
        const d = 26 + 165 * f
        shaft(c, d * Math.cos(a), d * Math.sin(a), a + .28, 130 * f, 11)
      }
      wave(c, 61 * rise)
      jewel(c, 31 * rise)
      sparks(c, t, 165, 33)
      break
    case 'click':
      c.rotate(angle - .31 * Math.cos(angle))
      halo(c, 0, 0, 74, blush, 1 - t)
      wave(c, 48 * f, blush, 3)
      shaft(c, f * 126, 0, 0, f * 135, 18 * rise)
      sparks(c, t, 89, 18)
      break
    case 'arrival':
    case 'departure':
      tide(c, t, kind === 'departure', span)
      break
    case 'hover':
    case 'stroke':
      for (let i = 0; i < 52; i++) {
        const u = t * 62 - i
        if (u < 0 || u > 32) continue
        c.save()
        c.translate((i - 26) * 7, Math.cos(i * .17) * 41)
        trailMark(c, kind, i, u / 32, -.77 * Math.sin(i * .17))
        c.restore()
      }
      break
    case 'wheel':
      c.scale(1, Math.cos(angle))
      for (let i = 0; i < 4; i++) {
        c.translate(0, -14 * f)
        flare(c, arc(22 + (146 - i * 28) * f, .2 + i, tau * .84, .25), i === 2 ? gold : sea, 2)
      }
      blossom(c, -17 * f, 13, 24 * rise, t * 3, true)
      break
    case 'flick':
      c.rotate(angle)
      for (const n of [-1, 0, 1]) shaft(c, 42 * f - 17 * Math.abs(n), n * 21 * f, n * .12, 235 * rise, n ? 7 : 15)
      glint(c, 0, 0, 28 * rise)
      break
    case 'dwell':
      halo(c, 0, -29, 77, blush, .5)
      for (let i = 0; i < 5; i++) {
        const age = (t + i / 5) % 1
        c.save()
        c.translate(Math.sin(i * 4 + age * 3) * 42, -94 * age)
        c.rotate(.27 * Math.cos(i * 2))
        jewel(c, Math.sin(Math.PI * age) * (8 + i * 3))
        c.restore()
      }
      break
    case 'selection': {
      const extent = Math.min(span, innerWidth) * .5 * f
      line(c, path(-extent, 1, extent, 1), gold, 1.8)
      for (const side of [1, -1]) glint(c, side * extent, 0, 9 * rise)
      jewel(c, 7 * rise)
      break
    }
    case 'writing':
      c.translate(9 * t, -24 * f)
      c.rotate(.35)
      jewel(c, 6 * rise)
      glint(c, -7, -5, 4 * rise)
      break
    case 'task':
      blossom(c, 0, 0, 31 * rise, t * 2.7)
      jewel(c, 16 * rise)
      line(c, path(-7, 0, -1, 6, 9, -6), white, 3)
      sparks(c, t, 65, 15)
      break
    case 'save':
    case 'blush':
      if (kind === 'save') c.scale(.61, .61)
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4
        silk(c, 180 * f * Math.cos(a), 123 * f * Math.sin(a) + 71 * t * t, 12 + 18 * noise(i), a + t * 3, i % 3 ? blush : gold)
      }
      envelope(c, t, kind === 'blush')
      break
    case 'milestone':
    case 'lagoon':
      if (kind === 'lagoon') {
        c.scale(1.18, .81)
        for (const side of [0, Math.PI]) serpent(c, 104, side + t * 4, rise * 2.53, true)
      } else {
        for (let i = 0; i < 9; i++) {
          const a = i * tau / 9 - t
          blossom(c, 122 * f * Math.cos(a), 92 * f * Math.sin(a), 32 * rise, a + t, i % 2 === 0)
        }
      }
      blossom(c, 0, 0, 78 * rise, -t, true)
      jewel(c, 24 * rise)
      sparks(c, t, 145, 30)
      break
    case 'dawn':
      halo(c, 0, 0, 166, gold, .74)
      for (let i = 0; i < 27; i++) {
        const a = i * tau / 27 + t * .4
        const d = (i % 3 ? 122 : 154) * rise
        glint(c, Math.cos(a) * d, Math.sin(a) * d, 16 * rise, gold, a)
      }
      tiara(c, rise * 1.16)
      break
    case 'breeze':
      for (let i = 0; i < 3; i++) {
        const u = ramp(t, i * .1, .82 + i * .086)
        wave(c, 182 * out(u), i === 1 ? gold : blush, 9 - u * 7)
      }
      jewel(c, 41 * rise, ramp(t, .62, .86))
      sparks(c, t, 158, 26, wine)
      break
    case 'marble':
      c.rotate(-.45)
      jewel(c, 86 * (1 - out(ramp(t, .37, .69))), 1)
      flare(c, path(-210 * rise, 0, 210 * rise, 0), blush, 6)
      rubble(c, ramp(t, .34, 1), 181, 43)
      break
    case 'shower': rain(c, t); break
  }
}
