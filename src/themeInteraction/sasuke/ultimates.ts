import {
  black, blue, bolt, clamp, corona, fill, flash, halo, ice, iris, light, line, noise, red, ring, rise, smooth, sparks, tau, violet,
  type Pen
} from './ink'

export function blackFlame(c: Pen, x: number, y: number, w: number, h: number, phase: number) {
  const tip = x + Math.sin(phase) * w * 1.6
  const curl = Math.cos(phase) * w * 2
  const flame = new Path2D()
  flame.moveTo(x - w, y)
  flame.bezierCurveTo(x - w * 1.9, y - h * 0.36, x + curl, y - h * 0.35, x - w, y - h * 0.68)
  flame.quadraticCurveTo(x, y - h * 0.59, x + w * 0.2, y - h * 0.42)
  flame.bezierCurveTo(x + w, y - h * 0.67, tip - curl, y - h * 0.73, tip, y - h)
  flame.bezierCurveTo(tip - curl * 0.54, y - h * 0.68, x + w * 1.8, y - h * 0.46, x + w, y)
  flame.quadraticCurveTo(x, y + w, x - w, y)
  line(c, flame, '#ff276331', 9)
  line(c, flame, '#ea3e71', 2.5)
  fill(c, flame, black)
  const vein = new Path2D()
  vein.moveTo(x - w * 0.55, y)
  vein.quadraticCurveTo(x - w, y - h * 0.25, x + curl * 0.3, y - h * 0.32)
  line(c, vein, '#873771', 1.8)
}

export function amaterasu(c: Pen, r: number, t: number) {
  const burn = rise((t - 0.08) * 4)
  const retreat = smooth((t - 0.64) * 3)
  halo(c, 0, 0, r * 1.9, red, 0.68 * burn)
  iris(c, r * 0.55 * rise(t * 8) * (1 - smooth((t - 0.26) * 5)), rise(t * 3) * 2.5, 'mangekyo')
  for (let i = 0; i < 18; i++) {
    const u = (i % 9 - 4) / 4
    const phase = i * 32 + t * 13
    const scale = burn * (1 - Math.abs(u) * 0.55) * (0.85 + Math.sin(phase) * 0.17)
    const y = r * (0.38 - retreat * (0.5 + noise(i)) + (i < 9 ? -0.18 : 0))
    const h = scale * r * (0.8 + noise(i) * 0.94) * (1 - retreat * 0.6)
    const x = (u - 0.2) * r * burn
    if (h > 1) blackFlame(c, x, y, r * 0.15 * scale, h, phase)
  }
  sparks(c, 60, t, r * 1.65, '#ff3856')
}

const edge = new Path2D('M-7 -43 Q-41 -98 -13 -152 L-14 -120 Q-1 -180 50 -200 Q-6 -145 14 -111 L25 -126 Q23 -79 7 -46Z')
const rib = new Path2D('M-3 -50 C-24 -102 -7 -152 36 -188 Q-9 -149 6 -100Z')

export function kagutsuchi(c: Pen, r: number, t: number) {
  const ignite = rise(t * 4)
  const snap = smooth((t - 0.52) * 6)
  const collapse = smooth((t - 0.7) * 5)
  const outer = (0.66 + ignite * 0.45 - collapse * 0.96) * r
  c.rotate(-1.5 * ignite - t * 2 - 2.6 * collapse)
  halo(c, 0, 0, outer * 1.65, red, 0.89)
  line(c, ring(outer), '#ff7792', 1.5)
  for (let i = 0; i < 24; i++) {
    c.rotate(tau / 24)
    const height = (0.28 + 0.53 * noise(i) + 0.15 * Math.sin(t * 27 + i)) * outer
    blackFlame(c, 0, -outer * 0.95, outer * 0.14, height, i + t * 18)
  }
  fill(c, ring(outer * 0.98), '#120112b3')
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    c.save()
    c.scale(outer / 100, outer / 100 * (0.25 + 0.46 * ignite + 0.35 * snap))
    light(c, edge, '#ff233e', 2.3)
    fill(c, edge, black)
    fill(c, rib, '#843463')
    c.restore()
  }
  iris(c, outer * (0.82 - 0.34 * snap), -t * 5, 'mangekyo')
  sparks(c, 93, t * 1.6, r * 2.05, '#ff6078', t < 0.72)
  if (t >= 0.72) {
    c.rotate(1.5 * ignite + t * 2 + 2.6 * collapse)
    const burst = (t - 0.72) / 0.28
    light(c, ring(r * 2.5 * rise(burst), 0.26), red, 1.8)
    flash(c, r * Math.sin(burst * Math.PI), red)
  }
}

