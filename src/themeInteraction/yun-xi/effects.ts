import { butterfly, clamp, glow, gold, halo, ice, lilac, out, pearl, pendant, ring, seed, sparks, star, turn, wave, type Pen } from './brush'
import { destiny, gather, lotus, unbroken } from './rites'

// Duration (ms), radius (CSS pixels) at full intensity and both gallery labels.
export const effects = {
  clockwise: [2440, 310, '顺时针画圈 · 天命神环', 'Clockwise · Ascension'],
  counterclockwise: [2540, 320, '逆时针画圈 · 白莲裂空', 'Counterclockwise · White lotus'],
  click: [790, 95, '左键 · 灵犀坠', 'Click · Lingxi drop'],
  double: [1150, 168, '双击 · 双坠相应', 'Double click · Twin lights'],
  context: [1380, 195, '右键 · 宝镜护身', 'Right click · Mirror ward'],
  charge: [1280, 172, '长按 · 天命凝晶', 'Hold · Condensation'],
  release: [1750, 330, '松开 · 不灭印记', 'Release · Immortal mark'],
  middle: [1230, 268, '中键 · 金角破禁', 'Middle click · Sealbreaker'],
  hover: [960, 120, '移动 · 紫绡引蝶', 'Move · Silk and wings'],
  wheel: [1020, 219, '滚轮 · 平原长风', 'Scroll · Wind on the plain'],
  flick: [680, 202, '甩动 · 破空神光', 'Flick · Golden arc'],
  stroke: [960, 180, '拖动 · 披帛绕指', 'Drag · Silk spiral'],
  dwell: [1710, 122, '悬停 · 蝶栖花钿', 'Dwell · A butterfly rests'],
  combo: [1220, 191, '连击 · 晶环叠印', 'Combo · Layered seals'],
  arrival: [1630, 296, '进入 · 云开天神山', 'Enter · Parting clouds'],
  departure: [1450, 281, '离开 · 归蝶入暮', 'Leave · Homeward flight'],
  scene: [1510, 153, '点击封面 · 五境流光', 'Cover · Five realms'],
  selection: [860, 150, '划选 · 灵犀金线', 'Select · Gilded thread'],
  writing: [530, 46, '输入 · 霞光落笔', 'Type · Dawn spark'],
  reward: [1150, 136, '勾选 · 小莲初绽', 'Task · First bloom'],
  save: [1540, 168, '保存 · 守灯石村', 'Save · Village lights']
} as const
export type Effect = keyof typeof effects
export interface Cast {
  kind: Effect
  angle?: number
  slot?: number
  direction?: number
}

function mirror(c: Pen, t: number) {
  const size = out(t * 4)
  c.scale(size, size)
  glow(c, 0, 0, 224, ice, 0.44)
  c.rotate(-0.25)
  c.scale(0.68 + 0.3 * size, 1)
  halo(c, 163, t * 1.1, gold)
  ring(c, 133, pearl, 3)
  c.save()
  c.beginPath()
  c.arc(0, 0, 131, 0, turn)
  c.clip()
  const shift = 428 * t - 288
  const metal = c.createLinearGradient(shift, -70, shift + 240, 82)
  metal.addColorStop(0, '#402584aa')
  metal.addColorStop(0.42, '#8de8ff8c')
  metal.addColorStop(0.5, '#fffdf7ef')
  metal.addColorStop(0.57, '#b8c5ff99')
  metal.addColorStop(1, '#4e367daa')
  c.fillStyle = metal
  c.fillRect(-135, -135, 270, 270)
  pendant(c, 89, t)
  c.restore()
  star(c, 132 * Math.cos(6 * t), 132 * Math.sin(6 * t), 48, pearl)
  ring(c, 169 + t * 56, ice + '77', 2)
}

function horn(c: Pen, t: number, full: boolean) {
  const blade = new Path2D('M-226 28Q-23 -49 226 0Q-34 -18 -226 28Z')
  c.rotate(-0.42)
  if (full) {
    c.save()
    c.rotate(t * 0.85)
    for (const side of [-1, 1]) {
      c.save()
      c.translate(0, side * out((t - 0.26) * 1.5) * 62)
      ring(c, 124, lilac, 3, side > 0 ? 0 : Math.PI, side > 0 ? Math.PI : turn)
      ring(c, 132, gold, 1, side > 0 ? 0 : Math.PI, side > 0 ? Math.PI : turn)
      c.restore()
    }
    c.restore()
  }
  const length = out(t * 3.2)
  c.scale(length, 1)
  for (let i = 0; i < (full ? 3 : 1); i++) {
    c.rotate(i * 0.22)
    const light = c.createLinearGradient(0, -28, 0, 26)
    light.addColorStop(0, '#ff992488')
    light.addColorStop(0.32, '#ffd580')
    light.addColorStop(0.54, pearl)
    light.addColorStop(1, gold)
    c.fillStyle = light
    c.fill(blade)
    c.lineWidth = 1.7
    c.strokeStyle = pearl
    c.stroke(blade)
  }
  star(c, length * 280 - 142, -7, 66, pearl, 0.45)
  glow(c, 0, 0, 96, gold, wave(t * 1.5))
}

