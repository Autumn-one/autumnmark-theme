import type { Pen } from './api'
import { bolt, burst, clamp, fill, iris, light, noise, out, oval, plasma, star, stroke, tau } from './brush'

const fire = new Path2D('M0 7Q-26 2 -16 -30Q-12 -22 -7 -24C-10 -50 26 -44 8 -87C45 -49 1 -46 12 -31Q20 -38 25 -38C13 -31 30 2 0 7Z')
const ember = new Path2D('M-5 -1C-13 -27 24 -27 10 -61Q15 -41 3 -36Q-24 -17 -5 -1Z')

export function amaterasu(c: Pen, t: number) {
  const s = out(t * 4)
  light(c, 0, -20, 150, '#e52742', '#150c23')
  c.save()
  c.scale(s, s)
  c.rotate(-.18)
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 14
    const wave = Math.sin(i + t * 17)
    c.save()
    c.translate(x * s, 22 - Math.abs(x) * .08)
    c.rotate(x * .003 + wave * .14)
    c.scale(.83, .43 + .8 * noise(i) + .32 * wave)
    fill(c, fire, '#180f24')
    stroke(c, fire, 1.6, '#bf103c')
    fill(c, ember, i % 2 ? '#8b1742' : '#4c2444')
    c.restore()
    star(c, x * 1.24 + 8 * wave, 14 - 166 * ((noise(i) + t) % 1), 8, '#ff5033')
  }
  c.restore()
  iris(c, 'mangekyo', 28 * s, t * 3)
  star(c, -9, -13, 42, '#ffe0ab')
}

const spike = new Path2D('M-29 -43C-110 -128 24 -173 64 -262Q69 -212 42 -180L74 -199C-1 -116 67 -121 29 -46L15 -82Q-13 -59 -29 -43Z')
const split = new Path2D('M-17 -60C-89 -150 48 -156 56 -236C-6 -148 -9 -159 -1 -117L17 -140Q-5 -104 -17 -60Z')
const shard = new Path2D('M-1 -62Q-53 -117 -32 -169Q-35 -115 -6 -102L-13 -137Q-5 -114 14 -92Z')

export function kagutsuchi(c: Pen, t: number) {
  const fan = out(t * 3.8)
  const close = clamp((t - .63) / .31) ** 2
  const angle = -t * 3.9 - close * 2
  light(c, 0, 0, 277 * (1.12 - close * .6), '#ed2247', '#0f0c1c')
  c.save()
  c.rotate(angle)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    c.save()
    c.scale(.6 + fan * .4, .18 + fan * .82 - close * .78)
    c.rotate(.18 * Math.sin(12 * t))
    fill(c, spike, '#171025')
    stroke(c, spike, 2.5, '#a60f36')
    fill(c, split, '#9c143d')
    stroke(c, split, 1.5, '#ff925d')
    c.rotate(-.4)
    fill(c, shard, '#2c1736')
    stroke(c, shard, 2, '#f53647')
    c.rotate(-.23)
    for (let j = 0; j < 2; j++) {
      const p = (t * 1.9 + noise(i * 3 + j)) % 1
      c.translate(-15, -63)
      c.save()
      c.translate(22 * Math.sin(t * 13 + j), -105 * p)
      c.scale(.39 - .2 * p, .6)
      fill(c, fire, '#1c112a')
      stroke(c, fire, 2.5, '#dc1d3b')
      c.restore()
    }
    c.restore()
  }
  for (const r of [81, 159, 235]) {
    const arc = new Path2D()
    for (let j = 0; j < 3; j++) {
      const a = tau * j / 3 + r * .026
      const radius = r * (.16 + .84 * fan) * (1 - .68 * close)
      arc.moveTo(Math.cos(a) * radius, Math.sin(a) * radius)
      arc.arc(0, 0, radius, a, a + 1.5)
    }
    plasma(c, arc, 1.5, '#ff2d49')
  }
  burst(c, t, 313, '#da213e', 55)
  c.restore()
  iris(c, 'mangekyo', 23 + 45 * fan - 36 * close, angle)
  star(c, -19, -19, 37 + close * 200, '#fff5c9')
}

const kunai = new Path2D('M0 -54L14 -17L4 -7V19H-4V-7L-14 -17Z')
const crest = new Path2D('M-4 22A22 22 0 1 1 4 22V34H-4Z')
const cap = new Path2D('M-21 7A22 22 0 1 1 21 7Q0 -6 -21 7Z')
export function fan(c: Pen, size: number) {
  c.save()
  c.scale(size / 22, size / 22)
  fill(c, crest, '#fffaf2')
  fill(c, cap, '#de2441')
  stroke(c, cap, 2, '#21203b')
  stroke(c, crest, 2, '#21203b')
  c.restore()
}

export function swap(c: Pen, t: number) {
  const turn = Math.PI * out((t - .19) * 2.1)
  const span = 109 * out(t * 4)
  c.rotate(-.23)
  light(c, 0, 0, 118, '#9b5eff')
  bolt(c, -span, 0, 2 * span, 0, Math.floor(17 * t), 2.8, '#8548ef')
  for (const side of [-1, 1]) {
    const x = side * span
    c.save()
    c.translate(x, 0)
    c.scale(.59, 1)
    light(c, 0, 0, 127, '#7b4dff')
    iris(c, 'rinnegan', 72, t * 3 * side)
    for (let i = 0; i < 3; i++) {
      const r = 74 + (1 - ((t * 2 + i / 3) % 1)) * 35
      plasma(c, oval(0, 0, r), 1.5, '#8b4ffa')
    }
    c.restore()
    c.save()
    c.translate(x * Math.cos(turn), side * Math.sin(turn) * 43)
    c.rotate(.23 + turn * 2)
    if (side > 0) {
      fan(c, 21)
    } else {
      fill(c, kunai, '#161c35')
      fill(c, new Path2D('M0 -54L14 -17L0 -7Z'), '#89a7bf')
      stroke(c, kunai, 1.5, '#f5ffff')
      stroke(c, oval(0, 24, 7), 3.5, '#18203a')
    }
    c.restore()
  }
  star(c, 0, 0, 55 + 57 * Math.sin(turn))
  burst(c, t, 207, '#9f46fe')
}

const rock = new Path2D('M-15 -5L1 -15L15 -8L13 5L1 12L-7 8Z')
const rockFace = new Path2D('M-15 -5L1 -15L15 -8L5 0Z')
export function gravity(c: Pen, t: number) {
  const core = 15 + 58 * out(t * 1.32)
  light(c, 0, 0, 195, '#8152ee', '#20192d')
  plasma(c, oval(0, 0, core + 4), 4, '#be89fd')
  fill(c, oval(0, 0, core), '#171330')
  for (let i = 0; i < 70; i++) {
    const p = clamp(t * 1.55 - .7 * noise(i))
    if (!p) continue
    c.save()
    c.rotate(i * 2.4 - 1.4 * p)
    c.translate(0, -(290 * (1 - p ** 2) + core * (.47 + .7 * noise(i * 2))))
    c.rotate(p * 9 + i)
    const k = .2 + p * noise(i * 9) * 1.2
    c.scale(k, k)
    fill(c, rock, '#4b4578')
    fill(c, rockFace, '#bfb6f7')
    stroke(c, rock, 1, '#f0daff')
    c.restore()
  }
  star(c, 0, -core, core * 2)
}
