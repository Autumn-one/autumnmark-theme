import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, arrow, at, dot, gate, glow, gold, ink, jade, jewel, light, mint, petal, plum, rose, scatter, shard, shine, stroke } from './ink'

export function burst(c: Pen, t: number, color: string, count = 32) {
  const travel = ease(t)
  const tail = 8 + travel * 78
  c.save()
  c.globalAlpha *= 1 - clamp(t) ** 2
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    const head = tail + (5 + noise(i + 17) * 51) * (1 - t)
    const width = 1 + 3 * noise(i + 68)
    c.beginPath()
    c.moveTo(tail, 0)
    c.lineTo(head * .72 + tail * .28, -width)
    c.lineTo(head, 0)
    c.lineTo(head * .72 + tail * .28, width)
    c.fillStyle = i % 3 ? color + 'ad' : '#fffcde'
    c.fill()
  }
  arc(c, tail, color, 2.2)
  arc(c, tail + 2, light, 1)
  c.restore()
}

function mandala(c: Pen, spin: number, radius: number) {
  at(c, 0, 0, radius / 100, spin, () => {
    arc(c, 100, '#af457f', 1.15)
    arc(c, 97, '#ffd788', 1)
    arc(c, 88, '#a54487', .8)
    for (let i = 0; i < 32; i++) {
      c.rotate(tau / 32)
      if (i % 4 === 0) {
        ink(c, 'M0 -38Q-18 -63 0 -86Q18 -63 0 -38', '#cf4b842e', '#c14c87', .9)
        ink(c, 'M0 -79 -4 -92 0 -109 4 -92Z', '#fff4c9', '#c77d37', 1)
        shard(c, 0, -95, 12, 0)
      } else {
        arc(c, 93, '#a83274', 2, -.048, .096)
        dot(c, 93, 0, 1.2, '#fffbe4')
      }
    }
  })
}

export function reunite(c: Pen, t: number, origin: number) {
  const formed = ease((t - .12) / .53)
  const r = 100 * ease(t / .32)
  const spin = origin + 6.6 * t - 2.4 * t ** 2
  glow(c, 0, 0, r * 1.38, '#dd63af')
  mandala(c, spin * .49, r)
  for (let i = 0; i < 4; i++) {
    const a = spin + i * tau / 4
    const radius = 112 - 63 * formed
    at(c, 0, 0, 1, a, () => {
      const color = [rose, plum, gold, jade][i]
      for (let j = 0; j < 21; j++) {
        const b = -j * .067
        const d = radius + j * (1.5 - formed)
        dot(c, d * Math.cos(b), d * Math.sin(b), 3 - j * .128, j % 2 ? color : light)
      }
      glow(c, radius, 0, 19, color)
      jewel(c, radius, 0, 8, t)
    })
  }
  for (let i = 0; i < 35; i++) {
    const u = clamp((t - noise(i) * .19) / .44)
    if (u >= 1) continue
    const a = i * 2.4 + origin + u * 4.4
    const distance = 18 + (115 + noise(i) * 24) * (1 - u * u)
    shard(c, distance * Math.cos(a), distance * Math.sin(a), 16 - u * 8, a + .98)
  }
  jewel(c, 0, 0, 38 * formed, t * 1.8)
  if (t > .52) {
    const phase = (t - .52) / .48
    burst(c, phase, rose, 48)
    glow(c, 0, 0, 110 * (1 - phase) ** 4, '#ffedbd')
    scatter(c, phase, 26, 137, 'light')
  }
}

// Four receding timbers lead to the shrine at the far end of the well.
function wellFrame(c: Pen, scale: number, angle: number) {
  at(c, 0, 0, scale, angle, () => {
    for (let i = 0; i < 4; i++) {
      c.rotate(tau / 4)
      ink(c, 'M-65 -64H74V-52H-65Z', '#714b41', '#3b3040', 1.2)
      ink(c, 'M-65 -64H74V-60H-65Z', '#dcac70')
      ink(c, 'M-35 -56 -18 -58 15 -56 28 -57 9 -55Z', '#412f37')
      ink(c, 'M44 -66H49V-51H44ZM51 -66H55V-51H51Z', '#b98b5a', '#453944', .7)
      dot(c, -58, -58, 2.4, '#25293d')
    }
  })
}