export function ribbons(c: Pen, t: number, ink: string) {
  const silk = c.createLinearGradient(-212, 0, 212, 0)
  silk.addColorStop(0, ink + '00')
  silk.addColorStop(0.28, ink)
  silk.addColorStop(0.58, pearl)
  silk.addColorStop(0.8, ink)
  silk.addColorStop(1, ink + '00')
  c.save()
  c.strokeStyle = silk
  for (let i = 0; i < 9; i++) {
    c.lineWidth = i === 0 ? 1.9 : i === 4 ? 9 : 0.65
    const f = Math.sin(t * turn + i * 0.15)
    if (i === 1) c.globalAlpha *= 0.33
    c.beginPath()
    c.moveTo(-212, 55 + 50 * f)
    c.bezierCurveTo(-110, -168 * f, 85, 149 * f - i * 8, 212, -44 + f * 65)
    c.stroke()
  }
  c.restore()
}

function crossing(c: Pen, t: number, incoming: boolean) {
  const f = incoming ? 1 - out(t * 1.3) : t ** 1.6
  const sky = incoming ? lilac : gold
  glow(c, 0, 0, 178, sky, 0.45 * (1 - f))
  c.save()
  c.scale(1, 0.54)
  halo(c, 82 + f * 105, t + 0.25, sky)
  c.restore()
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1
    const x = side * (36 + (89 + 82 * seed(i)) * f)
    const y = Math.sin(t * 5 + i * 1.9) * (27 + f * 75) - f * 60
    butterfly(c, x, y, 10 + seed(i + 3) * 15, t * 19 + i, side * (incoming ? -1 : 0.8))
  }
  c.save()
  c.translate(0, 66 * (1 - f))
  ribbons(c, t, sky)
  c.restore()
  pendant(c, 65 * (1 - f), t)
}

export function paint(c: Pen, cast: Cast, t: number, full: boolean) {
  const { kind, angle = 0, slot = 1, direction = 1 } = cast
  const count = full ? 83 : 43
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.globalAlpha *= out(t * 10) * (kind === 'charge' ? 1 : clamp((1 - t) / 0.29))
  switch (kind) {
    case 'clockwise':
      destiny(c, t, angle, count)
      break
    case 'counterclockwise':
      lotus(c, t, angle, count)
      break
    case 'charge':
      gather(c, t, count)
      break
    case 'release':
      unbroken(c, t, count)
      break
    case 'click':
      ring(c, 55 + 124 * out(t), gold, 3 * (1 - t))
      pendant(c, out(6 * t) * 98, t)
      sparks(c, t, 207, 27, lilac)
      break
    case 'double':
      ribbons(c, t, gold)
      for (const side of [-1, 1]) {
        c.save()
        c.translate(side * (150 - 102 * out(2 * t)), side * Math.sin(t * turn) * 31)
        pendant(c, 70, t)
        c.restore()
      }
      glow(c, 0, 0, 140, lilac, wave(t))
      break
    case 'context':
      mirror(c, t)
      break
    case 'middle':
    case 'flick':
      if (kind === 'flick') c.rotate(angle + 0.42)
      horn(c, t, kind === 'middle')
      sparks(c, t, 220, count / 2, gold)
      break
    case 'hover':
    case 'stroke':
    case 'wheel':
      c.rotate(angle)
      c.translate(0, kind === 'wheel' ? direction * (0.5 - t) * 168 : 0)
      ribbons(c, t, kind === 'wheel' ? gold : lilac)
      for (let i = 0; i < (kind === 'hover' ? 1 : 5); i++) {
        const x = ((t + 0.15 * i) % 1 - 0.5) * 360
        butterfly(c, x, 36 * Math.sin(i + t * turn), 22 - i * 2, i + t * 16, 0.9)
      }
      break
    case 'combo':
      for (let i = 0; i < 3; i++) {
        c.rotate(turn / 3)
        c.save()
        c.translate(0, -63 * out(4 * t))
        halo(c, 109, t * 3, i === 1 ? gold : lilac)
        c.restore()
      }
      sparks(c, t, 212, count, pearl)
      break
    case 'dwell':
      halo(c, 110, t * 1.6, lilac)
      butterfly(c, 0, -127 * (1 - out(2.4 * t)), 87, 16 * t, 0.3)
      break
    case 'arrival':
    case 'departure':
      crossing(c, t, kind === 'arrival')
      break
    case 'scene':
      if (slot === 2) destiny(c, t, 0, count)
      else if (slot === 4) lotus(c, t, 0, count)
      else if (slot === 3) ribbons(c, t, gold)
      else if (slot === 5) crossing(c, t, false)
      else pendant(c, 100, t)
      sparks(c, t, 214, 47, gold)
      break
    case 'selection':
      c.scale(1, 0.28)
      ribbons(c, t, gold)
      star(c, 400 * t - 200, 0, 70, pearl)
      break
    case 'writing':
      star(c, 28, -46 - t * 67, wave(t) * 59, pearl, t)
      sparks(c, t, 154, 12, gold)
      break
    case 'reward':
      lotus(c, t, 0, 18)
      break
    case 'save':
      glow(c, 0, 0, 166, gold, wave(t))
      halo(c, 118, t, gold)
      pendant(c, 70, t)
      for (let i = 0; i < 15; i++) {
        const x = 320 * (seed(i) - 0.5)
        const y = 125 - (134 + seed(i + 3) * 130) * t
        glow(c, x, y, 19, gold, 0.7)
        star(c, x, y, 9, pearl)
      }
      break
  }
  c.restore()
}
