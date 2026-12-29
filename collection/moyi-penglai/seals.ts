import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, crane, deep, dot, flame, gold, halo, ink, ivory, jade, line, motes, night, pose, red, rock, sea, star, stroke } from './ink'

const { sin, cos, PI } = Math
const signs = [7, 3, 5, 1, 0, 4, 2, 6]

export function bagua(c: Pen, scale: number, spin: number) {
  pose(c, 0, 0, scale, spin, () => {
    arc(c, 78, deep + 'ce', 22)
    for (const r of [51, 55, 67, 89, 92]) arc(c, r, r === 55 ? jade : gold, r === 89 ? 1.6 : .82)
    for (const sign of signs) {
      for (let i = 0; i < 3; i++) {
        const y = -72 - i * 6
        if (sign & (1 << i)) line(c, -11, y, 11, y, ivory, 3.3)
        else {
          line(c, -11, y, -3.5, y, gold, 3.3)
          line(c, 3.5, y, 11, y, gold, 3.3)
        }
      }
      ink(c, 'M0 -64L-5 -58L0 -55L5 -58Z', jade, gold)
      ink(c, 'M0 -105L-3 -95L0 -91L3 -95Z', gold)
      for (let k = 0; k < 8; k++) {
        c.rotate(tau / 64)
        line(c, 0, -88, 0, k === 3 ? -68 : -86, '#ffd589c0', .68)
      }
      line(c, 0, -54, 38.18, 38.18, '#ffc86bb0', .84)
      line(c, 0, -64, 45.25, -45.25, '#fcffffa3', .76)
    }
  })
}

export function taiji(c: Pen, r: number, angle: number) {
  pose(c, 0, 0, r / 32, angle, () => {
    dot(c, 0, 0, 32, ivory)
    ink(c, 'M0 -32A32 32 0 0 0 0 32A16 16 0 0 0 0 0A16 16 0 0 1 0 -32', deep)
    dot(c, 0, -16, 4.7, deep)
    dot(c, 0, 16, 4.7, ivory)
    arc(c, 32, gold, 1.4)
  })
}

function tower(c: Pen, y: number, width: number, color: string) {
  pose(c, 0, y, width / 50, 0, () => {
    ink(c, 'M-51 -5Q-30 3 -7 -14L0 -20L7 -14Q30 3 51 -5L42 3Q0 8 -42 3Z', color, gold, 1.1)
    ink(c, 'M-44 3Q0 11 44 3L28 11H-28Z', color, gold, .62)
    for (const side of [-1, 1]) {
      line(c, 34 * side, 6, 34 * side, 15, gold, .65)
      dot(c, 34 * side, 15, 1.9, gold)
      for (let i = 1; i < 6; i++) {
        line(c, i * side * 4, -16 + i * 2.6, i * side * 6, 3, '#ffe7a986', .56)
      }
    }
    line(c, 0, -18, 0, -26, gold)
    star(c, 0, -26, 3.8)
  })
}

export function peak(c: Pen, t: number) {
  halo(c, 0, -20, 70, '#ffab47', ivory)
  dot(c, 0, -20, 32, '#ffdf88')
  arc(c, 40, gold)
  for (let i = 0; i < 5; i++) {
    const x = (i % 2 ? -1 : 1) * (4 - i) * 13
    pose(c, x, 18 + 4 * sin(i * 8 + 5 * t) - i * 3, .42 + i * .17, 0, () => {
      ink(c, 'M-29 42L-19 26L-18 15L-10 8L-9 -7L3 -10L7 -4L12 -3L15 14L21 21L23 33L31 42Z', i % 2 ? jade : deep, gold)
      ink(c, 'M-19 28L-18 15L-10 8L-9 -7L3 -10L-5 1L-4 9L-14 19L-15 29L-26 40Z', '#59beaa')
      for (let j = 0; j < 3; j++) {
        const h = 32 + sin(16 * t + i + j) * 5
        line(c, 4 + j * 1.3, 9, 1 + j * 1.1, h, j === 0 ? sea : '#f3fffcb0', 1.2)
      }
    })
  }
  for (const x of [-11, 0, 11]) line(c, x, -6, x, -21, deep, 3.5)
  tower(c, -22, 23, deep)
  tower(c, -31, 15, deep)
  for (let i = 0; i < 6; i++) {
    pose(c, 0, 39 + i * 3.2, 1, 0, () => {
      c.scale(1, .13)
      arc(c, 46 + sin(i * 4 + t * 7) * 23, i % 2 ? sea : jade, 4, t * 6 + i * 2, 4.9)
    })
  }
}

