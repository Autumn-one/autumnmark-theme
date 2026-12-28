import type { Pen } from './api'
import {
  amber,
  arc,
  blue,
  clamp,
  dot,
  ease,
  flower,
  formation,
  frac,
  glint,
  glow,
  gradient,
  leaf,
  pearl,
  petal,
  rose,
  scatter,
  shape,
  tau,
  teal
} from './art'
import { dragon, fire, furnace, ninefold, slip } from './relics'

function move(zh: string, en: string, duration: number, radius: number) {
  return { zh, en, duration, radius }
}

export const moves = {
  clockwise: move('顺时针 · 天离丹成', 'Clockwise · Tianli Pill', 3300, 332),
  counterclockwise: move('逆时针 · 青龙护阵', 'Counterclockwise · Azure Dragon', 3600, 344),
  click: move('左键 · 丹火初燃', 'Click · First flame', 740, 89),
  context: move('右键 · 玉简开印', 'Right click · Jade ward', 1600, 189),
  charge: move('长按 · 百草归炉', 'Hold · Gather the herbs', 1450, 200),
  release: move('松手 · 金焰破鼎', 'Release · Unseal the furnace', 1950, 219),
  middle: move('中键 · 九离尸骨阵', 'Middle click · Ninefold array', 2550, 297),
  arrival: move('进入 · 药圃逢春', 'Enter · Garden in spring', 1820, 233),
  departure: move('离开 · 归香入瓶', 'Leave · Essence returns', 1720, 215),
  hover: move('移动 · 叶尖凝露', 'Move · Dew trail', 1800, 183),
  wheel: move('滚轮 · 灵雾卷花', 'Scroll · Flower mist', 1220, 142),
  double: move('双击 · 并蒂丹华', 'Double click · Twin blossoms', 1440, 170),
  combo: move('三击 · 五品丹霞', 'Triple click · Five lights', 1800, 209),
  dwell: move('悬停 · 一盏清露', 'Dwell · Morning dew', 1440, 112),
  flick: move('快划 · 飞叶穿云', 'Flick · Flying leaf', 880, 155),
  stroke: move('拖动 · 引火为线', 'Drag · Trace a flame', 1800, 183),
  selection: move('选中 · 丹方描金', 'Select · Gilded recipe', 1250, 174),
  writing: move('落笔 · 芽生', 'Type · New leaf', 610, 40),
  reward: move('完成 · 灵药结果', 'Task · Harvest', 1490, 132),
  save: move('保存 · 玉印封方', 'Save · Seal the formula', 1470, 130),
  grove: move('卷壹 · 洛河采露', 'I · Dew at Luohe', 2250, 220),
  elixir: move('卷贰 · 天离丹成', 'II · At the furnace', 2500, 243),
  promise: move('卷叁 · 青龙寄简', 'III · A jade farewell', 2800, 268),
  curtain: move('卷肆 · 云天花雨', 'IV · Flower rain', 2450, 246),
  spring: move('卷伍 · 一世白花', 'V · A mortal spring', 2900, 242)
}

export type Move = keyof typeof moves
export const chapters: Move[] = ['grove', 'elixir', 'promise', 'curtain', 'spring']

function ribbons(c: Pen, t: number, warm: boolean, count: number, radius: number) {
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count + t * (warm ? 1 : -1) * tau
    c.save()
    c.rotate(a)
    c.scale(radius / 165, radius / 165)
    const color = warm ? '#f5491a' : '#1287ac'
    const g = gradient(c, 0, -155, 0, 147, color + '00', color + '9c', warm ? '#ffba36' : '#41e1d5', '#fffbc9')
    shape(c, 'M-59 -167C190 -177 227 67 38 144Q129 98 134 12Q157 -135 -59 -167', g)
    shape(c, 'M-48 -173C211 -153 216 106 37 144M145 -52Q184 85 35 163', undefined, g, 2)
    shape(c, 'M100 -86Q217 74 22 149Q186 72 100 -86', '#fff8d9cd')
    glint(c, 42, 143, 11, color)
    c.restore()
  }
}

function burst(c: Pen, t: number, color: string) {
  const p = clamp(t)
  if (p === 0 || p === 1) return
  c.save()
  c.globalAlpha *= (1 - p) ** 1.4
  const r = 215 * ease(p)
  arc(c, r, color, 8 * (1 - p) + 0.6)
  arc(c, r * 0.93, '#fffaf1', 3)
  for (let i = 0; i < 36; i++) {
    c.rotate(tau / 36)
    c.fillStyle = color
    c.fillRect(0, r * 0.8, 1.4, frac(i * 0.43) * 68)
  }
  c.restore()
}

