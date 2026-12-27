import { arc, clamp, debris, drum, ease, fist, glint, gold, gradient, haki, ivory, light, mochi, mogura, noise, path, red, tau, type Pen } from './art'

const ice = '#9fdcff'
const slash = new Path2D('M1 0L130 -3L178 0L90 2Z')
function impact(c: Pen, t: number, scale: number, color = red) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.scale(scale, scale)
  const grow = ease(t)
  const fade = (1 - t) ** 2
  light(c, 175, color, .7 * fade)
  debris(c, t, 202, 44, color === red ? gold : color)
  c.globalAlpha *= 1 - t
  arc(c, 155 * grow, 7 * fade, ivory)
  arc(c, 174 * grow, 1.5, color)
  for (let i = 0; i < 31; i++) {
    c.rotate(2.4)
    c.save()
    c.translate(125 * grow, 0)
    c.scale((.1 + noise(i)) * (1 - grow), 1.5 * fade)
    path(c, slash, i % 3 ? ivory : color)
    c.restore()
  }
  glint(c, 2 * fade, color)
  c.restore()
}

export function punch(c: Pen, t: number, power: number, charged: boolean) {
  const reach = charged ? .88 + power * .55 : .48
  const hit = (t - .28) / .72
  const spring = ease(t / .28) - .48 * ease(hit)
  c.save()
  c.scale(reach, reach)
  c.rotate(charged ? -.43 : .32)
  const size = .35 + .95 * spring
  if (charged) haki(c, 1.2 * Math.sin(Math.PI * t), t)
  c.save()
  c.translate(0, 132)
  c.scale(1.12, .69)
  mochi(c, 1.02 - t * .55, -t * 4)
  c.restore()
  const end = 113 - spring * 138
  c.save()
  c.translate(0, end)
  c.scale(size, (140 - end) / 120)
  path(c, 'M-40 0C-43 46 -7 70 -35 120Q-5 137 35 120C14 71 46 39 38 0Z',
    gradient(c, 0, 128, '#0d0816', '#742343', '#fa8d6d', ivory), '#ff3e60', 2)
  path(c, 'M-28 18L-18 86L-10 77L-21 111L-13 105L-20 120Q0 130 26 120L14 88L11 99L23 33L5 79L5 47L-9 86Z', ivory)
  c.restore()
  c.translate(0, end)
  fist(c, size)
  c.restore()
  impact(c, hit, reach * 1.2)
}

export function charge(c: Pen, p: number, seconds: number) {
  const rot = 3 * seconds + 5 * p
  light(c, 110 + 64 * p, '#f21a49', .45 + .27 * p)
  for (let i = 0; i < 24; i++) {
    c.save()
    c.rotate(i * 2.4 + rot * .35)
    const u = (noise(i) + seconds * .83) % 1
    c.translate(158 - 128 * u, 0)
    c.scale(.06 * u, .56)
    path(c, slash, i % 2 ? gold : ivory)
    c.restore()
  }
  c.save()
  c.rotate(-rot)
  for (let k = 0; k < 3; k++) {
    c.rotate(tau / 3)
    arc(c, 93 - 8 * p, 3 + 4 * p, ivory, .05, 1.67)
    arc(c, 102 - 8 * p, 1.5, red, .32, 2)
  }
  c.restore()
  mochi(c, 1.15, rot)
  drum(c, .13 + .82 * p, -rot)
  arc(c, 111, 3.6, gold, -Math.PI / 2, tau * p - Math.PI / 2)
  if (p >= 1) {
    haki(c, .71 + .1 * Math.sin(7 * seconds), seconds)
    glint(c, .92)
  }
}

export function thrust(c: Pen, t: number, angle: number, forecast = false) {
  const strike = .32
  const hit = (t - strike) / (1 - strike)
  const advance = clamp(t / strike) ** 2
  c.save()
  c.rotate(angle)
  c.globalAlpha *= clamp(6 * t) * clamp((1 - t) * 2.6)
  for (let k = -1; k <= 1; k++) {
    c.save()
    c.translate(-355 + advance * 41, k * 29)
    c.scale(2.8, .6)
    path(c, slash, forecast ? '#aadbff99' : '#ff6a6ea8')
    c.restore()
  }
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate(55 - i * 94 - 125 * (1 - advance), 0)
    c.scale(.27, 1)
    arc(c, 38 + 63 * clamp(hit), 3, forecast ? ice : gold, -2 + i + t * 10, 2 + i + t * 10)
    c.restore()
  }
  c.translate(-236 + 315 * advance + 40 * ease(hit) - 265 * clamp(hit) ** 3, 0)
  mogura(c, t * 18)
  glint(c, .68, forecast ? ice : red)
  c.restore()
  impact(c, hit, .85, forecast ? ice : red)
  if (!forecast) debris(c, hit, 180, 13, '#ff7483', true)
}

