import type { Pen } from './api'
import { bolt, burst, clamp, fill, light, noise, out, oval, plasma, star, stroke, tau } from './brush'

const azure = '#0371fa'

export function chidori(c: Pen, t: number, gather = false) {
  const pulse = Math.sin(t * 34)
  const power = gather ? .38 + .58 * t : .41 + .7 * out(t * 6)
  const r = power * (112 + 6 * pulse)
  const seed = Math.floor(t * 13)
  light(c, 0, 0, r * 1.35, azure)
  c.save()
  c.rotate(-.47)
  if (!gather) {
    c.scale(1.8, 1)
    burst(c, t, 150, azure)
  }
  for (let i = 0; i < 13; i++) {
    const a = i * tau / 13 + t * 1.3
    const len = r * (.28 + noise(seed + 31 * i) * .86)
    bolt(c, 0, 0, len * Math.cos(a), len * Math.sin(a), i + seed * 9, i % 4 ? 1.1 : 2.5, i % 3 ? azure : '#00c2ef')
  }
  c.restore()
  for (let i = 0; i < 4; i++) {
    c.save()
    c.rotate(t * 6 + i * 1.62)
    const d = new Path2D()
    d.ellipse(0, 0, r * .74, r * .26, 0, .2, 3.9)
    plasma(c, d, 1.2, '#44bcff')
    c.restore()
  }
  light(c, 0, 0, .52 * r, '#52e0ff')
  fill(c, oval(0, 0, r * .19), '#f5ffff')
  star(c, 0, 0, r * .95)
}

const mane = new Path2D('M-49 -21L-30 -62L0 -50L-24 -97L32 -62L41 -102L60 -67L102 -105L86 -52L143 -71L104 -20L124 -29L67 25L30 24Z')
const jaw = new Path2D('M-82 42L-41 55L26 2L52 9L-29 77L-72 73Z')
const snout = new Path2D('M-96 -8L-78 -17L-60 -12L-37 -33L-47 -55L-7 -38L25 -52L17 -39L76 -49L46 -24L74 -20L28 -1L45 9L-14 5L-50 19L-80 12L-90 21Z')
const antler = new Path2D('M-28 -41L-44 -91L-18 -60L8 -51L17 -103L28 -73L77 -135L57 -84L92 -91L30 -55L14 -36Z')
const teeth = new Path2D('M-80 11L-69 40L-67 13L-59 27L-52 17L-48 32L-41 15L-34 24L-25 9L-13 18L-12 1ZM-72 48L-62 30L-59 50L-51 38L-46 47L-34 27L-29 43L-55 59Z')
const face = new Path2D('M-89 -4L-78 -9L-68 1L-80 -2L-86 5ZM-58 -7L-29 -20L-34 -31L-13 -28L22 -34L8 -18L20 -16L-19 -10L-31 -14ZM-4 -2L58 -26L23 -6L29 -4Z')
const eye = new Path2D('M-29 -31L6 -29Q-26 -8 -29 -31')
const whisker = new Path2D('M-86 3Q-159 -28 -185 17T-250 51M-69 7C-181 75 -140 -68 -256 -44')

function thunderHead(c: Pen, t: number) {
  c.save()
  c.rotate(-.35 + .18 * Math.sin(6 * t))
  const g = c.createLinearGradient(-56, 44, 71, -58)
  g.addColorStop(0, '#29daff')
  g.addColorStop(.44, '#085cbb')
  g.addColorStop(1, '#34caff')
  light(c, 14, -22, 165, '#04aafb')
  fill(c, mane, '#106bd8ba')
  plasma(c, mane, 2, azure)
  fill(c, new Path2D('M-68 2L22 -7L7 28L-38 67L-71 59L-40 44L-39 29Z'), '#1c3567')
  for (const part of [antler, jaw, snout]) {
    fill(c, part, g)
    plasma(c, part, 2.6, '#3ad4fd')
  }
  fill(c, teeth, '#f0ffff')
  fill(c, face, '#083d89')
  fill(c, eye, '#ffffdb')
  star(c, -16, -26, 39)
  plasma(c, whisker, 1.5, azure)
  for (let i = 0; i < 11; i++) {
    const a = -.84 + i / 11
    bolt(c, 45, -32 + i * 3, 142 * Math.cos(a), 163 * Math.sin(a), i + Math.floor(t * 18), 1.2, '#20c6ff')
  }
  c.restore()
}

