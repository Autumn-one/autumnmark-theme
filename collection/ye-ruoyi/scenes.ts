import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, blue, bronze, dot, fill, flower, glow, gold, gradient, jade, leaf, mint, pine, place,
  rose, silk, star, stroke, tint } from './brush'

export function ripples(c: Pen, t: number, y: number, size = 1) {
  place(c, 0, y, 0, size, () => {
    c.scale(1, .24)
    for (let i = 0; i < 4; i++) {
      const p = clamp((t - i * .09) * 1.4)
      if (p === 0 || p === 1) continue
      tint(c, 1 - p ** 2, () => {
        arc(c, 94 * p, jade, 2.5)
        arc(c, 99 * p, bronze, 1.4, i * 2 + t * 2, 4.1)
      })
    }
  })
}

export function moon(c: Pen, x: number, y: number, r: number) {
  glow(c, x, y, r * 1.85, gold)
  dot(c, x, y, r, gradient(c, x - r, y - r, r, r * 2, '#fffcee', silk, '#ffd382'))
  place(c, x, y, 0, 1, () => arc(c, r * .97, '#ac642aa1', .77))
}

export function lantern(c: Pen, x: number, y: number, scale: number, a: number) {
  place(c, x, y, a, scale, () => {
    glow(c, 0, 0, 48, gold)
    c.fillStyle = rose
    c.fillRect(-.8, -31, 1.6, 65)
    c.fillRect(-2.6, 30, 5.2, 14)
    c.beginPath()
    c.roundRect(-20, -19, 40, 38, 14)
    fill(c, gradient(c, -19, 0, 38, 0, '#932445', '#ef5949', '#ffa154', '#ea4e43', '#96213a'))
    stroke(c, '#a35927', 1.2)
    for (const w of [6, 14]) {
      c.beginPath()
      c.ellipse(0, 0, w, 22, 0, 0, tau)
      stroke(c, '#ffdc7f9c', .94)
    }
    for (const dy of [-22, 17]) {
      c.fillStyle = gradient(c, -11, 0, 22, 0, bronze, silk, bronze)
      c.fillRect(-11, dy, 22, 5)
    }
    star(c, 0, 0, 11)
    dot(c, 0, 29, 3.3, gold)
  })
}

export function lights(c: Pen, t: number, count: number) {
  for (let i = 0; i < count; i++) {
    const u = clamp((t - noise(i) * .34) * 1.38)
    if (u === 0 || u === 1) continue
    const x = (noise(i + 4) - .5) * 190 + Math.cos(6 * u + i) * 11
    const y = (75 - 172 * u) + (noise(i + 8) - .5) * 42
    const size = .28 + .5 * i / count
    tint(c, 2 * Math.sin(u * Math.PI), () => lantern(c, x, y, size, .2 * Math.sin(i + t * 8)))
  }
}

function stone(c: Pen, x: number, y: number, black: boolean, size: number) {
  dot(c, x + 1, y + 1.8, size, '#69411960')
  const g = c.createRadialGradient(x - size * .3, y - size * .45, .05, x, y, size)
  g.addColorStop(0, black ? '#80918f' : '#ffffff')
  g.addColorStop(.5, black ? '#254144' : '#fff6cd')
  g.addColorStop(1, black ? '#061d26' : '#ca9457')
  dot(c, x, y, size, g)
  dot(c, x - size * .36, y - size * .48, size * .13, silk)
}

export function game(c: Pen, t: number, siege = false) {
  const rise = ease(t * 4)
  const drop = ease((t - .28) * 5)
  place(c, 0, 0, siege ? -Math.PI / 4 : -.17 + .14 * t, rise, () => {
    c.scale(1, siege ? 1 : .81)
    const wood = gradient(c, -69, -69, 138, 138, '#db913bad', '#ffdf9cda', '#fff4c7f2', '#dbaa58e0')
    c.beginPath()
    c.roundRect(-72, -72, 144, 144, 5)
    fill(c, wood)
    stroke(c, bronze, 1.4)
    c.beginPath()
    for (let k = -64; k <= 64; k += 16) {
      c.moveTo(k, -64)
      c.lineTo(k, 64)
      c.moveTo(-64, k)
      c.lineTo(64, k)
    }
    stroke(c, '#603913a3', .85)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      dot(c, 32, 32, 2.4, bronze)
      star(c, 69, 69, 5)
      stone(c, 16, -16, false, 7.1)
      stone(c, 32, -16, true, 7.3)
      stone(c, 0, -32, false, 7.1)
      if (siege) {
        stone(c, 48, -32, false, 7)
        stone(c, 32, 16, true, 7)
        stone(c, 48, 0, true, 7)
      }
    }
    if (drop > 0) {
      glow(c, 0, 0, 35, mint)
      stone(c, 0, -89 * (1 - drop), true, 8 + (1 - drop) * 6)
      arc(c, 58 * ease((t - .37) * 3), rose, .96)
    }
  })
}

