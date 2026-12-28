import type { Pen, Point } from './api'
import { carmine, clip, drift, elements, frost, gilt, glint, halo, ice, line, noise, phase,
  pulse, ring, rise, rose, seal, splinter, tau } from './art'
import { avalanche, bloom, burst, fiveSpirits, fourSpirits, gather, sever, shock, slash } from './rituals'

type Design = [title: string, gesture: string, english: string, trigger: string, ms: number, radius: number]
export const skills = {
  clockwise: ['五行之灵', '顺时针画圈', 'Five Spirits', 'Circle clockwise', 2900, 260],
  counterclockwise: ['慧剑斩情', '逆时针画圈', 'Sword of Insight', 'Circle counterclockwise', 2560, 252],
  click: ['蓝玫初绽', '单击', 'Ice Rose', 'Click', 890, 68],
  context: ['四灵杀阵', '右键', 'Four Spirits', 'Right-click', 1600, 174],
  middle: ['冰川崩雪', '中键', 'Icefall', 'Middle-click', 1620, 200],
  charge: ['双蕊聚灵', '长按左键', 'Twin Stamens', 'Hold left button', 1350, 136],
  release: ['绝情花开', '蓄力后松开', 'Rose of Severance', 'Release after charging', 2150, 236],
  double: ['分神变', '双击', 'Divided Soul', 'Double-click', 1500, 165],
  combo: ['灵光连星', '连续点击三次', 'Constellation', 'Triple-click', 1430, 144],
  hover: ['飞雪留痕', '移动鼠标', 'Snow Trail', 'Move pointer', 1450, 137],
  stroke: ['牵丝引玉', '按住拖动', 'Silk and Jade', 'Drag pointer', 1520, 143],
  flick: ['寒芒过隙', '快速划过', 'Frost Slash', 'Flick', 710, 140],
  dwell: ['六出凝霜', '悬停', 'Sixfold Frost', 'Dwell', 1370, 82],
  wheel: ['雪域长风', '滚动滚轮', 'Snow Gale', 'Scroll', 870, 123],
  arrival: ['踏雪入境', '进入编辑区', 'First Snow', 'Enter editor', 1450, 156],
  departure: ['飞花辞境', '离开编辑区', 'Parting Petals', 'Leave editor', 1410, 171],
  open: ['雪国天门', '进入文档', 'Snowbound Pass', 'Open document', 2030, 225],
  close: ['残花渡水', '离开文档', 'Last Reflection', 'Leave document', 1380, 193],
  selection: ['金缕封笺', '选中文字', 'Golden Threads', 'Select text', 980, 95],
  writing: ['冰笔点星', '输入文字', 'Star Ink', 'Type', 540, 35],
  task: ['朱砂落印', '完成任务', 'Vermilion Seal', 'Complete task', 920, 77],
  save: ['冰心留影', '保存文档', 'Frozen Heart', 'Save', 1380, 110],
  heading: ['雪冠初成', '写下标题', 'Winter Crown', 'Write a heading', 1280, 114],
  milestone: ['万瓣归春', '每千字', 'Petal Storm', 'Every 1,000 characters', 2020, 226]
} satisfies Record<string, Design>

export type Skill = keyof typeof skills
export const chapters: Skill[] = ['middle', 'clockwise', 'release', 'counterclockwise', 'close']
export interface Cast extends Point {
  kind: Skill
  radius: number
  angle: number
  start: number
}

function parting(c: Pen, r: number, t: number, lake: boolean) {
  if (lake) {
    c.save()
    c.scale(1, .24)
    for (let i = 0; i < 4; i++) {
      shock(c, r * 1.62, phase(t, i * .094, 1), ice)
    }
    c.restore()
  }
  const fade = phase(t, .24, .94)
  c.save()
  c.globalAlpha *= 1 - fade
  rose(c, r * .41 * (1 - fade ** 2), 1, t)
  c.restore()
  for (let i = 0; i < 26; i++) {
    const u = phase(t, .47 * noise(i), 1)
    const x = r * (u * (1.1 + 1.7 * noise(28 + i)) - .24 + .47 * noise(i))
    const y = r * ((noise(i + 35) - .52) * u * 1.85 - Math.sin(6 * u + i) * .24 - .77 * u + .22 * u * u)
    drift(c, x, y, r * (.036 + .053 * noise(i + 7)) * pulse(u), -5 * u + i, !lake && i % 3 === 0)
  }
}

