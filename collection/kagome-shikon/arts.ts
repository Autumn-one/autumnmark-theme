import { api, clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { arc, arrow, at, blue, dot, gate, glow, gold, ink, jade, jewel, light, petal, plum, rose, scatter, shard, shine, stroke } from './ink'
import { burst, drawBow, pierce, reunite, subdue, timeWell } from './rituals'
import type { Action, Cast } from './techniques'

function vial(c: Pen, t: number) {
  at(c, 0, 6 * Math.cos(t * tau), ease(t * 4), .2 * Math.sin(t * tau), () => {
    glow(c, 0, 0, 96, '#ffa5cb')
    ink(c, 'M-17 -54H17V-26Q39 -8 39 6V51Q39 61 30 61H-30Q-39 61 -39 51V6Q-39 -8 -17 -26Z', '#cefcffb3', '#367780', 2)
    ink(c, 'M-15 -69H15L12 -42H-12Z', '#d9a76a', '#824745', 1.8)
    ink(c, 'M-21 -57H21V-47H-21Z', '#fffeebbf', '#417681', 2)
    ink(c, 'M-36 30Q-19 24 11 31L36 29V49Q36 57 29 57H-29Q-36 57 -36 49Z', '#ffb1d7aa')
    for (let i = 0; i < 7; i++) shard(c, 23 * Math.sin(i * 2.4), 40 - i * 8 + 5 * Math.sin(t * tau + i), 23, i + t)
    ink(c, 'M-30 43V0L-26 -6V43Z', light)
    shine(c, 14, 18, 18 + Math.sin(t * 15) * 9)
  })
}

function charm(c: Pen, t: number, saved: boolean) {
  scatter(c, t, 14, 104, saved ? 'petal' : 'light')
  at(c, 0, 6 - 57 * (1 - ease(t * 3)), ease(t * 5), Math.sin(t * 12) * .32 * (1 - t), () => {
    c.beginPath()
    c.moveTo(-5, -28)
    c.bezierCurveTo(-41, -110, 41, -110, 5, -28)
    stroke(c, rose, 3.6)
    ink(c, 'M-36 -28 -21 -43H21L36 -28V59H-36Z', saved ? '#ab2448' : '#e1ae69', '#803c37', 1.4)
    ink(c, 'M-30 -25 -17 -37H17L30 -25V53H-30Z', saved ? '#b13251' : '#ffe9be', '#fff1bc', 1.3)
    dot(c, 0, -30, 4, '#55263f')
    if (saved) {
      jewel(c, 0, 9, 17, t)
      ink(c, 'M-19 38H19V41H-19Z', '#ffe49f')
    } else {
      gate(c, .48)
      ink(c, 'M-13 33 -5 40 14 24 15 29 -4 48 -15 37Z', jade)
    }
  })
}

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    if (w < 2) continue
    const size = w * ease(3 * t)
    at(c, x, y + h, 1, 0, () => {
      c.fillStyle = '#bf436d'
      c.fillRect(0, 0, size, 1.4)
      for (let dx = 8; dx < size; dx += 18) dot(c, dx, 0, 2.3, plum)
      jewel(c, size, 0, 4, t)
    })
  }
}

function sacredTree(c: Pen, t: number) {
  const crown = 'M-46 4 Q-54 -4 -43 -9 Q-45 -17 -30 -16 Q-22 -28 -10 -22 Q-4 -30 10 -23 Q22 -25 27 -15 Q42 -19 41 -6 Q53 -6 44 6 Q39 13 25 10 Q20 18 9 12 Q-6 21 -18 10 Q-42 17 -40 5Z'
  at(c, 0, -38, 1, 0, () => {
    ink(c, 'M-96 13Q-105 1 -80 -4 Q-68 -32 -40 -18 Q-15 -57 15 -33 Q42 -42 50 -17 Q80 -22 80 -7 Q107 -1 90 14 Q56 34 25 13 Q6 22 -25 17 Q-65 32 -96 13', '#145f50')
    ink(c, 'M-52 75Q-20 66 -18 50L-11 27 -39 8 -66 13 -42 2 -48 -8 -31 3 -14 10 -31 -19 -13 -10 -3 2 8 -27 15 -16 7 9 46 -13 42 1 68 -1 35 9 8 28 11 56Q15 64 47 74L17 71 24 78 0 73 -18 77 -14 70Z', '#633f3c', '#453e3d', .9)
    ink(c, 'M-36 72Q-9 63 -9 39L-5 19 -31 6 -1 19 2 10 6 7Q-4 43 0 63L-5 71 -4 48 -12 65Z', '#bf8050')
    ink(c, 'M-14 34Q-5 39 11 31L11 36Q-2 45 -16 39Z', '#ffcc79', '#906244', .8)
    for (let i = -1; i <= 1; i++) {
      at(c, -2 + i * 10, 39 - i * i * 2, .91, Math.sin(t * 7 + i) * .19, () => {
        ink(c, 'M-2 -1H2L0 5 3 5 -1 12 -3 11 0 7 -3 7Z', light)
      })
    }
    const branches = [[0,-35,1.15],[-45,-17,.94],[48,-12,.96],[-79,0,.49],[80,4,.46],[3,-13,.72]]
    for (const [x,y,size] of branches) {
      at(c, x, y, size, .06 * Math.sin(t * 5 + x), () => {
        ink(c, crown, '#297352')
        at(c, -2, -5, .92, 0, () => ink(c, crown, '#62a35e'))
        at(c, -6, -10, .73, 0, () => ink(c, crown, '#a4c951'))
        for (let i = 0; i < 16; i++) {
          const a = i * 2.4
          dot(c, Math.sin(a) * 39, Math.cos(a) * 17 - 8, 1 + noise(i) * 2, i % 2 ? '#549354' : '#d1df80')
        }
      })
    }
  })
  glow(c, -29, -56, 30, '#ffe478')
  shine(c, -29, -56, 16)
}

