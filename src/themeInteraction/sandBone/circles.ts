import { ease, turn, type Pen } from '../arcs/ink'
import {
  alpha,
  bone,
  chips,
  dot,
  glow,
  gold,
  ink,
  light,
  mint,
  place,
  poly,
  rise,
  rnd,
  shape
} from './ink'
import { deep, ember, flare, gradient, jade, ripple } from './light'

const { PI, cos, sin } = Math

// The sand moves toward the tip of each spiral while the whole storm rotates clockwise.
function whirl(c: Pen, t: number, angle: number, seed: number) {
  place(c, 0, 0, angle, 1 - seed * 0.037)
  const stream = gradient(
    c.createRadialGradient(0, 0, 32, 0, 0, 208),
    '#ffef97',
    '#ff9828',
    '#c64113',
    '#f19326',
    '#ffb63300'
  )
  shape(c, 'M-27 43C-132 10 -59 -149 74 -145Q137 -144 192 -92C63 -174 -114 -32 9 43Z', '#70251abf')
  shape(
    c,
    'M-15 49C-113 35 -92 -128 59 -153L26 -140Q124 -165 202 -85C120 -145 1 -104 -19 -45L-5 -56Q-32 -6 31 40Z',
    stream
  )
  shape(c, 'M-1 47C-109 12 -41 -137 110 -131Q37 -120 9 -86L25 -93C-15 -69 -44 -4 30 33Z', gold)
  shape(
    c,
    'M-70 3Q-73 -115 84 -155C-8 -123 -60 -70 -70 3M-14 37C-79 -5 -28 -116 116 -130C4 -111 -48 -37 -14 37',
    '#fff6bb'
  )
  shape(
    c,
    'M-85 -22Q-59 -142 92 -171Q-65 -128 -85 -22M68 -122Q127 -138 186 -90Q134 -123 68 -122',
    '#ef6e1a'
  )
  for (let i = 0; i < 94; i++) {
    const n = i + seed * 113
    const u = (rnd(n) + t * (0.95 + rnd(n + 16))) % 1
    const a = -0.45 - 3.42 * (1 - u)
    const r = 32 + 163 * (1 - u) ** 1.38 + (rnd(n + 418) - 0.5) * (31 + 40 * (1 - u))
    const size = 0.6 + rnd(n + 310) ** 3 * 2.9
    c.fillStyle = [gold, '#ffefb6', '#ab3515', light, '#f68c1a'][i % 5]
    c.fillRect(cos(a) * r, sin(a) * r, size, size)
  }
  c.restore()
}

function blackSun(c: Pen, t: number, radius: number) {
  if (radius < 1) return
  place(c, 0, 0, 0, radius / 56)
  glow(c, 0, 0, 122, ember, 1)
  const fire = gradient(
    c.createRadialGradient(0, 0, 42, 0, 0, 81),
    '#ffffff',
    '#fffecd',
    '#ffbe27',
    '#ff480b8c',
    '#ff4b1700'
  )
  dot(c, 0, 0, 81, fire)
  for (let i = 0; i < 54; i++) {
    const a = (turn * i) / 54 + t * 2.2
    const r = 63 + rnd(i) ** 3 * 32 + 6 * sin(t * 27 + i)
    place(c, 0, 0, a)
    poly(c, [51, 0, r, -9, 58, 3], i % 3 ? '#fff68f' : '#ffa120')
    c.restore()
  }
  const shade = gradient(
    c.createRadialGradient(-10, 5, 15, 0, 0, 56),
    '#180f20',
    '#381221',
    '#731f1a',
    '#e44216'
  )
  dot(c, 0, 0, 56, shade)
  dot(c, -5, 3, 49, '#1b101a')
  place(c, 0, 0, t * 6)
  shape(c, 'M-53 -9A54 54 0 0 1 53 -5Q13 -85 -53 -9M-45 29Q2 75 45 26Q9 83 -45 29', '#ffae26')
  shape(
    c,
    'M-52 2L-30 -4L-34 8L-13 11L-4 26L-16 12L-38 11L-35 -1ZM45 -27L20 -22L18 -5L-4 0L14 -8L18 -26Z',
    '#ff6416'
  )
  flare(c, 0, -55, 57, ember)
  c.restore()
  c.restore()
}

