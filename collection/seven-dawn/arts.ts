import type { Action, Cast } from './api'
import { arc, clamp, dial, feather, fire, glow, gold, ivory, line, noise, ocean, rise, spray, star, tau, vortex, willowLeaf, type Pen } from './drawing'

function timeWheel(c: Pen, t: number) {
  const s = rise(t * 3.4)
  glow(c, 0, 0, 137 * s, gold)
  c.save()
  c.rotate(.35 * (1 - s))
  c.scale(s, s * (.32 + .68 * s))
  vortex(c, t, 121, '#df6129', 1)
  dial(c, 5 * t, 92, 28)
  dial(c, -7 * t, 43, 14, true)
  for (let i = 0; i < 7; i++) {
    c.save()
    c.rotate(tau * i / 7 + 3 * t)
    const r = 126 + 6 * Math.cos(10 * t)
    glow(c, 0, -r, 18, fire)
    star(c, 0, -r, 15, ivory)
    c.restore()
  }
  c.restore()
  glow(c, 0, 0, 38, fire)
  spray(c, t, 94, gold, 135)
}

function kunpeng(c: Pen, t: number) {
  const open = rise((t - .095) * 3.3)
  const tide = rise(t * 4)
  glow(c, 0, 0, 144 * tide, ocean)
  c.save()
  c.scale(1, .4 + .53 * (1 - open))
  vortex(c, t, 115 * tide, '#007a91', -1)
  vortex(c, t * 1.46, 91 * tide, '#3ddde7', -1)
  c.restore()
  for (const side of [1, -1]) {
    c.save()
    c.scale(side, 1)
    c.rotate(.51 - .78 * open + .23 * Math.sin(t * 6))
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 15; i++) {
        const f = i / 14
        const x = (94 - 29 * row) * f * open
        const y = 7 - (26 + row * 3) * Math.sin(f * 2)
        const length = (68 + 53 * f - 23 * row) * open
        const angle = 1.52 - 2.03 * f - .23 * row - .4 * open + .17 * Math.sin(7 * t + 3 * f)
        feather(c, x, y, angle, length, row !== 1, .94)
      }
    }
    c.restore()
  }
  glow(c, 0, -10, 36 * tide, '#26ddec')
  star(c, 0, -10, 32 * open, ivory)
  spray(c, t, 108, '#00869e', 151)
}

function crane(c: Pen, t: number, spread: boolean) {
  const r = rise(t * 3)
  const count = spread ? 21 : 11
  for (let i = 0; i < count; i++) {
    c.save()
    c.rotate(spread ? tau * i / count + 2.6 * t : -Math.PI / 2 + (i - 5) * .26 * r)
    const x = r * 20 + t * (i % 3) * 8
    feather(c, x, 0, spread ? .3 : -.08, (71 + 22 * noise(i)) * r)
    glow(c, x + 35, 0, 13, gold)
    c.restore()
  }
  dial(c, t * 5, r * 30, 14)
  glow(c, 0, 0, 31, fire)
  spray(c, t, 48, gold, 112)
}

function bolt(c: Pen, x: number, y: number, h: number, k: number, tint: string) {
  const path = new Path2D()
  path.moveTo(x, y)
  for (let i = 1; i <= 16; i++) {
    const px = x + (noise(i + k) - .5) * 17 + i * 1.6
    const py = y - h * i / 16
    path.lineTo(px, py)
    if (i % 5 === 1) {
      path.lineTo(px - 9, py - 4)
      path.lineTo(px - 8, py - 8)
      path.lineTo(px - 20, py - 17)
      path.moveTo(px, py)
    }
  }
  line(c, path, tint + '38', 10)
  line(c, path, tint, 4.3)
  line(c, path, '#ffffe9', 1.8)
}

function descent(c: Pen, t: number, count: number) {
  c.save()
  c.scale(1, .36)
  dial(c, t * 2, rise(5 * t) * 88, 21, true)
  c.restore()
  for (let i = 0; i < count; i++) {
    const a = tau * i / count - Math.PI / 2
    const x = Math.cos(a) * 76
    const y = Math.sin(a) * 27
    const p = clamp((t - i * .052) * 1.9)
    if (p <= 0 || p >= 1) continue
    const top = 1 - rise(p * 2.8)
    const tint = [fire, '#9058df', ocean, '#df8b12', '#296cda', '#d84165', '#bb5013'][i]
    c.save()
    c.globalAlpha *= 1 - p ** 4
    c.translate(x, y - 169 * top)
    c.scale(1, 2.3)
    glow(c, 0, 0, 18, tint)
    c.scale(1, 1 / 2.3)
    bolt(c, 0, 0, 184 - p * 159, i + Math.floor(t * 12), tint)
    c.scale(1, .42)
    arc(c, 25 * rise((p - .18) * 2.5), tint, 2)
    c.restore()
  }
  spray(c, clamp((t - .23) * 1.5), 74, gold, 114)
}