export function buzzCut(c: Pen, t: number) {
  const hit = (t - .53) / .47
  const fall = clamp(t / .53)
  const angle = Math.PI * (1.04 + fall * .73)
  c.save()
  c.rotate(angle)
  c.globalAlpha *= clamp(9 * t) * clamp(3.8 - t * 4)
  const r = 127 * (1 - fall ** 4)
  for (let i = 0; i < 4; i++) {
    arc(c, r + i * 11, 3 + i * 2, i % 2 ? '#ff4b68' : '#fff3c6', -2.8 + i * .5, .12)
  }
  c.translate(r, 0)
  mochi(c, 1.37, -9 * t)
  drum(c, .77 + .59 * fall, t * 17)
  c.restore()
  haki(c, .95 * Math.sin(Math.PI * clamp(hit)), t * 2)
  impact(c, hit, 1.32)
}

export function barrage(c: Pen, t: number, count: number, origin: number) {
  const setup = ease(t / .31)
  const hit = (t - .62) / .38
  const gather = ease((t - .31) / .43)
  const radius = (122 + 27 * setup) * (1 - .45 * gather)
  c.save()
  c.globalAlpha *= clamp((.9 - t) * 5)
  light(c, 235, '#f11842', .45 * setup)
  for (let j = 0; j < 3; j++) {
    const start = origin + j * tau / 3 + 5 * t
    arc(c, radius + 33 + 8 * j, 1.7, j === 1 ? ivory : red, start, start + setup * 1.49)
  }
  for (let i = 0; i < count; i++) {
    const size = ease((t - .028 * i) / .18)
    if (!size) continue
    const punch = clamp((t - .33 - i * .036) / .265) ** 2
    const retract = ease((t - .68 - i * .023) / .22)
    const length = (radius - 10) * (punch - retract)
    c.save()
    c.rotate(origin + tau * i / count + 2.1 * setup + .72 * gather)
    c.translate(radius, 0)
    c.rotate(-Math.PI / 2)
    c.scale(size, size)
    c.save()
    c.scale(1, .78)
    mochi(c, count > 3 ? .86 : 1.04, t * 5 + i)
    c.restore()
    if (length > 0) {
      c.fillStyle = gradient(c, -length, 0, '#130a16', '#642340', '#f99876', ivory)
      c.beginPath()
      c.moveTo(-23, 3)
      c.quadraticCurveTo(-11, -length * .46, -32, -length)
      c.lineTo(31, -length)
      c.quadraticCurveTo(14, -length * .43, 23, 3)
      c.fill()
    }
    c.translate(0, -length)
    fist(c, .14 + .39 * setup + .29 * punch - .43 * retract)
    c.restore()
  }
  c.restore()
  haki(c, 1.17 * Math.sin(Math.PI * clamp(hit)), t)
  impact(c, hit, 1.24)
}

export function sight(c: Pen, open: number, angle = -.11) {
  c.save()
  c.rotate(angle)
  c.scale(1, Math.max(.015, open))
  light(c, 114, '#ed1549', .74)
  path(c, 'M-151 4L-89 0Q0 -77 89 0L151 -5L89 6Q0 72 -89 6Z', '#270c2dbb', '#ff3966', 2.5)
  path(c, 'M-95 3Q-15 -70 92 0Q-8 -53 -95 3M-88 7Q10 57 83 3Q0 70 -88 7', ivory)
  arc(c, 32, 2, red)
  path(c, 'M0 -37L21 0L0 36L-21 0Z', '#ff1548', '#ffa17d', 2)
  path(c, 'M0 -25L7 0L0 24L-7 0Z', '#170714')
  glint(c, .65)
  c.restore()
}

export function foresight(c: Pen, t: number) {
  const build = ease(t / .28)
  const hit = clamp((t - .565) / .435)
  const split = ease(hit)
  c.save()
  c.globalAlpha *= build * (1 - split)
  c.scale(build, build)
  c.rotate(-t * .62)
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2)
    path(c, 'M-130 0L0 -174L0 -142L-106 0Z', '#835fb854', ice, 1.2)
    path(c, 'M-102 0L0 -140L0 0Z', '#39175855')
    path(c, 'M-146 0L-130 -29L-116 0L-130 29Z', '#4f225f', ivory, 1.2)
    arc(c, 179, 1.5, ice, .19, 1.24)
    arc(c, 185, 3, '#c29bff', .12, .53)
  }
  c.rotate(t * .62)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(-.72)
    c.translate(-192, (i - 1) * 43)
    c.scale(2.22, .48)
    path(c, slash, '#ff6583')
    c.restore()
  }
  sight(c, clamp((t - .13) * 6))
  c.restore()
  if (t > .36) thrust(c, (t - .36) / .64, -.72, true)
  debris(c, hit, 276, 46, ice, true)
  debris(c, hit, 221, 18, '#cbb0ff', true)
}