function brew(c: Pen, t: number, opening: number, size: number) {
  const lift = Math.sin(opening * 1.75)
  c.save()
  c.translate(0, 22 + 15 * lift)
  fire(c, 0, 54, 84 + 48 * lift, t * 3)
  furnace(c, opening, size)
  if (opening > 0) {
    const y = -27 * size - lift * (87 + 8 * Math.sin(t * 18))
    const r = opening * 30
    glow(c, 0, y, r * 3.8, '#ff741e')
    c.save()
    c.translate(0, y)
    c.rotate(t * 4)
    c.scale(opening, opening)
    const light = gradient(c, 0, -136, 0, -18, '#ffb74400', '#ffdd7857', '#fff9d1df')
    for (let i = 0; i < 18; i++) {
      c.rotate(tau / 18)
      c.save()
      c.scale(0.35 + frac(i * 0.32), 0.79 + 0.24 * Math.sin(t * 24 + i))
      shape(c, 'M-7 -136L7 -136L1 -24L-1 -24Z', light)
      c.restore()
    }
    c.restore()
    pearl(c, 0, y, r, true)
    glint(c, -0.42 * r, y - 0.53 * r, 0.63 * r, amber)
    c.translate(0, y)
    c.rotate(-0.45)
    c.scale(1, 0.29)
    for (let i = 0; i < 3; i++) {
      const a = 20 * t + (tau * i) / 3
      arc(c, r * 1.84, '#fffdd2', 4, a, 1.87)
      arc(c, r * 1.98, amber, 1.5, a, 1.77)
    }
  }
  c.restore()
}

function herbs(c: Pen, t: number, r: number, n: number) {
  for (let i = 0; i < n; i++) {
    const f = frac(t + i * 0.618)
    const a = i * 1.9 + t * 4
    const d = r * (1 - f)
    const x = Math.sin(a) * d
    const y = Math.cos(a) * d
    c.save()
    c.globalAlpha *= Math.sin(f * Math.PI)
    if (i % 4) leaf(c, x, y, 13 + (i % 9), a + f * 8)
    else flower(c, x, y, 13, a, true)
    c.restore()
  }
}

function vial(c: Pen, t: number) {
  const glaze = gradient(c, -38, 0, 38, 0, '#256b7c', '#9ae9d8', '#f9ffed', '#65cbcb', '#195066')
  shape(c, 'M-14 -56C-9 -13 -42 -22 -42 22Q-42 52 -23 53H23Q42 52 42 22C42 -22 9 -13 14 -56Z', glaze, teal, 2)
  shape(c, 'M-18 -57H18V-47H-18ZM-22 52H22V58H-22Z', amber, '#9d5a30', 2)
  flower(c, 0, 19, 24, -0.15)
  c.save()
  c.translate(0, -63 - 86 * (1 - ease((t - 0.53) * 3)))
  shape(c, 'M-12 13L-15 -6Q0 -17 15 -6L12 13Z', '#a53f35', '#f6bc66', 2)
  pearl(c, 0, -8, 7, true)
  c.restore()
}

function bough(c: Pen, t: number, bloom: boolean) {
  c.save()
  c.translate(0, 50)
  const grow = ease(t * 2)
  c.scale(grow, grow)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    if (side === -1) c.rotate(-0.43)
    shape(c, 'M0 7Q48 -21 81 -10L124 -41L174 -57L125 -37L85 -5L48 -5L0 16Z', bloom ? '#5e4952' : '#23625f')
    shape(
      c,
      'M44 -7L65 -67L91 -101M86 -10Q118 -22 159 4M112 -26L130 -73',
      undefined,
      bloom ? '#795969' : '#21776c',
      3
    )
    const buds = [
      [48, -13],
      [69, -64],
      [91, -101],
      [97, -14],
      [130, -67],
      [159, 3],
      [172, -57]
    ]
    buds.forEach(([x, y], i) => {
      const r = (18 + 10 * Math.sin(i + 1.2)) * ease(t * 3.3 - i * 0.135)
      if (bloom) flower(c, x, y, r, 0.24 * i + 0.1 * Math.sin(t * 8))
      else {
        leaf(c, x, y, r * 1.45, 1.25)
        leaf(c, x, y, r * 1.72, 0.42)
        pearl(c, x - 2, y + 6, 5 * Math.sin(Math.PI * t))
      }
    })
    c.restore()
  }
  c.restore()
}