function crossTime(c: Pen, t: number, arrive: boolean) {
  const k = arrive ? ease(t * 2) : 1 - t ** 1.6
  const y = arrive ? 22 * (1 - k) : t * -35
  const color = arrive ? blue : rose
  glow(c, 0, 0, k * 120, arrive ? '#62cbfa' : '#ffae7a')
  at(c, 0, 38, .36 + k, 0, () => {
    c.scale(1, .28)
    for (let i = 0; i < 4; i++) {
      const radius = 22 + 14 * i + k * 27
      arc(c, radius, color, 2.5, t * 4 + i * 2.1, 4.3)
      arc(c, radius + 4, gold, 1.4, t * 4 + i * 2.1, 2.6)
    }
  })
  at(c, 0, y - 9, k, 0, () => {
    if (arrive) {
      ink(c, 'M-101 32Q-79 13 -63 21L-32 -13 0 15 34 -7 98 32Z', '#3c9394aa')
      ink(c, 'M-101 32Q-32 2 18 18Q70 6 101 32Z', '#147961')
      sacredTree(c, t)
    } else {
      dot(c, 1, -29, 39, '#ffce7f')
      gate(c, 1.53)
    }
  })
  for (let i = 0; i < 23; i++) {
    const u = (t + noise(i)) % 1
    const x = Math.cos(i * 2.4 + t * 4) * (55 + noise(i + 7) * 62)
    if (arrive) shard(c, x, 59 - 171 * u, 11 * Math.sin(u * Math.PI), i + t, true)
    else petal(c, x * k, (u - .5) * 154, 13, i + t * 8)
  }
}

function wind(c: Pen, t: number, ribbon: boolean) {
  for (let i = 0; i < 3; i++) {
    const a = t * 7 + 1.24 * i
    c.beginPath()
    c.moveTo(-116, 40 * Math.sin(a))
    c.bezierCurveTo(-23, 88 * Math.cos(a), 12, -85 * Math.cos(a), 113, -31 * Math.sin(a))
    stroke(c, ribbon ? ['#b53154', '#f597ac', '#ffdae0'][i] : [jade, '#6abe94', '#e4be70'][i], (ribbon ? 13 : 4) - i)
  }
  for (let i = 0; i < 29; i++) {
    const u = (t + noise(i)) % 1
    const x = u * 267 - 133
    const y = Math.sin(i * 2.4 + u * 7) * (18 + noise(i + 2) * 63)
    if (ribbon) petal(c, x, y, 15, u * 9 + i)
    else at(c, x, y, .7, u * 5 + i, () => {
      ink(c, 'M-13 0Q0 -13 13 0Q0 13 -13 0', i % 2 ? '#65a763' : '#a7c441', jade)
      ink(c, 'M-12 0 12 0 0 2Z', '#f6ffe2')
    })
  }
}