function streams(c: Pen, spin: number, inverted: boolean) {
  const tint = inverted ? flame : sea
  c.save()
  if (inverted) c.scale(1, -1)
  for (let i = 0; i < 4; i++) {
    const angle = (inverted ? -spin : spin) + i * PI / 2
    const r = 104 + 5 * cos(angle * 3)
    pose(c, 0, 0, r / 100, angle, () => {
      const ribbon = c.createLinearGradient(0, -98, 100, 0)
      ribbon.addColorStop(0, tint + '00')
      ribbon.addColorStop(.55, (inverted ? red : jade) + 'b0')
      ribbon.addColorStop(.86, tint)
      ribbon.addColorStop(1, ivory)
      c.fillStyle = ribbon
      c.beginPath()
      c.moveTo(-35, -102)
      c.bezierCurveTo(38, -116, 116, -89, 94, 9)
      c.bezierCurveTo(102, -56, 70, -113, -35, -102)
      c.fill()
      arc(c, 113, tint, .82, -1.96, 1.56)
      arc(c, 118, gold, .52, -1.4, .61)
      halo(c, 96, -9, 17, tint, ivory)
      star(c, 96, -9, 11, ivory)
      for (let k = 0; k < 15; k++) {
        const b = -1.65 * noise(k + 41 * i)
        const reach = 102 + 30 * noise(k + 37 * i + 5)
        arc(c, reach, k % 3 ? tint + 'aa' : gold, .45 + .64 * noise(k), b, .015 + .094 * noise(k + 91))
      }
    })
  }
  c.restore()
}

export function penglai(c: Pen, t: number, origin: number) {
  const open = ease(t * 3.6)
  const fall = ease((t - .82) * 5.6)
  const a = origin + .82 * PI * open + t * 1.7
  halo(c, 0, 0, 139 * open, jade, deep)
  pose(c, 0, 0, open * (1 - .38 * fall), 0, () => {
    for (let i = 0; i < 48; i++) {
      c.rotate(tau / 48)
      const r = 95 + 29 * noise(i) * (.5 + .5 * sin(i + t * 11))
      line(c, 0, -73, 0, -r, i % 4 ? '#48c5bd81' : gold, .55 + 1.5 * noise(i))
    }
    streams(c, a + t * 4, false)
    bagua(c, 1, a)
    for (let i = 0; i < 3; i++) {
      const b = 2.1 * i + t * 6
      arc(c, 102 + i * 4, i === 1 ? sea : gold, 1.4, b, 1.27)
      star(c, (102 + i * 4) * cos(b + 1.27), (102 + i * 4) * sin(b + 1.27), 8, ivory)
    }
    pose(c, 0, 44 * (1 - open) + 28 * fall, .97 * ease((t - .07) * 4), 0, () => peak(c, t))
    for (let i = 0; i < 3; i++) {
      const b = a * 2 + i * tau / 3
      crane(c, 85 * cos(b), 57 * sin(b), 19 + 8 * sin(b), 2 * t + i)
    }
  })
  motes(c, 1.6 * t, 92, gold, 131)
}