function threshold(c: Pen, r: number, t: number, gate: boolean) {
  const open = rise(t * 2.7)
  const driftOut = phase(t, .33, 1)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 12; i++) {
      const x = r * (.33 + i * .1 + .5 * driftOut)
      const height = r * (.15 + .54 * noise(i + 3)) * open
      splinter(c, x, r * (gate ? .93 : .4) + driftOut * r, height, .08 * i)
      glint(c, x, r * (gate ? .93 : .4) + driftOut * r - height, .07 * r, '#fff4be')
    }
    ring(c, r * .78 * open, gilt, 1.7, -1.6, -.18)
    c.restore()
  }
  halo(c, 0, 0, r * .82, '#219aec', .5)
  if (gate) seal(c, 0, 0, r * open * .73, -t * .36)
  frost(c, 0, 0, r * open * (gate ? .43 : .61), t * .79)
  for (let i = 0; i < 39; i++) {
    const x = r * (noise(i) * 2.6 - 1.3 - .31 * t)
    const y = r * (noise(i * 2) * 1.3 - 1.25 + t)
    frost(c, x, y, r * (.024 + noise(14 + i) * .047), i + t)
  }
}

export function ribbon(c: Pen, points: Point[], drag: boolean, age: number) {
  const n = points.length
  if (!n) return
  c.save()
  c.globalAlpha *= clip(1 - age)
  for (let i = 0; i < n; i++) {
    const { x, y } = points[i]
    const w = (i + 1) / n
    if (i) {
      const last = points[i - 1]
      c.beginPath()
      c.moveTo(last.x, last.y)
      c.lineTo(x, y)
      line(c, drag ? '#c2244b95' : '#318ce181', w * (drag ? 5 : 3))
      line(c, drag ? '#ffcd91' : '#f1ffff', w * 1.2)
    }
    if (i % 3 === 0) drift(c, x, y - 9 * Math.sin(x * .12), 9 * w, x / 50 + age * 2, drag)
    if (i === n - 1) {
      halo(c, x, y, 17, drag ? carmine : ice)
      glint(c, x, y, 10)
    }
  }
  c.restore()
}

