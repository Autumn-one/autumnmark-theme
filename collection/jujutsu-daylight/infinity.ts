import { clamp, ease, noise, type Pen, tau } from './api'
import { arc, blue, core, cyan, debris, disc, flare, flash, glow, ink, line, red, star, violet, vortex } from './light'

function lens(c: Pen, r: number, time: number) {
  c.save()
  c.rotate(-.21)
  const body = c.createRadialGradient(0, 0, 0, 0, 0, r)
  body.addColorStop(0, ink)
  body.addColorStop(.45, '#031038')
  body.addColorStop(.8, '#080722')
  body.addColorStop(.94, '#210a55')
  body.addColorStop(1, '#27cfff')
  disc(c, 0, 0, r, body)
  for (let i = 0; i < 24; i++) {
    const a = i * .26 + time * .91
    arc(c, r * (.89 + noise(i) * .4), [cyan, '#ffffff', '#9876ff'][i % 3], 1.9 * noise(i) + .24, a, .56)
  }
  arc(c, r, '#fff', 2.8)
  c.scale(1, .19)
  for (let i = 0; i < 23; i++) {
    const radius = r * (1.2 + i * .103)
    arc(c, radius, i % 3 ? '#61ddffcc' : '#ffffff', 2.5, time * 6 + i * 5, 1.45)
  }
  c.restore()
}

export function voidDomain(c: Pen, t: number) {
  const open = ease(t * 4.7) * ease((1 - t) * 5.2)
  const radius = 192 * open
  if (radius < .1) return
  const rotation = t * 1.6 + 4 * t ** 6
  c.rotate(rotation)
  const well = c.createRadialGradient(0, 0, 0, 0, 0, radius * 1.22)
  well.addColorStop(0, '#040421')
  well.addColorStop(.46, '#080828')
  well.addColorStop(.7, '#062c67')
  well.addColorStop(.78, '#3654b5ca')
  well.addColorStop(.9, '#45c9ff42')
  well.addColorStop(1, '#92f8ff00')
  disc(c, 0, 0, radius * 1.22, well)
  // A star travels faster as it approaches the horizon. Stagger the six arms independently.
  for (let i = 0; i < 340; i++) {
    const depth = (noise(i + 24) + t * (.82 + noise(i + 3))) % 1
    const a = i * tau / 6 + noise(i + 67) * .88 + depth * depth * 1.32
    const r = radius * (1.18 - depth * .88)
    const length = radius * (.01 + depth * .28 * (i % 4 ? noise(i) : .05))
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + length * Math.cos(a - .71), y + length * Math.sin(a - .71))
    line(c, ['#aa97ffac', '#25e8ffba', '#a6eeff6e', '#ffffff'][i % 4], .4 + 1.85 * noise(i + 1))
    if (i % 13 === 0) star(c, x, y, 2 + 8 * flash(depth), '#fff', -rotation)
  }
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    c.save()
    c.scale(1, .36 + .08 * Math.cos(t * 8))
    arc(c, radius * 1.11, '#a0f6ff', 2.4, -1.15, 3.43)
    arc(c, radius * 1.14, '#275de1', 1.2, -.86, 2.65)
    c.restore()
    flare(c, radius * .91, 0, 7 + 5 * flash(t), cyan, -rotation)
  }
  c.rotate(-rotation)
  glow(c, 0, 0, radius * .82, blue)
  glow(c, 0, 0, radius * .58, cyan)
  lens(c, radius * (.28 + .055 * Math.cos(t * 7.5)), t)
  const align = flash(t * 1.6)
  flare(c, -radius * .29, radius * .065, 11 + align * 7, cyan, -.2)
  flare(c, 0, 0, 6 + 52 * (1 - open), '#ddeaff')
}

export function barrier(c: Pen, t: number) {
  const open = ease(t * 3.65)
  const radius = 162 * open
  c.rotate(-.25)
  c.scale(1, .72)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    const r = radius * (1.5 - .5 * open)
    c.beginPath()
    c.moveTo(r * .97, 0)
    c.lineTo(r * .45, r * .87)
    c.quadraticCurveTo(r * .13, r * .37, 0, 0)
    c.closePath()
    c.fillStyle = i % 2 ? '#40a7f037' : '#3864fb55'
    c.fill()
    line(c, '#157dd5', 1.7)
    arc(c, r + 10, blue, 2, .04, .95)
    arc(c, r + 18, cyan, 2.5, .27, .53)
    star(c, r, 0, 18, blue, .25)
    star(c, r, 0, 9)
  }
  c.scale(1, 1 / .72)
  for (let i = 0; i < 3; i++) {
    c.rotate(tau / 3)
    c.save()
    c.scale(1, .28)
    arc(c, 156 * open, violet, 3, t * 4, 3.7)
    c.restore()
  }
  flare(c, 0, 0, 42 * flash(t), blue)
  debris(c, t, blue, 27, 219, true)
}