export function draw(c: Pen, kind: Move, t: number, angle = 0, power = 1) {
  const open = ease(t * 4.2)
  const spin = t * tau
  c.save()
  if (kind !== 'charge') c.globalAlpha *= Math.min(1, t * 14, clamp((1 - t) * 4))
  switch (kind) {
    case 'clockwise':
      glow(c, 0, 0, 230, '#ff952d')
      formation(c, 177 * open, spin * 0.42, '#bb4b1d', 8)
      ribbons(c, t, true, 3, 195 * open)
      herbs(c, t * 1.32, 198 * (1 - t), 24)
      brew(c, t, ease((t - 0.27) * 4), 0.99 * open)
      scatter(c, t * 2, amber, 87, 218)
      burst(c, (t - 0.44) * 2.6, '#ff691e')
      break
    case 'counterclockwise':
      glow(c, 0, 0, 214, '#27c4cd')
      formation(c, 134 * open, -spin * 0.45, blue, 6)
      formation(c, 97 * open, spin * 0.26, teal, 6)
      ribbons(c, t, false, 2, 196 * open)
      slip(c, t, open)
      dragon(c, t, 159 * open, angle)
      scatter(c, t * 1.6, blue, 62, 214, true)
      break
    case 'charge':
      formation(c, 91 + 54 * power, -spin * 0.36, teal, 5)
      herbs(c, spin * 0.24, 206, 28)
      glow(c, 0, 0, 121, amber)
      furnace(c, 0, 0.62 + 0.3 * power)
      arc(c, 160, '#df7117', 6, -Math.PI / 2, tau * power)
      glint(c, Math.sin(tau * power) * 160, -Math.cos(tau * power) * 160, 12, amber)
      break
    case 'release':
      ribbons(c, t, true, 4, 146 * open)
      brew(c, t, open, 1)
      burst(c, t * 1.36, '#e5511d')
      scatter(c, t, amber, 64, 220)
      break
    case 'middle':
      glow(c, 0, 0, 206, '#32bbce')
      c.scale(open, open)
      ninefold(c, t)
      scatter(c, t * 2, teal, 56, 196)
      break
    case 'context':
      formation(c, 153 * open, spin * 0.4, teal, 6)
      slip(c, t, 1.12 * open)
      burst(c, t, teal)
      break
    case 'click':
      arc(c, 143 * open, amber, 5, spin, 4)
      fire(c, 0, 68, 127, t * 1.1)
      scatter(c, t, amber, 34, 198)
      break
    case 'double':
      for (const side of [-1, 1]) {
        flower(c, side * 67 * open, side * 36, 91 * open, side * spin * 0.32, side === 1)
        glint(c, side * 67 * open, side * 36, 26, amber)
      }
      scatter(c, t, rose, 38, 205)
      break
    case 'combo':
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5 + spin
        const r = 130 * Math.sin(Math.PI * t)
        const x = r * Math.sin(a)
        const y = r * Math.cos(a)
        fire(c, x, y, 61, t * 3)
        pearl(c, x, y, 24, true)
      }
      flower(c, 0, 0, 69 * open, -t)
      burst(c, (t - 0.42) * 2, amber)
      break
    case 'arrival':
    case 'spring':
      bough(c, t, true)
      for (let i = 0; i < 23; i++) {
        const p = frac(t + i * 0.713)
        petal(c, 177 * Math.sin(i * 2.1 + p * 0.62), p * 303 - 146, 10 + 8 * Math.sin(i), spin + i)
      }
      if (kind === 'spring') {
        glow(c, 0, -22, 129, amber)
        flower(c, 0, -22, 82 * open, t)
      }
      scatter(c, t, amber, 37, 200)
      break
    case 'departure':
      herbs(c, t * 0.73, 181 * (1 - t), 26)
      vial(c, t)
      glint(c, 0, -62, 14, teal)
      scatter(c, t, teal, 46, 203, true)
      break
    case 'dwell':
    case 'grove':
      if (kind === 'grove') bough(c, t, false)
      c.save()
      c.translate(0, 51)
      c.scale(1, 0.26)
      for (let i = 0; i < 3; i++) arc(c, 168 * frac(0.72 * t + i / 3), teal, 4)
      c.restore()
      leaf(c, 0, 40, 82 * open, -1.09)
      leaf(c, 0, 40, 72 * open, 1.2)
      pearl(c, 0, 24 - 131 * (1 - open), 31)
      if (kind === 'grove') scatter(c, t, teal, 54, 205)
      break
    case 'wheel':
    case 'curtain':
      if (kind === 'curtain') {
        for (const side of [-1, 1]) {
          c.save()
          c.scale(side, 1)
          c.translate(123 * open, 0)
          shape(
            c,
            'M-25 -195C147 -80 -80 0 66 192L21 183C-116 46 80 -116 -44 -195',
            gradient(c, 0, -183, 0, 192, '#ffcdd300', '#e4627c87', '#f9a8a000'),
            '#c4795159',
            1
          )
          c.restore()
        }
        flower(c, 0, 0, 63 * open, spin * 0.28, true)
      }
      for (let i = 0; i < (kind === 'wheel' ? 14 : 52); i++) {
        const p = frac(t * 0.88 + i * 0.681)
        const x = (kind === 'wheel' ? 73 : 168) * Math.sin(i * 5 + p * 3)
        const y = (p - 0.5) * 358 * (angle < 0 ? -1 : 1)
        petal(c, x, y, 14 + 10 * Math.sin(i), i + spin, true)
        if (i % 4 === 0) glint(c, x, y, 7, amber)
      }
      break
    case 'promise':
      c.rotate(-0.58 + t * 0.4)
      ribbons(c, t, false, 2, 159 * open)
      slip(c, t, 1.38 * open)
      scatter(c, t, teal, 55, 199)
      break
    case 'elixir':
      fire(c, 0, 89, 161, t * 2)
      brew(c, t, ease((t - 0.19) * 4), 1.12 * open)
      scatter(c, t, amber, 70, 212)
      break
    case 'flick':
      c.rotate(angle)
      c.translate(210 * open - 179, 0)
      shape(c, 'M-176 0Q-88 -39 45 0Q-72 -19 -176 0', teal)
      leaf(c, 0, 0, 74, 1.67)
      glint(c, 4, 0, 19, teal)
      break
    case 'selection':
      c.fillStyle = gradient(c, -140, 0, 140, 0, '#ffd56700', '#f9c04b7c', '#ffd56700')
      c.fillRect(-140, -11, 280, 22)
      c.fillStyle = amber
      c.fillRect(-140, 11, 280 * open, 2.3)
      flower(c, -140 + 280 * open, 10, 24, spin)
      break
    case 'writing':
    case 'reward':
      for (let i = 0; i < 4; i++) leaf(c, 0, 35, 92 * open, (i - 1.5) * 0.81)
      if (kind === 'reward') {
        glow(c, 0, -22, 101, amber)
        pearl(c, 0, -22, 42 * open, true)
        scatter(c, t, amber, 34, 202)
      }
      break
    case 'save':
      c.rotate(-0.1)
      c.scale(1.34 - 0.56 * open, 1.34 - 0.56 * open)
      shape(c, 'M-83 -83H83V83H-83Z', '#a33337', '#d29448', 6)
      shape(c, 'M-76 -76H76V76H-76Z', undefined, '#fff0b2', 3)
      shape(c, 'M-60 58Q-41 34 -41 -10V-57H46V53H21M-67 3H67M-12 -38L14 -14', undefined, '#fff8d2', 10)
      burst(c, (t - 0.12) * 1.3, rose)
      break
    case 'stroke':
    case 'hover':
      for (let i = 0; i < 22; i++) {
        const p = t - i * 0.012
        const x = 335 * (p - 0.4)
        const y = Math.sin(8 * p) * 58
        trailMark(c, x, y, 1 - i / 22, i, kind === 'stroke')
      }
  }
  c.restore()
}

export function trailMark(c: Pen, x: number, y: number, fade: number, i: number, hot: boolean) {
  c.save()
  c.globalAlpha *= fade
  if (hot) {
    glow(c, x, y, 17 * fade, amber)
    dot(c, x, y, 3 * fade, '#e2532a')
  } else {
    if (i % 5 === 0) leaf(c, x, y, 11 * fade, i * 2.4)
    pearl(c, x, y, 3.3 * fade)
    if (i % 4 === 0) glint(c, x, y, 5 * fade, teal)
  }
  c.restore()
}