export function sandEclipse(c: Pen, t: number, origin: number) {
  const gather = ease(t / 0.31)
  const collapse = rise(t, 0.43, 0.63) ** 2
  const burst = (t - 0.615) / 0.385
  const spin = origin + t * 5.6 + gather * 1.1 + collapse * 1.6
  if (collapse < 1) {
    const size = (0.66 + 0.34 * gather) * (1 - 0.92 * collapse)
    place(c, 0, 0, 0, size)
    alpha(c, t * 17)
    glow(c, 0, 0, 221, '#da4311', 0.85)
    for (let i = 0; i < 4; i++) whirl(c, t, spin + (i * PI) / 2, i)
    blackSun(c, t, 58 * gather)
    place(c, 0, 0, -0.33)
    shape(c, 'M-187 -8C-216 62 209 49 183 -10C222 36 13 59 -112 37Q-203 22 -187 -8', '#9b3318')
    shape(c, 'M-190 -3C-188 43 153 48 185 -6C184 37 -6 54 -121 31Q-195 18 -190 -3', '#ffad1d')
    shape(c, 'M-174 12Q-28 59 159 13Q-2 68 -174 12', '#fff5bd')
    flare(c, 163 * cos(spin), 33 * sin(spin), 57 * Math.max(0, sin(spin)), ember)
    c.restore()
    c.restore()
  }
  ripple(c, burst * 1.34, 218, '#e55918')
  ripple(c, (burst - 0.09) * 1.38, 301, ember, -0.33, 0.31)
  if (burst < 0 || burst >= 1) return
  const travel = ease(burst)
  place(c, 0, 0, origin + 0.42 * travel)
  alpha(c, 1 - burst ** 2)
  for (let i = 0; i < 64; i++) {
    const d = (68 + 167 * rnd(i)) * travel
    const w = 0.8 + 6 * rnd(i + 31) ** 3
    const tail = d * burst
    place(c, 0, 0, i * 2.4)
    poly(c, [tail, 0, d, -w, d + w * 2, 0, d, w], i % 3 ? gold : '#bd3e19')
    poly(c, [tail, 0, d, -w, d, 0], light)
    c.restore()
  }
  c.restore()
  chips(c, burst, 236, 157, 38, false, 55)
  glow(c, 0, 0, 141 * (1 - burst), ember, 1 - burst)
  flare(c, 0, 0, 233 * (1 - burst) ** 3, '#ffac32', -0.33)
}

const blade = new Path2D(
  'M-6 9Q-21 -32 -12 -74L-23 -63Q-23 -108 19 -151L12 -132Q25 -155 57 -177Q31 -116 23 -53L18 -61Q27 -24 6 9Z'
)
const facet = new Path2D(
  'M-6 9Q-21 -32 -12 -74L-23 -63Q-23 -108 19 -151L4 -107L53 -172Q-2 -91 4 -53L13 -63L3 -30L9 -35L2 7Z'
)
const ridge = new Path2D(
  'M-7 -15Q-19 -44 -8 -85L-18 -76Q-15 -104 2 -122L-8 -93L4 -100L-5 -71L-9 -40L-2 -48Z'
)
const seam = new Path2D(
  'M-12 -19L0 -35L13 -35L19 -49L14 -33L1 -32ZM6 -81L17 -99L11 -83L16 -85L3 -60L12 -82Z'
)

function petals(c: Pen, t: number, rotation: number, layer: number) {
  const count = [12, 9, 6][layer]
  for (let i = 0; i < count; i++) {
    const delay = (0.15 * i) / count + layer * 0.074
    const bloom = ease((t - delay) / 0.28)
    const launch = rise(t, 0.56 + delay * 0.5, 0.93 + delay * 0.2)
    const scale = bloom * (1 - layer * 0.245) * (1 - launch * 0.62)
    if (scale < 0.01 || launch === 1) continue
    const a = rotation - (i * turn) / count + layer * 0.35 - launch * 0.78
    place(c, 0, 0, a)
    alpha(c, 1 - launch ** 2)
    place(c, 0, -(launch ** 2 * (204 + rnd(i) * 72) + 7), -0.48 * (1 - bloom) - launch * 1.6, scale)
    shape(c, blade, layer === 0 ? '#d4f6e8' : bone, ink, 2.3)
    shape(c, facet, layer === 0 ? '#4b9998' : mint)
    shape(c, ridge, deep)
    shape(c, seam, '#306767')
    shape(c, 'M21 -67Q21 -104 52 -168Q29 -105 21 -67', '#ffffff')
    if (i % 3 === layer) flare(c, 55, -174, 19 + 14 * sin(t * 23 + i), jade, -a)
    c.restore()
    c.restore()
  }
}

export function boneLotus(c: Pen, t: number, origin: number) {
  const bloom = ease(t * 3.4)
  const breakage = rise(t, 0.59, 0.97)
  const spin = origin + PI / 2 - 1.24 * bloom - 1.65 * t - 1.45 * breakage
  const size = bloom * (1 - breakage)
  glow(c, 0, 0, 221 * size, deep, 1)
  for (let i = 0; i < 3; i++) {
    place(c, 0, 0, spin * 1.6 - (i * turn) / 3, bloom * (1 + breakage * 0.25))
    alpha(c, 1 - breakage)
    shape(c, 'M-207 0C-217 -179 69 -307 196 -80C61 -242 -154 -185 -207 0', '#138b86')
    shape(c, 'M-208 -8C-173 -186 27 -267 161 -143Q-65 -300 -208 -8', '#77ffda')
    c.restore()
  }
  for (let i = 0; i < 3; i++) petals(c, t, spin * (1 + i * 0.24), i)
  if (size > 0) {
    place(c, 0, 0, spin * 2, size)
    dot(c, 0, 0, 35, deep)
    glow(c, 0, 0, 77, jade, 1)
    for (let i = 0; i < 6; i++) {
      c.rotate(turn / 6)
      poly(c, [0, -38, 11, -21, 0, 0, -11, -21], '#99ffdf', deep, 1.3)
      poly(c, [0, -38, 11, -21, 0, 0], '#1e948e')
    }
    flare(c, 0, 0, 58 + 15 * sin(t * 20), jade, -spin * 2)
    c.restore()
  }
  const hit = (t - 0.59) / 0.41
  ripple(c, hit * 1.4, 242, jade)
  chips(c, hit, 223, 104, 932, true, 69)
  if (hit > 0) flare(c, 0, 0, 226 * (1 - hit) ** 4, jade, -0.77)
}