export function timeWell(c: Pen, t: number, origin: number) {
  const open = ease(t * 4.2) * (1 - ease((t - .82) / .22))
  const angle = origin - t * 5.6
  at(c, 0, 0, .01 + open, 0, () => {
    glow(c, 0, 0, 140, '#40a4ef')
    const sky = c.createRadialGradient(0, 0, 3, 0, 0, 105)
    sky.addColorStop(0, '#ffffd8')
    sky.addColorStop(.31, '#80f5fd')
    sky.addColorStop(.61, '#2755ad')
    sky.addColorStop(.78, '#2f2164')
    sky.addColorStop(1, '#1c6cf600')
    dot(c, 0, 0, 105, sky)
    for (let i = 0; i < 40; i++) {
      const phase = (i / 40 + t * 1.8) % 1
      const r = 18 + phase ** 1.75 * 76
      const a = angle * 1.85 + i * 2.4
      arc(c, r, i % 3 ? '#93e9ffad' : '#fff7ee', phase * 2.1, a, .16 + .78 * noise(i))
      shine(c, r * Math.cos(a), r * Math.sin(a), 1 + 4 * phase)
    }
    for (let i = 0; i < 4; i++) {
      const phase = (i / 4 + t * 1.82) % 1
      c.save()
      c.globalAlpha *= Math.sin(phase * Math.PI) * .75
      wellFrame(c, .18 + phase * .79, -phase * 1.36 - t)
      c.restore()
    }
    glow(c, 0, 0, 46, mint)
    gate(c, .57 * ease((t - .16) * 3))
    wellFrame(c, 1.04, -.11 + .24 * (1 - t) ** 4)
    for (let i = 0; i < 9; i++) {
      const a = angle + i * tau / 9
      const radius = 86 + Math.sin(i + 10 * t) * 17
      at(c, 0, 0, 1, a, () => {
        arc(c, radius, '#2253aaa3', 4.6, 0, 1.1)
        arc(c, radius, i % 2 ? mint : light, 1.5, 0, .97)
        shine(c, radius, 0, 11)
      })
    }
  })
  for (let i = 0; i < 24; i++) {
    const u = (t * 1.6 + noise(i + 3)) % 1
    const a = angle + i * 2.4 - u * 1.9
    const r = (1 - u ** 2) * (110 + noise(i) * 28)
    if (i % 3) petal(c, r * Math.cos(a), r * Math.sin(a), 16 * (1 - u), a)
    else shard(c, r * Math.cos(a), r * Math.sin(a), 18 * (1 - u), a, true)
  }
}

export function subdue(c: Pen, t: number, zh: boolean) {
  const hit = clamp((t - .22) / .78)
  const fall = 1 - clamp(t / .22) ** 3
  if (hit > 0) {
    at(c, 0, 20, 1.19, 0, () => {
      c.scale(1, .38)
      burst(c, hit, plum)
      for (let i = 0; i < 11; i++) {
        c.rotate(tau / 11)
        ink(c, 'M12 0 39 -8 36 -2 77 -4 32 3 34 -2Z', '#5d3042b8')
      }
    })
    scatter(c, hit, 21, 112, 'light')
  }
  at(c, 0, 9 - 104 * fall - 8 * Math.sin(hit * 20) * (1 - hit) ** 3, 1, -.08, () => {
    const scale = .53 + .47 * fall + .1 * Math.sin(20 * hit) * (1 - hit)
    for (let i = 0; i < 28; i++) {
      const a = i * tau / 28 + t * .5
      const x = 84 * Math.cos(a)
      const y = scale * 84 * Math.sin(a)
      const depth = 1 + .17 * Math.sin(a)
      if (i % 4 === 0) {
        at(c, x, y, depth, a - Math.PI / 2, () => {
          ink(c, 'M-7 -5Q0 -8 7 -5Q6 16 -8 21Q-3 11 -7 -5Z', '#fff4db', '#57384d', 1.4)
          ink(c, 'M-6 -2H6V1H-6Z', gold)
        })
      } else {
        dot(c, x, y, 8 * depth, '#3b2357')
        dot(c, x, y - 1, 6 * depth, '#754181')
        dot(c, x - 2.3, y - 3, 2 * depth, '#ffedf9')
      }
    }
  })
  if (!hit) return
  at(c, 0, -9, .55 + ease(hit * 7) * .49, -.14, () => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 46px KaiTi, "Kaiti SC", Georgia, serif'
    const label = zh ? '坐下！' : 'Sit!'
    c.strokeStyle = light
    c.lineWidth = 7
    c.strokeText(label, 4, 0)
    c.fillStyle = '#af2139'
    c.fillText(label, 4, 0)
  })
}