const bone = new Path2D('M0-27L12-10L9 4L13 9L0 26L-13 9L-9 4L-12-10ZM0-26L-5-2L0 25L5-2ZM-12-10L-5-2L9 4M13 9L5-2L12-10')
function core(c: Pen, t: number, power: number) {
  const heat = .73 + .27 * Math.sin(t * 12)
  dial(c, t * (1.5 + power), 38 + 29 * power, 21)
  vortex(c, t, 67 + power * 18, '#d85923', -1)
  for (let i = 0; i < 44; i++) {
    const a = 2.4 * i + t
    const r = 24 + 66 * (1 - (t * 1.8 + noise(i)) % 1)
    star(c, r * Math.cos(a), r * Math.sin(a), noise(i) * 6, i % 2 ? fire : gold)
  }
  glow(c, 0, 0, 54 + 16 * heat, fire)
  c.save()
  c.rotate(.09 * Math.sin(6 * t))
  c.scale(.84 + .38 * power, 1 + power * .24)
  c.fillStyle = ivory
  c.fill(bone)
  line(c, bone, '#ae461d', 1.4)
  glow(c, 0, 0, 16 * heat, gold)
  c.restore()
}

function shatter(c: Pen, t: number) {
  const s = rise(t * 3)
  glow(c, 0, 0, 142 * s, fire)
  arc(c, 111 * rise(t * 2.1), gold, 4 - 3 * t)
  c.save()
  c.scale(1.3, .32)
  vortex(c, t, 116 * s, '#d63d1e', 1)
  c.restore()
  for (let i = 0; i < 31; i++) {
    c.save()
    c.rotate(i * 2.4)
    const r = (36 + noise(i) * 86) * s
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(3, -r * .48)
    c.lineTo(-.5, -r)
    c.lineTo(-5, -r * .32)
    c.fillStyle = i % 2 ? '#e33920ab' : '#ffbd42d0'
    c.fill()
    c.translate(0, -r)
    c.rotate(7 * t + i)
    c.scale(.12 + noise(i) * .3, .38)
    c.fillStyle = ivory
    c.fill(bone)
    line(c, bone, '#ee5a17', 2)
    c.restore()
  }
  spray(c, t, 120, fire, 145)
  glow(c, 0, 0, 51, gold)
  star(c, 0, 0, 44 * (1 - t), '#ffffff')
}

function branch(c: Pen, t: number, snow: boolean) {
  const s = rise(t * 2)
  for (let j = 0; j < 3; j++) {
    const branch = new Path2D()
    c.save()
    c.rotate(-.34 + j * .31)
    for (let i = 0; i <= 36; i++) {
      const u = i / 36 * s
      const x = -80 + u * 168
      const y = 24 - 68 * Math.sin(u * 2.65 + j * .65) + 4 * Math.cos(5 * t + u * 3)
      branch.lineTo(x, y)
      if (i % 4 === 0) willowLeaf(c, x, y, (i % 8 ? 1.9 : .91) + .3 * Math.sin(t * 4 + i), s * .78)
    }
    line(c, branch, '#966722', 2)
    line(c, branch, '#ffdf7d', .94)
    c.restore()
  }
  for (let i = 0; i < 34; i++) {
    const x = 162 * noise(i) - 75 + 16 * Math.sin(t * 4 + i)
    const y = 147 * ((noise(i + 17) + .86 * t) % 1) - 76
    if (snow) {
      glow(c, x, y, 5, '#7bc7ff')
      star(c, x, y, 4, '#fff')
    } else star(c, x, y, 4, gold)
  }
}

function blade(c: Pen, t: number, angle: number) {
  c.save()
  c.rotate(angle)
  c.scale(rise(t * 4), 1 - .84 * t)
  const slash = new Path2D('M-108 22Q-16-35 111 4Q-8-16-108 22')
  c.fillStyle = ocean
  c.fill(slash)
  line(c, slash, gold, 1.4)
  c.scale(.96, .61)
  c.fillStyle = ivory
  c.fill(slash)
  glow(c, 200 * rise(t * 2) - 100, -6, 22, gold)
  c.restore()
}