export function crack(c: Pen, x: number, y: number, u: number, v: number, seed: number, color: string, width: number) {
  const dx = u - x
  const dy = v - y
  c.beginPath()
  c.moveTo(x, y)
  for (let i = 1; i < 28; i++) {
    const p = i / 28
    const jag = (noise(seed * 31 + i) - .5) * .155 * sin(PI * p)
    const px = x + dx * p - dy * jag
    const py = y + dy * p + dx * jag
    c.lineTo(px, py)
  }
  c.lineTo(u, v)
  stroke(c, color + '18', width * 11)
  stroke(c, color + '40', width * 6)
  stroke(c, color, width * 2.2)
  stroke(c, ivory, width)
  for (let i = 5; i < 24; i += 6) {
    const p = i / 28
    const n = (noise(seed * 31 + i) - .5) * .155 * sin(PI * p)
    c.beginPath()
    c.moveTo(x + dx * p - dy * n, y + dy * p + dx * n)
    for (let j = 1; j <= 8; j++) {
      const a = p + j * .018 + noise(seed + j) * .034
      const b = n + (j * .021 + noise(i * 13 + j) * .055) * (i % 4 === 1 ? 1 : -1)
      c.lineTo(x + dx * a - dy * b, y + dy * a + dx * b)
    }
    stroke(c, color + 'a6', width * 1.3)
    stroke(c, ivory, width * .35)
  }
}

export function ghostGate(c: Pen, t: number, origin: number) {
  const rise = ease(t * 4)
  const gap = Math.sin(PI * clamp((t - .16) * 1.42))
  const pull = ease((t - .72) * 3.6)
  const spin = origin - t * 6 - pull * 2.7
  halo(c, 0, 0, 133 * rise, '#8f1039', night)
  pose(c, 0, 0, rise * (1 - .88 * pull), spin, () => {
    streams(c, -t * 3, true)
    dot(c, 0, 0, 71, night + 'dd')
    for (let i = 0; i < 9; i++) {
      c.rotate(tau / 9)
      const r = 84 + sin(i * 23 + 9 * t) * 8
      ink(c, 'M-3 -64Q-9 -98 53 -110Q10 -92 8 -65L0 -46Z', i % 2 ? night : '#831334', flame, .55)
      arc(c, r, '#430e2d', 6, -.68, .6)
      arc(c, r + 2, flame, 1.4, -.68, .6)
      arc(c, r + 19, gold, .87, -.45, .4)
      rock(c, r + 13, -24, 5 + 5 * noise(i), t * 7 + i, true)
      if (i % 3 === 0) crack(c, 67, -6, 123, -43, i + Math.floor(t * 14), red, .68)
    }
  })
  pose(c, 0, 42 * (1 - rise), rise * (1 - pull), 0, () => {
    halo(c, 0, 4, 58 * gap, flame)
    for (let i = 0; i < 9; i++) {
      const x = (noise(i) - .5) * gap * 26
      const y = 40 - (t * 126 + noise(i + 31) * 62) % 62
      line(c, x, y, x, y + 9, i % 2 ? gold : ivory, .87)
    }
    for (const side of [-1, 1]) {
      pose(c, side * (15 + 15 * gap), 0, 1, 0, () => {
        c.scale(side, 1)
        ink(c, 'M-15 -25H15V44L-15 51Z', night, gold)
        ink(c, 'M-12 -20H10V40L-12 45Z', '#632031', flame)
        ink(c, 'M0 -16L7 2L0 29L-8 4Z', red, gold)
        ink(c, 'M0 -10L3 4L0 20L-4 5Z', gold)
        line(c, 15, -26, 15, 44, night, 5)
      })
    }
    tower(c, -35, 60, night)
    tower(c, -53, 35, night)
    line(c, -48, 47, 48, 47, gold, 1.3)
    crack(c, 0, -24, 0, 46, Math.floor(t * 15), flame, 1.6 * gap + .1)
    star(c, 0, 9, 19 * gap, ivory)
  })
  motes(c, 2 * t, 116, flame, 137, true)
  if (pull > 0) {
    arc(c, 108 * pull, red, 2)
    halo(c, 0, 0, 42 * pull, gold, ivory)
  }
}