export function draw(c: Pen, cast: Cast, t: number) {
  const { kind, radius: r, x, y, angle } = cast
  const p = rise(t * 3)
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.globalAlpha *= clip(t * 12) * (kind === 'charge' ? 1 : 1 - phase(t, .72, 1))
  c.lineCap = 'round'
  switch (kind) {
    case 'clockwise':
      fiveSpirits(c, r, t)
      break
    case 'counterclockwise':
      sever(c, r, t)
      break
    case 'middle':
      avalanche(c, r, t)
      break
    case 'context':
      fourSpirits(c, r, t)
      break
    case 'charge':
      gather(c, r, t)
      break
    case 'release':
      bloom(c, r, t)
      break
    case 'double':
      for (const side of [1, -1]) {
        c.save()
        const turn = p * 1.65 + t * 2.9
        c.rotate(turn + side * tau / 4)
        ring(c, r * .58 * p, side === 1 ? ice : carmine, 2, -2.8, 0)
        c.translate(r * .58 * p, 0)
        halo(c, 0, 0, r * .59, side > 0 ? ice : carmine)
        rose(c, r * .31, p, turn)
        burst(c, r * .57, t, 12, side < 0)
        c.restore()
      }
      break
    case 'click':
      shock(c, r * 1.4, t, ice)
      burst(c, r * 1.36, t, 14)
      rose(c, r * .83 * p, p, .84 * p + t * .44)
      glint(c, 0, 0, r * .4 * pulse(t * 2.6))
      break
    case 'combo':
      for (let i = 0; i < 5; i++) {
        const q = phase(t, i * .065, .79 + i * .05)
        c.rotate(tau / 5)
        const dx = r * .75 * rise(q * 2)
        ring(c, dx, elements[i], 2, 0, q * 2)
        halo(c, dx, 0, r * .32, elements[i], pulse(q))
        glint(c, dx, 0, r * .23 * pulse(q), elements[i])
        glint(c, dx, 0, r * .13 * pulse(q))
      }
      frost(c, 0, 0, .46 * r * p, t)
      break
    case 'hover':
    case 'stroke': {
      const points = Array.from({ length: 26 }, (_, i) => {
        const u = (t + .009 * i) * tau
        return { x: -Math.cos(u) * r, y: Math.sin(u * 2) * .36 * r }
      })
      ribbon(c, points, kind === 'stroke', 0)
      break
    }
    case 'flick':
      slash(c, r, t, 0)
      burst(c, r * .52, t, 13)
      break
    case 'dwell':
      frost(c, 0, 0, r * p, -t)
      for (let i = 0; i < 6; i++) {
        c.rotate(tau / 6)
        glint(c, Math.sin(t) * r * p * .8, Math.cos(t) * r * p * .8, r * .12 * pulse(t), gilt)
      }
      break
    case 'wheel':
      for (let i = 0; i < 21; i++) {
        const dy = (noise(i) - 1 + t * 1.44) * r
        const dx = r * ((noise(i * 3) - .5) * 1.35 + Math.sin(i + t * 3) * .31)
        if (i % 3) frost(c, dx, dy, r * .093, i + t * 3)
        else drift(c, dx, dy, r * .13, i + t * 3, true)
      }
      break
    case 'arrival':
    case 'open':
      threshold(c, r, t, kind === 'open')
      break
    case 'departure':
    case 'close':
      parting(c, r, t, kind === 'close')
      break
    case 'selection':
      for (const side of [1, -1]) {
        const dx = side * r * p
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(dx * .52, -10 * pulse(t * 2), dx, 0)
        line(c, gilt, 1.7)
        glint(c, dx, 0, 16 * p, carmine)
        glint(c, dx, 0, 9 * p)
      }
      break
    case 'writing':
      drift(c, 3 + 12 * t, -r * .68 * t, r * .27 * p, 4 * t)
      glint(c, 0, 0, r * .37 * pulse(t), gilt)
      break
    case 'task':
      shock(c, r, t, carmine)
      seal(c, 0, 0, r * p * .7, .7 * p)
      c.rotate(Math.PI / 4)
      c.fillStyle = carmine
      c.fillRect(-r * .21, -r * .21, r * .42, r * .42)
      frost(c, 0, 0, r * .25, -t)
      burst(c, r, t, 11, true)
      break
    case 'save':
      frost(c, 0, 0, r * p, -t)
      rose(c, r * .39 * p, p, t)
      for (let i = 0; i < 6; i++) {
        c.rotate(tau / 6)
        splinter(c, 0, -r * (.84 - .37 * p), r * .19, tau / 4)
      }
      break
    case 'heading':
      for (let i = -4; i <= 4; i++) {
        c.save()
        c.rotate(i * .31)
        const d = r * p * (.65 + .23 * Math.cos(i * 2))
        splinter(c, 0, -d * .48, d * .5, 0)
        glint(c, 0, -d, .13 * r * p, gilt)
        c.restore()
      }
      rose(c, r * .35, p, t)
      break
    case 'milestone':
      seal(c, 0, 0, r * .75 * p, t)
      for (let i = 0; i < 8; i++) {
        c.save()
        c.rotate(tau * i / 8 + t * 1.7)
        c.translate(0, r * .56 * p)
        rose(c, .17 * r * p, p, t)
        c.restore()
      }
      burst(c, r * 1.3, t, 76, true)
      rose(c, r * .3, p, -t)
      break
  }
  c.restore()
}