const limb = new Path2D('M-9 -4 L-22 -28 L-15 -36 Q-31 -77 -74 -98 L-64 -104 L-93 -125 L-59 -117 Q-11 -98 -7 -79 L-15 -102 Q24 -56 13 -35 L21 -26 L8 0Z')
const bevel = new Path2D('M0 -3 L-7 -31 L0 -43 Q-16 -81 -62 -107 Q-19 -93 6 -44 L2 -30 L10 -27Z')
const arrow = new Path2D('M117 0 L72 -19 L78 -8 L48 -13 L63 -4 L-75 -3 L-102 -14 L-94 -1 L-102 14 L-75 3 L63 4 L48 13 L78 8 L72 19Z')

export function indra(c: Pen, r: number, t: number, time: number, reach: number) {
  const draw = smooth((t - 0.1) / 0.43)
  const fire = clamp((t - 0.57) / 0.23)
  const power = rise(t * 5)
  const size = r * power / 100
  c.rotate(-0.23 - 1.1 * (1 - power))
  halo(c, 0, 0, r * 2, violet, power)
  c.save()
  c.rotate(t * 5)
  for (let i = 0; i < 3; i++) {
    c.rotate(tau / 3)
    light(c, ring(r * (0.88 + 0.36 * draw + fire), 1, 0, 1.75), violet, 1.9)
  }
  c.restore()
  sparks(c, 85, t * 2.6, r * 1.78, '#ecc8ff', t < 0.57)
  if (size < 0.001) return
  c.save()
  c.scale(size, size)
  c.translate(31, 0)
  const pull = draw * (1 - rise(fire * 5))
  const tail = -74 - pull * 63
  c.save()
  c.globalAlpha *= 1 - smooth(fire)
  for (const sign of [1, -1]) {
    c.save()
    c.scale(1, sign)
    c.rotate(-pull * 0.13)
    const string = new Path2D()
    string.moveTo(-82, -120)
    string.lineTo(tail, tail * Math.tan(pull * 0.13))
    light(c, string, '#ba6eff', 1.25)
    light(c, limb, violet, 4.3)
    fill(c, limb, '#6420b9')
    fill(c, bevel, '#d7b4ff')
    c.restore()
  }
  c.restore()
  halo(c, 0, 0, 76, violet)
  if (fire < 1) {
    c.save()
    c.translate(94 - 74 - draw * 63 + fire ** 2 * (reach / size + 100), 0)
    light(c, arrow, violet, 4)
    fill(c, arrow, '#f6e9ff')
    light(c, new Path2D('M-92 0 L110 0'), '#9059ff', 1.1)
    bolt(c, -95, 0, 200, 0, Math.floor(time / 70), '#ba65ff', 1.5, 0.09)
    flash(c, (0.25 + draw * 0.75) * 42, violet)
    c.restore()
  }
  c.restore()
  if (fire > 0) {
    const distance = reach * rise(fire * 1.4)
    bolt(c, -r, 0, distance + r, 0, Math.floor(time / 78), violet, 4.6, 0.05)
    flash(c, r * 1.3 * (1 - fire), '#c77bff')
    light(c, ring(r * rise(fire) * 0.38, 3.6), violet, 2)
  }
}

// The horned crest travels down the main discharge before its branches hit the ground.
const antler = new Path2D('M0 40 L-13 30 L-17 15 L-47 -8 L-32 -7 L-67 -46 L-31 -28 L-53 -73 L-20 -39 L-10 -60 L0 -33')
const fang = new Path2D('M-6 3 L-31 -10 Q-19 10 -6 10Z')
export function kirin(c: Pen, r: number, t: number, time: number, height: number) {
  const fall = smooth((t - 0.09) / 0.29)
  const impact = clamp((t - 0.36) / 0.64)
  const y = -height * (1 - fall)
  const x = -r * (1 - fall) * 0.52
  const frame = Math.floor(time / 79)
  c.save()
  c.globalAlpha *= 1 - smooth(impact * 1.6)
  halo(c, x, y, r * 1.9, blue)
  for (let i = -3; i <= 3; i++) {
    const dx = r * (i * 0.9 + noise(i + frame) - 0.5)
    bolt(c, x, y, dx, -height - y - r, frame + i * 5, blue, i === 0 ? 6 : 1.7)
  }
  c.save()
  c.translate(x, y)
  const scale = r / 100 * rise(t * 9) * (1.15 - 0.42 * fall)
  c.scale(scale, scale)
  fill(c, new Path2D('M0 40 L-38 -12 L0 -33 L38 -12Z'), '#1d71b6')
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    light(c, antler, '#12bfff', 3.3)
    fill(c, fang, '#ffffff')
    halo(c, -14, 2, 21, ice)
    bolt(c, -12, 27, -112, -69, frame + sign, ice, 1.6)
    c.restore()
  }
  c.restore()
  c.restore()
  if (impact > 0) {
    const shock = rise(impact)
    corona(c, r * (0.9 + shock * 1.6), 13, time, blue)
    flash(c, r * (1.7 - impact), ice)
    light(c, ring(r * 3.2 * shock, 0.22), blue, 2)
    sparks(c, 108, impact, r * 2.9, ice)
  }
}
