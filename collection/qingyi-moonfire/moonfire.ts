import type { Pen } from './api'
import { clamp, crescent, disc, flash, glow, lotus, out, place, ring, seed, smooth, sparks, star, tau, tint } from './jade'

export function flame(c: Pen, t: number, length: number) {
  const wave = Math.sin(t * tau)
  const tip = Math.sin(t * tau * 2 + 1.1) * 17
  place(c, 0, 0, 0, length / 104)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-28, -4, -37, -33, -25, -62)
  c.quadraticCurveTo(-24, -42, -16, -40)
  c.bezierCurveTo(-21, -71, 21 * wave, -79, tip, -104)
  c.bezierCurveTo(11 + tip, -85, 28, -69 + wave * 9, 15, -40)
  c.quadraticCurveTo(31, -47, 28, -67)
  c.bezierCurveTo(44, -35 + wave * 12, 20, -2, 0, 0)
  c.fillStyle = tint(c.createLinearGradient(0, 0, 0, -104), '#1745b7ef', '#007de4e0', '#11dcead5', '#56fbffe8', '#20aaf148')
  c.fill()
  c.lineWidth = 1.6
  c.strokeStyle = '#b1ffff'
  c.stroke()
  c.beginPath()
  c.moveTo(-3, -1)
  c.bezierCurveTo(-29, -29, 11 * wave, -44, 2 + tip, -79)
  c.bezierCurveTo(6 + tip, -53, 23, -30, -3, -1)
  c.fillStyle = tint(c.createLinearGradient(0, -2, 0, -78), '#82fdff', '#fff', '#66fffd11')
  c.fill()
  c.restore()
}

export function kindle(c: Pen, t: number) {
  const s = out(t * 4)
  place(c, 0, 0, 0, s)
  glow(c, 0, 0, 187, '#18cef680')
  crescent(c, 109 + 10 * t, -.8 - t * 1.1)
  place(c, 0, 49)
  flame(c, t * 2, 183 - 48 * t)
  c.restore()
  sparks(c, t * .93, 31, 205)
  flash(c, 36 + 38 * (1 - t))
  c.restore()
}

export function ignition(c: Pen, t: number) {
  const form = out(t * 4)
  const eruption = out((t - .36) * 3.6)
  const blast = Math.sin(clamp((t - .36) * 2.3) * Math.PI)
  const radius = form * (70 - 18 * smooth((t - .2) * 6) + 45 * eruption)
  glow(c, 0, 0, 236 * form, '#0556a5cc', '#092c78')
  place(c, 0, 0, tau * (1.2 * t + eruption * .47))
  for (let j = 0; j < 3; j++) {
    c.rotate(tau / 3)
    c.beginPath()
    c.moveTo(radius * .34, 0)
    c.bezierCurveTo(radius, 25, 194, -57, 77, -170)
    c.bezierCurveTo(228, -67, 149, 63, 1, 52)
    c.fillStyle = tint(c.createLinearGradient(70, -175, 70, 75), '#2390ec00', '#01b5e3be', '#1842a9c9')
    c.fill()
    c.strokeStyle = '#50ffffc9'
    c.lineWidth = 1.8
    c.stroke()
    ring(c, 155 + 18 * Math.sin(t * 9), '#209acd', 2, 1, .43, -1.78, -.6)
    star(c, 147, -44, 10 + 8 * eruption, '#cbffff')
  }
  c.restore()

  for (let i = 0; i < 28; i++) {
    const a = tau * (i / 28 + t * .7 + eruption * .42)
    const length = (64 + 23 * Math.sin(i * 3.5 + t * 27) + blast * 50) * form
    place(c, Math.cos(a) * radius, Math.sin(a) * radius, a + .73, .85, 1)
    flame(c, seed(i) + 3 * t, length)
    c.restore()
  }
  disc(c, 0, 0, radius, tint(c.createRadialGradient(-16, -13, 0, 0, 0, radius + .1),
    '#0b467b', '#042d7e', '#0e98d9', '#92ffff'))
  for (const d of [-1, 1]) {
    ring(c, radius * 1.39 + 12 * d * form, '#b1ffff', 1.7, .32, t * 3 + d * .48)
    ring(c, radius + 5 * d * form, '#fff9ad', 1.4)
  }
  place(c, 0, 0, 0, .88)
  crescent(c, radius * .96, -.65 + t * 2)
  lotus(c, radius * .78, form)
  c.restore()
  if (eruption > 0) {
    c.save()
    c.globalAlpha *= 1 - eruption
    ring(c, 72 + eruption * 160, '#159cee', 9)
    ring(c, 80 + eruption * 160, '#fff', 3)
    c.restore()
  }
  sparks(c, t * 1.45, 89, 242, '#00c5fb', 1.15)
  flash(c, 17 + 112 * blast)
}

function node(index: number, rim: boolean) {
  const n = index % 13
  const a = tau * (n + (rim ? .36 : 0) + seed(n + 4) * .4) / 13
  const r = rim ? 108 : 32 + seed(n) * 45
  return [Math.cos(a) * r, Math.sin(a) * r] as const
}