export function charge(c: Pen, t: number) {
  const power = ease(t)
  const distance = 163 - 113 * power
  const a = -.31 + 2.85 * power + 1.35 * t
  glow(c, 0, 0, 178 * power, '#6332c4')
  for (const sign of [1, -1]) {
    const color = sign === 1 ? red : blue
    c.save()
    c.rotate(a)
    for (let i = 0; i < 26; i++) {
      const u = (noise(i + 7) + t * .78) % 1
      const r = distance + (1 - u) * 128
      const angle = -1.35 * (1 - u)
      arc(c, r, color, 1 + 1.8 * noise(i), angle + (sign < 0 ? Math.PI : 0), .24)
      disc(c, sign * r * Math.cos(angle), sign * r * Math.sin(angle), 2.3, '#fff')
    }
    core(c, distance * sign, 0, 18 + 29 * power, t, color, sign)
    c.restore()
  }
  flare(c, 0, 0, 7 + power * (13 + 7 * Math.sin(t * 17)), violet, -.15)
}

export function hollowPurple(c: Pen, t: number) {
  const join = ease(t * 5.3)
  const fire = clamp((t - .14) / .86)
  const power = flash(fire ** .62)
  c.rotate(-.24)
  if (join < 1) {
    core(c, -106 * (1 - join), 0, 54, t * 2, blue)
    core(c, 106 * (1 - join), 0, 54, t * 2, red, -1)
  }
  if (fire <= 0) return
  const reach = 460 * ease(fire * 3.5)
  const radius = 83 * power
  c.save()
  c.scale(1, .41)
  glow(c, 0, 0, reach * 1.04, violet)
  c.restore()
  for (let i = 0; i < 32; i++) {
    const speed = (fire * 2.6 + noise(i)) % 1
    const x = reach * (speed * 1.4 - .5)
    const y = (noise(i + 4) - .5) * 2.65 * radius
    star(c, x, y, (2 + 7 * noise(i + 3)) * power, [violet, '#6323d8', '#fff', '#ffaaff'][i % 4], 0, 28)
  }
  for (const [index, color] of ['#6522ecba','#9453ff','#ecaaff','#fff'].entries()) {
    star(c, 0, 0, radius * (1.54 - .34 * index), color, 0, 4 + index)
  }
  for (let i = 0; i < 5; i++) {
    const u = (fire * 1.8 + i * .2) % 1
    c.save()
    c.translate(reach * (u - .41), 0)
    c.scale(.25, 1)
    arc(c, 151 * flash(u) * power, i % 2 ? violet : '#fff', 4.8 - 3 * u)
    c.restore()
  }
  core(c, 0, 0, radius * .88, fire, violet)
  flare(c, 0, 0, 41 * power, '#f4cbff')
  debris(c, fire, violet, 78, 270)
}

export function polarity(c: Pen, t: number, pull: boolean) {
  const k = pull ? 1 - t ** 2 : ease(t)
  const color = pull ? blue : red
  const radius = 41 + k * 116
  glow(c, 0, 0, radius * 1.22, color)
  vortex(c, t * 1.53, radius, color, pull ? 1 : -1)
  for (let i = 0; i < 3; i++) {
    arc(c, radius * (.94 + .06 * i), i === 1 ? '#fff' : color, 3 - i)
  }
  debris(c, t, color, 59, 253, pull)
  core(c, 0, 0, 51 * flash(t) + 12, t, color)
}

export function infinity(c: Pen, t: number) {
  for (let i = 0; i < 90; i++) {
    const a = i * tau / 90 + t * tau
    const x = Math.sin(a) * 170
    const y = Math.sin(2 * a) * 70
    const r = i % 45
    const color = i < 45 ? blue : red
    disc(c, x, y, 1 + (r / 45) ** 3 * 11, color)
    if (r === 44) flare(c, x, y, 20, color)
  }
  flare(c, 0, 0, 31 * flash(t), violet, -.48)
}
