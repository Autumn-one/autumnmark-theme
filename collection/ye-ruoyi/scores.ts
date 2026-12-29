import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, blue, blush, bronze, dot, flower, glow, gold, gradient, jade, leaf, mint, petal, pine, place,
  ribbon, rose, scatter, silk, star, stroke, sword, tint } from './brush'

function rays(c: Pen, t: number, count: number, color: string) {
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    const u = clamp((t - noise(i) * .31) * 1.52)
    const r = 124 * (.4 + .64 * noise(i + 6))
    if (u === 0 || u === 1) continue
    c.beginPath()
    c.moveTo(r * u ** 2, 0)
    c.lineTo(r * ease(u), 0)
    stroke(c, i % 3 ? color : gold, .3 + .7 * Math.sin(u * Math.PI))
  }
}

function cloud(c: Pen, x: number, y: number, r: number) {
  place(c, x, y, 0, r, () => {
    c.beginPath()
    c.moveTo(-32, 4)
    c.bezierCurveTo(-20, 2, -13, 4, -10, -2)
    c.bezierCurveTo(-2, -16, 9, -9, 8, -2)
    c.bezierCurveTo(15, -8, 16, 0, 27, -2)
    c.bezierCurveTo(13, 2, -2, 5, -32, 4)
    c.fillStyle = gradient(c, 0, -10, 0, 16, '#fdfae4', '#ecffef', '#62dfcc46')
    c.fill()
    stroke(c, '#c79242', .56)
    c.beginPath()
    c.moveTo(-12, 2)
    c.bezierCurveTo(5, 0, -9, -8, 5, -6)
    c.quadraticCurveTo(11, -1, 3, 0)
    stroke(c, jade, .6)
  })
}

export function cloudGate(c: Pen, t: number, origin: number) {
  const grow = ease(t * 3)
  const open = ease((t - .21) * 3)
  const turn = origin + t * tau * 1.18
  place(c, 0, 0, 0, grow, () => {
    glow(c, 0, 0, 123, jade)
    const ring = 75 + 14 * open
    arc(c, ring, '#329b8791', 1.6)
    arc(c, ring + 3, bronze, .53)
    for (let i = 0; i < 5; i++) {
      const a = turn + i * tau / 5
      ribbon(c, 104, a, 2.6, 17, i % 2 ? rose : jade, .105)
      const angle = a * .5 + i * Math.PI / 5
      const x = ring * Math.cos(angle)
      const y = ring * Math.sin(angle)
      glow(c, x, y, 19, gold)
      flower(c, x, y, angle, 10 + open * 4, grow)
      star(c, Math.cos(a) * 103, Math.sin(a) * 103, 5, mint)
    }
    for (let j = 0; j < 3; j++) {
      const a = j * tau / 3 + turn * .64
      cloud(c, 70 * Math.cos(a), 61 * Math.sin(a), .9)
    }
    place(c, 0, 0, turn * .35, .5 + .5 * open, () => {
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5)
        leaf(c, 0, -35, -.96, 24)
      }
      flower(c, 0, 0, .5, 44, open)
    })
    tint(c, 1 - clamp((t - .34) * 4), () => {
      const a = origin + 1.7 * tau * ease(t * 1.8)
      sword(c, 0, 0, a, 1, false, t * 10)
    })
  })
  if (open) {
    scatter(c, (t - .21) * 1.26, 63, 125)
    tint(c, .87, () => {
      const a = -.42 + .19 * Math.sin(t * tau)
      place(c, 0, 5, a, open, () => {
        c.scale(1, .23)
        arc(c, 125, '#07907d', 4, -.32, Math.PI + .6)
        arc(c, 120, gold, 2.3, -.75, Math.PI + 1.4)
      })
    })
  }
}

export function dial(c: Pen, angle: number, r: number, ink: string, divisions = 48) {
  place(c, 0, 0, angle, r / 100, () => {
    arc(c, 100, ink, 1.3)
    arc(c, 97, gold, .76)
    arc(c, 87, ink, .61)
    c.beginPath()
    for (let i = 0; i < divisions; i++) {
      c.rotate(tau / divisions)
      c.moveTo(95, 0)
      c.lineTo(i % 4 ? 92 : 83, 0)
    }
    stroke(c, ink, 1)
    for (let i = 0; i < 8; i++) {
      c.rotate(tau / 8)
      dot(c, 99, 0, 3.1, bronze)
      dot(c, 99, 0, 1.85, silk)
      c.beginPath()
      c.moveTo(78, -4)
      c.lineTo(85, 0)
      c.lineTo(78, 4)
      stroke(c, gold, 1.5)
    }
  })
}