function volley(c: Pen, count: number, t: number) {
  for (let i = 0; i < count; i++) {
    const offset = i - (count - 1) / 2
    const u = ease((t - Math.abs(offset) * .048) * 1.53)
    at(c, 0, 0, 1, count === 2 ? offset * 1.6 : count > 3 ? .95 : -.29 + offset * .24, () => {
      const x = -54 + u * 165
      const y = count === 2 ? 0 : count > 3 ? offset * 21 : offset * 42
      c.beginPath()
      c.moveTo(x - 75, y)
      c.lineTo(x, y)
      stroke(c, i % 2 ? '#d7357a83' : '#9e4fea70', 12)
      arrow(c, x, y, count > 3 ? .78 : 1.3, 0)
      shine(c, x, y, 15)
    })
  }
  if (t > .3) scatter(c, (t - .3) / .7, count * 5, 119, 'light')
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const spin = cast.angle ?? 0
  const spread = ease(t)
  switch (kind) {
    case 'clockwise': reunite(c, t, spin); break
    case 'counterclockwise': timeWell(c, t, spin); break
    case 'click': pierce(c, t, false); break
    case 'context': subdue(c, t, api.locale.startsWith('zh')); break
    case 'charge': drawBow(c, t); break
    case 'release': pierce(c, t, true); break
    case 'middle': {
      const impact = clamp((t - .21) / .79)
      if (!impact) jewel(c, 0, 0, 44 * ease(t * 8), t, true)
      else {
        burst(c, impact, plum, 44)
        scatter(c, impact, 49, 144, 'shard')
        glow(c, 0, 0, 83 * (1 - impact), '#ee70e6')
      }
      if (t < .53) {
        c.globalAlpha *= 1 - clamp((t - .43) * 10)
        arrow(c, -98 + t * 468, 0, 1, 0)
      }
      break
    }
    case 'arrival': case 'departure': crossTime(c, t, kind === 'arrival'); break
    case 'double': volley(c, 2, t); break
    case 'combo': volley(c, 3, t); break
    case 'cascade': volley(c, 10, t); break
    case 'wheel':
      at(c, 0, 0, 1, spin, () => {
        c.scale(1, .36)
        for (let i = 0; i < 4; i++) arc(c, (32 + 23 * i) * spread, i % 2 ? jade : blue, 4, t * 6 + i, 4.6)
      })
      petal(c, 6, (1 - spread) * -83, 24, t * 6)
      break
    case 'stroke': case 'flick':
      at(c, 0, 0, 1, spin, () => {
        if (kind === 'stroke') {
          c.beginPath()
          c.moveTo(-100, 0)
          c.quadraticCurveTo(0, Math.sin(t * 28) * 42 * (1 - t), 100, 0)
          stroke(c, plum, 2.5)
          for (const x of [-100, 100]) jewel(c, x, 0, 6, t)
        } else {
          arrow(c, -33 + 152 * spread, 0, 1.24, 0)
          for (let i = 0; i < 18; i++) shine(c, i * 12 - 115, 15 * Math.sin(i + 8 * t), 6, gold)
        }
      })
      break
    case 'dwell': vial(c, t); break
    case 'input': petal(c, 8 + 36 * spread, -59 * spread, 25, t * 4); shine(c, 5, -32 * t, 13, gold); break
    case 'task': case 'save': charm(c, t, kind === 'save'); break
    case 'focus':
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2)
        arc(c, 99 - 44 * spread, jade, 2, t, 1.23)
        arrow(c, -31 - 42 * (1 - spread), 0, .64, 0)
      }
      shard(c, 0, 0, 42, t)
      break
    case 'all':
      for (let i = 0; i < 7; i++) {
        c.rotate(tau / 7)
        at(c, 0, 0, 1, 0, () => {
          c.scale(1, .48)
          arc(c, 99 * spread, jade, 1.6, t * tau, tau - .2)
        })
        shine(c, 99 * spread, 0, 13, gold)
      }
      jewel(c, 0, 0, 21, t)
      break
    case 'milestone': scatter(c, t, 80, 135, 'petal'); burst(c, t, gold); break
    case 'journey': case 'scarf': wind(c, t, kind === 'scarf'); break
    case 'arrow':
      for (let i = 0; i < 8; i++) {
        at(c, 0, 0, 1, tau * i / 8 + t, () => arrow(c, 110 * spread, 0, .73, 0))
      }
      burst(c, t, rose)
      break
    case 'azusa':
      drawBow(c, 1.4 * spread)
      at(c, 0, 0, 1.15, Math.PI, () => drawBow(c, 1.4 * spread))
      break
    case 'shikon':
      glow(c, 0, 0, 108, '#efa4ec')
      for (let i = 0; i < 4; i++) {
        c.rotate(tau / 4)
        const angle = t * 4
        arc(c, 68, plum, 2, angle, 1.3)
        jewel(c, 68 * Math.cos(angle), 68 * Math.sin(angle), 12, t)
      }
      jewel(c, 0, 0, 46, t, t < .27)
      shine(c, 0, 0, 105 * (1 - clamp(Math.abs(t - .27) * 9)))
      break
    case 'tomorrow':
      for (let i = 0; i < 4; i++) {
        const scale = (t + i / 4) % 1
        at(c, 0, -41 + 70 * scale, scale * 1.75, 0, () => gate(c, 1))
      }
      scatter(c, t, 25, 119, 'petal')
      break
    case 'selection':
      underline(c, [[-80, -24, 158, 14], [-80, 13, 97, 14]], t)
      break
    case 'move':
      for (let i = 0; i < 21; i++) {
        const x = i * 10 - 100
        const y = Math.sin(.041 * x - t * tau) * 37
        if (i % 4 === 0) shard(c, x, y, 23, t + i)
        else dot(c, x, y, 2, jade)
      }
      break
  }
}