export function parasol(c: Pen, t: number) {
  const opened = ease(t * 3.1)
  place(c, 0, 0, -.46 + 1.43 * t, opened, () => {
    const angle = tau / 18
    for (let i = 0; i < 18; i++) {
      c.rotate(angle)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(86, -15.2)
      c.quadraticCurveTo(78, 0, 86, 15.2)
      c.closePath()
      fill(c, gradient(c, 0, 0, 88, 0, jade, '#c2f1df', '#fff9de', '#70c9ac'))
      stroke(c, '#ae7446c7', .7)
      if (i % 3 === 1) flower(c, 66, 0, i, 12)
      else leaf(c, 68, 0, 1.2, 12)
    }
    arc(c, 54, gold, 1.2)
    dot(c, 0, 0, 8, bronze)
    star(c, 0, 0, 8)
  })
  for (let i = 0; i < 26; i++) {
    const x = (noise(i) - .5) * 200
    const y = (t * 420 + noise(i + 1) * 220) % 220 - 110
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x - 4, y + 14)
    stroke(c, '#188773bc', 1)
  }
}

export function pavilion(c: Pen, t: number, leaving: boolean) {
  const u = leaving ? 1 - ease(t) : ease(t * 2.3)
  moon(c, 14, -6 - 41 * u, 44 * u)
  place(c, 0, 36, 0, .6 + .4 * u, () => {
    tint(c, .42 + .56 * u, () => {
      c.fillStyle = pine
      c.fillRect(-63, -3, 126, 4)
      for (let level = 0; level < 3; level++) {
        place(c, 0, -level * 25, 0, 1 - level * .15, () => {
          for (const x of [-34, -18, 15, 31]) c.fillRect(x, -28, 3, 28)
          c.beginPath()
          c.moveTo(-56, -36)
          c.quadraticCurveTo(-32, -22, 0, -54)
          c.quadraticCurveTo(32, -22, 56, -36)
          c.quadraticCurveTo(43, -26, 34, -25)
          c.lineTo(-34, -25)
          c.closePath()
          fill(c, gradient(c, 0, -47, 0, 28, blue, pine, jade))
          stroke(c, bronze, 1.2)
          for (const x of [-41, 41]) lantern(c, x, -19, .19, Math.sin(t * 7) * .3)
        })
      }
      star(c, 0, -91, 9)
    })
  })
  ripples(c, t, 47)
  for (let i = 0; i < 12; i++) {
    const a = i * tau / 12 + .63 * t
    flower(c, Math.cos(a) * (32 + u * 64), Math.sin(a) * (40 + u * 47) + (1 - u) * 66, a, (6 + noise(i) * 9) * (.5 + .5 * u))
  }
}

export function pendant(c: Pen, t: number) {
  const scale = ease(t * 3)
  place(c, 0, -17, Math.cos(t * 10) * .11, scale, () => {
    glow(c, 0, 0, 85, gold)
    for (let j = -5; j <= 5; j++) {
      c.beginPath()
      c.moveTo(j * 1.5, 30)
      c.quadraticCurveTo(-8 + j * 2, 59, j * 2.6 + Math.sin(t * 8) * 17, 79 + Math.cos(j) * 2)
      stroke(c, j % 2 ? rose : '#eb694d', 2.45)
    }
    for (const side of [1, -1]) {
      place(c, 0, 0, 0, 1, () => {
        c.scale(side, 1)
        c.beginPath()
        c.moveTo(0, -17)
        c.bezierCurveTo(31, -46, 92, -16, 41, 5)
        c.bezierCurveTo(38, 28, 17, 27, 0, 18)
        c.closePath()
        fill(c, gradient(c, 0, -32, 0, 52, mint, jade, pine))
        stroke(c, bronze, 3)
        c.beginPath()
        c.arc(30, -4, 15, -.77, 4.8)
        stroke(c, gold, 2)
        flower(c, 31, -5, .2, 10)
      })
    }
    c.fillStyle = gold
    c.fillRect(-11, 22, 22, 11)
    place(c, 0, -7, Math.PI / 4, 1, () => {
      c.fillStyle = jade
      c.fillRect(-13, -13, 26, 26)
      c.lineWidth = 3
      c.strokeStyle = gold
      c.strokeRect(-13, -13, 26, 26)
    })
    star(c, 0, -7, 14)
  })
}