function valley(c: Pen, t: number, reverse: boolean) {
  const s = rise(2.8 * t)
  c.save()
  c.translate(0, reverse ? 22 * t : -30 * s)
  glow(c, 0, 0, 87, reverse ? '#5ed9c7' : gold)
  dial(c, t * .9, 43 * s, 21, reverse)
  c.restore()
  for (let i = 0; i < 7; i++) {
    const f = clamp(t * 1.72 - i * .09)
    const x = (i - 3) * 35 + 48 * (1 - f)
    const y = 162 * f - 110
    c.save()
    c.translate(x, y)
    c.rotate(.6)
    if (reverse) {
      willowLeaf(c, 0, 0, i + 3 * t, .65)
    } else {
      c.scale(.52, 2.8)
      glow(c, 0, -5, 13, gold)
      star(c, 0, 0, 7, '#fff')
    }
    c.restore()
  }
  for (let j = 0; j < 3; j++) {
    const ridge = new Path2D()
    for (let i = 0; i <= 64; i++) {
      const x = -140 + i * 4.375
      const y = 30 + j * 14 - 32 * Math.abs(Math.sin(.02 * x + j)) - 16 * noise(i * .14 + j)
      ridge.lineTo(x, y + 53 * (1 - s))
    }
    const fade = c.createLinearGradient(0, -20, 0, 72)
    fade.addColorStop(0, j === 0 ? '#3da9a888' : '#22625dd9')
    fade.addColorStop(1, '#2b8d8100')
    line(c, ridge, '#e6ae4a', .85)
    ridge.lineTo(140, 94)
    ridge.lineTo(-140, 94)
    c.fillStyle = fade
    c.fill(ridge)
  }
}

export function paint(c: Pen, kind: Action, t: number, cast: Cast) {
  const s = rise(t * 3.5)
  switch (kind) {
    case 'clockwise':
      timeWheel(c, t)
      break
    case 'counterclockwise':
      kunpeng(c, t)
      break
    case 'click':
      bolt(c, 0, 0, 85 - 56 * t, Math.floor(t * 9), '#058eaa')
      glow(c, 0, 0, 47, gold)
      c.scale(1, .48)
      arc(c, s * 81, ocean, 2)
      spray(c, t, 30, '#058088')
      break
    case 'context':
    case 'adversary':
      crane(c, t, kind === 'adversary')
      break
    case 'middle':
    case 'altar':
      descent(c, t, kind === 'middle' ? 7 : 3)
      break
    case 'charge':
      core(c, t, clamp(t / 1.45))
      break
    case 'release':
    case 'offering':
      shatter(c, t)
      break
    case 'dwell':
    case 'home':
      branch(c, t, kind === 'home')
      break
    case 'stroke':
    case 'flick':
    case 'double':
      blade(c, t, cast.angle ?? -.57)
      if (kind === 'double') blade(c, t, .57)
      spray(c, t, 24, kind === 'stroke' ? gold : ocean, 58)
      break
    case 'arrival':
    case 'king':
      valley(c, t, false)
      if (kind === 'king') spray(c, t, 42, gold)
      break
    case 'departure':
      branch(c, t, true)
      break
    case 'focus':
      valley(c, t, true)
      break
    case 'turn':
      dial(c, -t * 4, 90 * s, 28, true)
      core(c, t, s)
      break
    case 'combo':
      for (let i = 0; i < 3; i++) {
        const f = clamp(1.55 * t - i * .19)
        if (f > 0 && f < 1) bolt(c, (i - 1) * 39, -8 * (i % 2), 142 * (1 - f), i, fire)
      }
      spray(c, t, 67, gold)
      break
    case 'sea':
      kunpeng(c, t)
      c.scale(1, .3)
      arc(c, 156 * s, ocean, 4)
      break
    case 'wheel':
      c.rotate(cast.angle ?? 0)
      for (let i = 0; i < 7; i++) {
        feather(c, (i - 3) * 17, 25 - 88 * t + 14 * Math.sin(i), 1.4 + .24 * Math.cos(i + t), 61 * s, true)
      }
      break
    case 'move':
      feather(c, 14 - t * 27, 8 * t, (cast.angle ?? 0) + .6 * t, 79 * (1 - .5 * t), true)
      star(c, 7, 0, 27 * s, gold)
      break
    case 'selection':
      blade(c, t, 0)
      break
    case 'all':
      timeWheel(c, t)
      c.scale(.7, .7)
      crane(c, t, true)
      break
    case 'input':
      willowLeaf(c, 0, -48 * t, -.65 - t, 1.7)
      star(c, 0, -25 * t, 26 * s, gold)
      break
    case 'save':
    case 'task':
      dial(c, t, s * 62, 14, kind === 'task')
      feather(c, -39, 42, -.83, 122 * s, kind === 'save', 1.45)
      spray(c, t, 21, gold)
      break
    case 'milestone':
      timeWheel(c, t)
      c.scale(.72, .72)
      kunpeng(c, t)
      break
  }
}