// Adjacent pieces share exactly the same vertices when time reaches the restored moon.
const fragments = Array.from({ length: 13 }, (_, i) => {
  const inside = node(i, false)
  const next = node(i + 1, false)
  const rim = node(i, true)
  const edge = node(i + 1, true)
  return [[[0, 0], inside, next], [inside, rim, next], [rim, next, edge]].map(vertices => {
    const piece = new Path2D()
    for (const [x, y] of vertices) piece.lineTo(x, y)
    piece.closePath()
    return { piece, direction: Math.atan2(rim[1], rim[0]) }
  })
}).flat()

export function clock(c: Pen, rotation: number, size: number) {
  place(c, 0, 0, rotation, size / 151)
  ring(c, 150, '#bc7828', 2)
  ring(c, 142, '#ffc758', 1)
  ring(c, 130, '#be832a', 1.4)
  for (let i = 0; i < 60; i++) {
    c.rotate(tau / 60)
    c.fillStyle = i % 5 ? '#ce9042' : '#804119'
    c.fillRect(-.85, -141, 1.7, i % 5 ? 5 : 11)
    if (i % 5) continue
    c.beginPath()
    c.moveTo(0, -123)
    c.lineTo(-10, -150)
    c.lineTo(0, -166)
    c.lineTo(10, -150)
    c.closePath()
    c.fillStyle = '#057d89'
    c.fill()
    c.lineWidth = 1.3
    c.strokeStyle = '#ffe098'
    c.stroke()
    star(c, 0, -150, 12, '#ffdc8d')
    ring(c, 177, '#a87842', 1.4, 1, 0, -1.8, -1.35)
  }
  c.restore()
}

export function mend(c: Pen, t: number) {
  const seal = smooth((t - .48) * 4)
  const turn = 1 - (1 - t) ** 1.7
  glow(c, 0, 0, 227, '#008c959e', '#113067')
  for (const sign of [-1, 1]) {
    place(c, 0, 0, -tau * turn * 1.8 + Math.PI * sign / 2)
    c.globalAlpha *= .64
    crescent(c, 193 - 52 * seal, 0, true)
    c.restore()
  }
  clock(c, -turn * tau * .81, 151 - 22 * seal)
  for (let i = 0; i < 36; i++) {
    const a = (i / 36 - turn * 1.28) * tau
    const r = (185 + seed(i + 22) * 29) * (1 - seal * .48)
    ring(c, r, i % 2 ? '#dc9648ae' : '#5057c9a6', i % 4 ? .85 : 2.4, 1, a, 0, .44 * seed(i + 5))
    if (i % 3 === 0) star(c, r * Math.cos(a), r * Math.sin(a), 9, '#ffb93f', a)
  }
  disc(c, 0, 0, 109, tint(c.createLinearGradient(-90, -80, 68, 90), '#253b6c', '#177586', '#452b82'))
  const ice = tint(c.createLinearGradient(-105, -80, 106, 82), '#157987', '#aaf5ff', '#fff4ce', '#5eafb9', '#173d75')
  const sky = tint(c.createLinearGradient(15, -97, -64, 110), '#0b5a8c', '#5f95f7', '#e7c6ff', '#3983b5', '#173d75')
  fragments.forEach(({ piece, direction }, i) => {
    const apart = 1 - smooth((t - seed(i + 87) * .33) / .39)
    const offset = (32 + 78 * seed(i)) * apart
    place(c, Math.cos(direction - apart) * offset, Math.sin(direction - apart) * offset,
      apart * (seed(i + 28) * 1.8 + .06), 1 - .32 * apart)
    c.fillStyle = i % 3 ? ice : sky
    c.fill(piece)
    c.lineWidth = 1.8
    c.strokeStyle = i % 3 ? '#fff6bb' : '#e69f37'
    c.stroke(piece)
    c.restore()
  })
  if (seal) {
    c.save()
    c.globalAlpha *= seal
    disc(c, 0, 0, 109, tint(c.createLinearGradient(-50, -95, 17, 106), '#fff9c3', '#fff', '#91e1e2'))
    ring(c, 112, '#ecae35', 4)
    lotus(c, 90, seal)
    c.restore()
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7 - turn * 1.3) * tau
    const r = (1 - seal) * (36 + seed(i + 19) * 75)
    glow(c, r * Math.cos(a), r * Math.sin(a), 27, '#a0fffeb2', '#fffff8')
  }
  sparks(c, 1 - t, 74, 240, '#288faa', .92)
  flash(c, 26 + 126 * Math.sin(seal * Math.PI), '#ffbf43')
}

export function spiral(c: Pen, t: number) {
  for (let i = 0; i < 6; i++) {
    const a = tau * (t * .85 + i / 6)
    const r = 113 * out(t * 4)
    place(c, r * Math.cos(a), r * Math.sin(a), a)
    flame(c, t * 2 + i, 102)
    c.restore()
  }
  kindle(c, t)
}