export function battleArray(c: Pen, t: number, origin: number) {
  const deploy = ease(t * 3.8)
  const converge = ease((t - .32) * 5)
  const impact = ease((t - .47) * 4.7)
  const rotation = origin - t * tau * .8 - converge * .38
  place(c, 0, 0, rotation, deploy, () => {
    glow(c, 0, 0, 132, '#b42649')
    dial(c, 0, 101, '#95203b', 64)
    dial(c, -rotation * .48, 64, '#842543', 32)
    for (let i = 0; i < 8; i++) {
      c.rotate(tau / 8)
      c.beginPath()
      c.moveTo(99, 0)
      c.lineTo(0, 99)
      stroke(c, bronze, .8)
      c.beginPath()
      c.moveTo(96, 0)
      c.lineTo(-67, 67)
      stroke(c, '#a42445b5', .6)
    }
    for (let i = 0; i < 16; i++) {
      const front = i % 2 === 0
      const u = ease((t - i * .012) * 5)
      if (!u) continue
      const a = i * tau / 16
      const d = (front ? 117 : 94) - 21 * converge + impact * 12
      const size = (front ? .81 : .55) * u * (1 - impact * .31)
      sword(c, d * Math.cos(a), d * Math.sin(a), a + Math.PI + .58 * (1 - converge), size, true, i + t * 13)
    }
  })
  if (t < .47) {
    ribbon(c, 79 * deploy, rotation, -4.2, 19, rose, .04)
    star(c, 0, 0, 9 + 13 * converge, rose)
  } else {
    const u = (t - .47) / .53
    glow(c, 0, 0, 92 * (1 - impact) + 28, gold)
    arc(c, 123 * impact, '#c53938a8', 3.6 * (1 - u) + .1)
    rays(c, u, 87, rose)
    for (let i = 0; i < 4; i++) {
      ribbon(c, 111 * impact, -t * 9 + i * tau / 4, -2.1, 12, i % 2 ? rose : bronze, .08)
    }
  }
  place(c, 0, -114 * (1 - converge), 0, converge, () => {
    sword(c, 0, -39, Math.PI / 2, 1.1, true, t * 9)
    star(c, 0, 60, 8 + impact * 12)
  })
}

export function gather(c: Pen, seconds: number) {
  const power = ease(seconds / 1.4)
  const angle = seconds * (3 + power)
  glow(c, 0, 0, 42 + power * 56, jade)
  dial(c, angle * .4, 37 + power * 41, pine, 32)
  for (let i = 0; i < 3; i++) {
    ribbon(c, 93, angle + i * tau / 3, -2.83, 6 + power * 8, i === 1 ? rose : jade, .055)
  }
  for (let i = 0; i < 35; i++) {
    const u = (seconds * .83 + noise(i)) % 1
    const a = i * 2.4 + u * 3.9
    const r = 118 * (1 - u)
    if (i % 3) petal(c, r * Math.cos(a), r * Math.sin(a), a, 13 * Math.sin(u * Math.PI))
    else star(c, r * Math.cos(a), r * Math.sin(a), 7 * (1 - u))
  }
  sword(c, -28 * power, 35 * power, -.9, .25 + .9 * power, false, angle)
  star(c, 0, 0, 6 + 13 * power + 3 * Math.cos(9 * seconds), mint)
}

export function cleave(c: Pen, t: number) {
  const cut = ease(t * 3.4)
  place(c, 0, 0, -.74, 1, () => {
    glow(c, 0, 0, 75, mint)
    const x = -121 + cut * 244
    c.beginPath()
    c.moveTo(-128, 0)
    c.quadraticCurveTo(0, -35, x, 0)
    c.quadraticCurveTo(0, 12, -128, 0)
    c.fillStyle = gradient(c, 0, -20, 0, 31, jade, mint, silk, pine)
    c.fill()
    stroke(c, jade, .7)
    star(c, x, 0, 26 * (1 - t))
    sword(c, x - 87, 0, 0, 1, false, t * 13)
  })
  const u = clamp((t - .09) * 1.15)
  if (u > 0) {
    rays(c, u, 44, jade)
    scatter(c, u, 54, 112)
    for (const side of [0, Math.PI]) ribbon(c, 105 * ease(u * 4), side + u * 5, 3.36, 12, side ? jade : rose)
  }
}

const north = [[-64, 20], [-43, 4], [-21, 3], [0, -9], [36, -24], [56, 5], [14, 19], [0, -9]]
export function dipper(c: Pen, t: number, size: number) {
  place(c, 0, 0, -.35 + .31 * t, size, () => {
    const until = ease(t * 1.64) * (north.length - 1)
    for (let i = 1; i <= Math.ceil(until); i++) {
      const [x, y] = north[i - 1]
      const [endX, endY] = north[i]
      const mix = clamp(until - i + 1)
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + mix * (endX - x), y + mix * (endY - y))
      stroke(c, blue, 2.3)
      stroke(c, silk, 1.1)
    }
    for (let i = 0; i <= until; i++) {
      const [x, y] = north[i]
      dot(c, x, y, 4, blue)
      star(c, x, y, 7.5 + 2 * Math.sin(10 * t + i))
    }
  })
}

export function astrolabe(c: Pen, t: number) {
  const r = ease(t * 3)
  place(c, 0, 0, 0, r, () => {
    const sky = c.createRadialGradient(0, 0, 2, 0, 0, 103)
    sky.addColorStop(0, '#145773f0')
    sky.addColorStop(.67, '#183d62cd')
    sky.addColorStop(1, '#38789a00')
    dot(c, 0, 0, 103, sky)
    dial(c, t * 1.65, 100, blue)
    dial(c, -t * 2, 81, gold, 36)
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4 + t
      const d = 70 * Math.sqrt(noise(i))
      dot(c, d * Math.cos(a), d * Math.sin(a), .65 + .46 * Math.sin(i + t * 6), silk)
    }
    for (let i = 0; i < 3; i++) {
      place(c, 0, 0, i * Math.PI / 3 + t, 1, () => {
        c.scale(1, .34)
        arc(c, 113, gold, 1.7)
        const a = t * 6 + i
        star(c, 113 * Math.cos(a), 113 * Math.sin(a), 8, i % 2 ? blush : mint)
      })
    }
    dipper(c, t, 1.04)
  })
}