export function kirin(c: Pen, t: number) {
  const rush = clamp((t - .19) / .39) ** 2
  const hit = clamp((t - .53) / .47)
  const seed = Math.floor(t * 22)
  light(c, 0, 0, 132 + 100 * hit, '#248eff')
  for (let i = -2; i <= 2; i++) {
    bolt(c, 0, 0, (52 + 54 * i) * (1 - rush) + 53 * i, -420, seed + 5 * i, i ? 1.6 : 5.4)
  }
  if (t < .68) {
    c.save()
    c.globalAlpha *= clamp((.68 - t) * 10)
    c.translate(113 - 51 * rush, -172 + 140 * rush)
    const scale = (.42 + .78 * out(t * 4)) * (1 - .28 * rush)
    c.scale(scale, scale)
    thunderHead(c, t)
    c.restore()
  }
  c.save()
  c.scale(1.6, .33)
  for (let i = 0; i < 3; i++) {
    const r = 39 + ((t * 3 + i / 3) % 1) * 78 + hit * 180
    plasma(c, oval(0, 0, r), 3, '#0d94ee')
  }
  c.restore()
  if (hit) {
    burst(c, hit, 310, '#086cb9', 69)
    for (let i = 0; i < 14; i++) {
      const a = tau * i / 14
      bolt(c, 0, 0, 329 * out(hit * 3) * Math.cos(a), 162 * out(hit * 3) * Math.sin(a), seed + 14 * i, 2)
    }
    light(c, 0, 0, 210 * (1 - hit), '#3cdcff')
  }
  star(c, 0, 0, 82 + 224 * Math.sin(hit * Math.PI))
}

const limb = new Path2D('M-9 0Q-4 -59 -42 -110L-53 -81L-72 -142L-69 -124L-124 -203L-69 -164L-84 -211Q-24 -157 -14 -109L-3 -127Q21 -58 12 0Z')
const edge = new Path2D('M4 0L-8 -80L-33 -121L-60 -153L-73 -186L-26 -130L-9 -96L-6 -107L9 -44Z')
const arrow = new Path2D('M-279 0L-327 -37L-244 -22L-199 -6L-2 -6L-39 -30L78 0L-39 30L-2 6L-199 6L-244 22L-327 37Z')
const feather = new Path2D('M-21 -32L-112 -54L-217 -133L-140 -116L-221 -154L-343 -263L-288 -232L-304 -258L-134 -154L-43 -75Z')

export function indra(c: Pen, t: number) {
  const draw = out(t * 2.4)
  const release = clamp((t - .46) / .26)
  const trail = clamp((t - .52) / .48)
  const seed = Math.floor(t * 20)
  const violet = '#7834ef'
  c.rotate(-.22)
  light(c, 0, 0, 241, violet)
  const crystal = c.createLinearGradient(-315, 0, -26, 0)
  crystal.addColorStop(0, '#a66cfa69')
  crystal.addColorStop(.25, '#7644dfbc')
  crystal.addColorStop(.72, '#4a179cde')
  crystal.addColorStop(1, '#a463ff')
  c.save()
  c.globalAlpha *= 1 - .85 * trail
  c.scale(.2 + .8 * draw, .17 + .83 * draw)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(1, sign)
    for (let i = 0; i < 5; i++) {
      c.save()
      c.rotate(-i * .17 - .41 * (1 - draw))
      c.scale(1 - i * .066, 1 - i * .066)
      fill(c, feather, crystal)
      stroke(c, feather, 1.8, '#cc9dff')
      fill(c, new Path2D('M-288 -232L-134 -154L-43 -75L-100 -99Z'), '#d9afff6e')
      stroke(c, new Path2D('M-216 -149L-133 -124L-42 -63'), 1.5, '#efdeffbf')
      c.restore()
    }
    fill(c, limb, '#6630c9')
    plasma(c, limb, 2.4, '#aa63ff')
    fill(c, edge, '#e7bdff')
    const string = new Path2D()
    string.moveTo(-84, -210)
    string.lineTo(-64 - draw * (1 - out(release * 3)) * 193, 0)
    plasma(c, string, 2, '#fba27d')
    bolt(c, 0, 0, -78, -218, seed + sign, 1.2, violet)
    c.restore()
  }
  c.restore()
  if (release > 0) {
    const beam = new Path2D('M-435 0H620')
    plasma(c, beam, 5 + 12 * Math.sin(Math.PI * trail), violet)
    for (let i = 0; i < 6; i++) {
      bolt(c, -150, 0, 655, (i - 2.5) * 22, seed + i, 2.1, violet)
    }
    burst(c, trail, 349, '#863edc', 62)
  }
  c.save()
  c.translate(96 - 86 * draw + release ** 2 * 760, 0)
  fill(c, arrow, '#9145f2')
  plasma(c, arrow, 2.7, violet)
  stroke(c, new Path2D('M-289 0H60M-14 -19L58 0L-14 19'), 4, '#ffde88')
  bolt(c, 58, 0, -329, 0, seed, 3, '#ffb553')
  c.restore()
  light(c, 0, 0, 83, '#ffad46')
  star(c, 0, 0, 49 + 154 * release)
}