export function drawBow(c: Pen, seconds: number) {
  const tension = clamp(seconds / 1.4)
  const pull = 70 * ease(tension)
  const beat = Math.sin(seconds * 8)
  at(c, 0, 0, 1, -.26, () => {
    glow(c, 5, 0, 87 + 37 * tension, '#e77ce3')
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(1, sign)
      c.beginPath()
      c.moveTo(5, 0)
      c.bezierCurveTo(6, 32, 15 - pull * .26, 48, -14 - pull * .34, 97 - pull * .16)
      stroke(c, '#512f52', 6)
      stroke(c, '#b93741', 4)
      stroke(c, '#ffa95a', 1)
      c.lineTo(-15 - pull, 0)
      c.lineTo(5, 0)
      stroke(c, '#ffddfc', .8)
      c.beginPath()
      c.moveTo(-14 - pull * .34, 97 - pull * .16)
      c.lineTo(-15 - pull, 0)
      stroke(c, plum, 1)
      c.restore()
    }
    ink(c, 'M1 -14H9V14H1Z', '#295855', gold, 1.7)
    arrow(c, 101 - pull, 0, 1.1, 0)
    glow(c, 101 - pull, 0, 14 + tension * (28 + 7 * beat), '#e331aa')
    shine(c, 101 - pull, 0, 8 + (14 + beat * 5) * tension)
    arc(c, 108, '#a3427d47', 2)
    arc(c, 108, rose, 3, -Math.PI / 2, tension * tau)
    arc(c, 111, gold, 1, -Math.PI / 2, tension * tau)
    for (let i = 0; i < 23; i++) {
      const phase = (noise(i) + seconds * .85) % 1
      const a = i * 2.4 + phase * 2
      const d = 118 * (1 - phase)
      shard(c, Math.cos(a) * d + (101 - pull) * phase, Math.sin(a) * d, 10 - 7 * phase, a)
    }
  })
}

export function pierce(c: Pen, t: number, charged: boolean) {
  const x = Math.min(132, -91 + t * 520)
  const impact = clamp((t - .175) / .825)
  at(c, 0, 0, 1, -.26, () => {
    if (charged) {
      c.save()
      c.globalAlpha *= 1 - ease(impact)
      for (let i = 0; i < 21; i++) {
        const a = i * 2.4 + t
        const r = (17 + 28 * noise(i)) * (1 + 3.4 * impact)
        const x = Math.cos(a) * r
        const y = Math.sin(a) * r
        const size = 21 + noise(21 + i) * 19
        const cloud = c.createRadialGradient(x, y, 0, x, y, size)
        cloud.addColorStop(0, '#39255eb0')
        cloud.addColorStop(.6, '#6a297e80')
        cloud.addColorStop(1, '#94329600')
        dot(c, x, y, size, cloud)
      }
      c.restore()
    }
    c.save()
    c.globalAlpha *= 1 - clamp((t - .43) * 2.3)
    const beam = c.createLinearGradient(-147, 0, x, 0)
    beam.addColorStop(0, '#bd137600')
    beam.addColorStop(.52, '#ca348fc7')
    beam.addColorStop(1, '#ff63ca')
    c.beginPath()
    c.moveTo(-145, 0)
    c.lineTo(x, 0)
    stroke(c, beam, charged ? 17 : 8)
    stroke(c, '#ffffef', charged ? 6 : 2.2)
    for (let i = 0; i < (charged ? 7 : 2); i++) {
      const d = (i % 2 ? -1 : 1) * (14 + i * 9) * (1 + impact)
      c.beginPath()
      c.moveTo(-138, 0)
      c.bezierCurveTo(-73, d, x - 80, -d, x, 0)
      stroke(c, i % 2 ? rose : '#eb9e36', 1.5)
    }
    arrow(c, x, 0, 1, 0)
    glow(c, x, 0, charged ? 37 : 18, '#e644bc')
    c.restore()
    if (impact > 0) {
      if (charged) {
        for (let i = 0; i < 3; i++) {
          const u = clamp(impact * 1.8 - i * .22)
          at(c, 156 * u - 80, 0, 1, 0, () => {
            c.scale(.21, 1)
            c.globalAlpha *= Math.sin(u * Math.PI)
            const r = 36 + 78 * ease(u)
            arc(c, r, '#c343a2bb', 7)
            arc(c, r - 2, '#fffecb', 3)
          })
        }
      }
      burst(c, impact, charged ? plum : rose, charged ? 47 : 15)
      if (charged) mandala(c, 2 * impact, 84 * ease(impact * 2))
      scatter(c, impact, charged ? 26 : 10, 115, charged ? 'shard' : 'light')
      glow(c, 0, 0, 71 * (1 - impact), '#ff93da')
      shine(c, 0, 0, 52 * (1 - impact))
    }
  })
}
