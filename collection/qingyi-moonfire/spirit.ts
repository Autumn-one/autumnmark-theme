import { gilt, polish, wrappedGrip } from '../../src/themeInteraction/steel'
import type { Pen } from './api'
import { clamp, crescent, disc, flash, glow, lotus, out, place, ring, ripples, seed, smooth, sparks, star, tau, tint } from './jade'
import { clock, flame } from './moonfire'

const edge = new Path2D('M0 0L-9 -31 -12 -137 -15 -149 -9 -163 9 -163 15 -149 12 -137 9 -31Z')
const fuller = new Path2D('M0 -4 L-1 -101 -7 -139 0 -157 7 -139 1 -101Z')
const guard = new Path2D('M0 -144Q-12 -162 -22 -152Q-35 -151 -39 -170Q-20 -151 -7 -169L0 -181L7 -169Q20 -151 39 -170Q35 -151 22 -152Q12 -162 0 -144Z')
const hilt = new Path2D('M0 -222L-7 -209 -4 -202 -5 -162 5 -162 4 -202 7 -209Z')

export function sword(c: Pen, scale: number, rotation: number, energy = 1) {
  place(c, 0, 0, rotation, scale)
  c.globalAlpha *= energy
  c.lineJoin = 'round'
  c.lineWidth = 1.6
  polish(c, edge, {
    root: [0, -160], tip: [0, 0], halfWidth: 12, shadow: '#00346a', tint: '#199aca', light: '#dbfffa'
  })
  c.fillStyle = tint(c.createLinearGradient(0, -156, 0, -4), '#033d73', '#5effff', '#0fa5cc', '#ebffff')
  c.fill(fuller)
  c.strokeStyle = '#f4ffff'
  c.lineWidth = 1
  c.stroke(fuller)
  c.fillStyle = '#094a72'
  c.strokeStyle = '#b97522'
  c.fill(hilt)
  c.stroke(hilt)
  wrappedGrip(c, [0, -204], [0, -164], 8.4, '#063c60', '#bae9ee')
  c.fillStyle = gilt(c, -36, -168, 35, -152)
  c.fill(guard)
  c.stroke(guard)
  disc(c, 0, -162, 8, '#028fad')
  star(c, 0, -162, 11)
  star(c, 0, -210, 7)
  c.restore()
}

export function slash(c: Pen, t: number, angle: number) {
  const speed = out(t * 2.7)
  place(c, 0, 0, angle)
  const shard = tint(c.createLinearGradient(-187, 0, 187, 0), '#00eaff00', '#067be2', '#26fafa', '#064f95', '#66f9ff00')
  c.beginPath()
  c.moveTo(-224, -13)
  c.bezierCurveTo(-117, 26, 78, 16, 219, -17)
  c.quadraticCurveTo(-26, 45 + 40 * (1 - speed), -224, -13)
  c.fillStyle = shard
  c.fill()
  for (let i = 1; i <= 5; i++) {
    ring(c, speed * 217, i === 2 ? '#fff' : shard, i % 2 ? 2 : 4, .08 * i, i * -.04, .16, Math.PI - .31)
  }
  sparks(c, t, 34, 185)
  flash(c, 61)
  c.restore()
}

export function sever(c: Pen, t: number) {
  const cut = out(3.3 * t)
  const angle = -.74
  place(c, -28 + 139 * cut, 64 - 161 * cut)
  sword(c, 1.22, -2.81 + .43 * cut)
  c.restore()
  slash(c, t, angle)
}

export function charge(c: Pen, t: number, angle: number, power: number) {
  const r = 48 + 56 * power + Math.sin(angle) * 4
  glow(c, 0, 0, r * 1.82, '#0c94d1bc')
  ring(c, 144, '#3479a888', 2)
  ring(c, 144, '#d9a042', 5, 1, 0, -Math.PI / 2, tau * power - Math.PI / 2)
  for (let i = 0; i < 9; i++) {
    const spin = i * tau / 9 + angle * .49
    place(c, Math.cos(spin) * r, Math.sin(spin) * r, spin + Math.PI / 2)
    sword(c, .38 + power * .08, 0, .24 + .76 * clamp(power * 9 - i))
    c.restore()
  }
  crescent(c, r * .8, -angle)
  sparks(c, 1 - t, 57, 210)
  lotus(c, 36 + 37 * power, power)
  flash(c, 17 + 22 * power)
}

export function downpour(c: Pen, t: number, _angle: number, power: number) {
  const impact = out((t - .28) * 2.55)
  place(c, 0, 5, 0, 1, .34)
  clock(c, -tau * t * .42, 70 + 95 * impact)
  c.restore()
  glow(c, 0, 0, 187, '#0676c177')
  const count = 2 + Math.round(power * 3)
  for (let n = count; n >= -count; n--) {
    const fraction = n / count
    const drop = smooth((t - .16 + .16 * Math.abs(fraction)) * 5.2)
    const length = (1.04 - .48 * Math.abs(fraction)) * (.82 + .18 * power)
    place(c, 112 * fraction + 38 * fraction * (1 - drop), -162 * (1 - drop) - 26 * fraction ** 2)
    place(c, 0, 0, fraction * .44, length)
    c.fillStyle = tint(c.createLinearGradient(0, 0, 0, -216), '#1e98f6d3', '#1ffafa75', '#74fbff00')
    c.fillRect(-16, -216, 32, 216)
    c.restore()
    sword(c, length, fraction * .44, .45 + .55 * drop)
    if (drop >= .9) flash(c, n ? 18 : 40)
    c.restore()
  }
  if (impact > 0) {
    ripples(c, t, 214)
    sparks(c, impact * .75, 71, 227, '#309af6')
    flash(c, 91 * (1 - impact) + 33)
  }
}

export function formation(c: Pen, t: number) {
  const r = 145 - 100 * smooth((t - .36) * 3.5)
  const angle = tau * (.25 * t + .15 * out(3 * t))
  ring(c, r, '#159fba', 2)
  for (let i = 0; i < 12; i++) {
    const a = angle + i * tau / 12
    place(c, Math.cos(a) * r, Math.sin(a) * r, a + Math.PI / 2)
    sword(c, .36 + .34 * smooth((t - .36) * 3.5), .4 * (1 - t))
    c.restore()
  }
  slash(c, t, -.25)
  lotus(c, 91 - 50 * t)
}

export function reflection(c: Pen, t: number) {
  const split = 1 - smooth((t - .47) * 2.6)
  const x = (16 + split * 62) * out(4 * t)
  const a = t * tau * .24
  place(c, 0, 0, -.23)
  glow(c, 0, 0, 206, '#634db498')
  for (const sign of [-1, 1]) {
    place(c, x * sign, -sign * x * .57, 0, -sign, -sign)
    glow(c, 0, 0, 113, sign > 0 ? '#23e3f4ba' : '#a688ffce')
    crescent(c, 83, a - 1.4, sign < 0)
    ring(c, 98, sign > 0 ? '#1298db' : '#8657ca', 1.8, .44, a)
    lotus(c, 67, out(t * 3), sign < 0)
    c.restore()
  }
  ripples(c, t, 216, '#9173d1')
  sparks(c, t, 43, 195, '#9a70da', -.34)
  flash(c, 50 + (1 - split) * 47, '#b587ff')
  c.restore()
}

export function phoenix(c: Pen, t: number) {
  glow(c, 0, 0, 213, '#eb626cae')
  const stretch = out(t * 3)
  for (const sign of [-1, 1]) {
    place(c, 0, 0, 0, sign * stretch, 1)
    for (let i = 0; i < 16; i++) {
      const u = i / 16
      const h = -185 + 244 * u + 45 * Math.sin(6 * t - u)
      const w = 216 - 146 * u * u
      c.beginPath()
      c.moveTo(0, 14)
      c.bezierCurveTo(55, -105, 101, h + 131, w, h)
      c.bezierCurveTo(w - 62, h + 103, 106 - u * 90, -7 + u * 65, 0, 29)
      c.fillStyle = tint(c.createLinearGradient(0, 0, w, h), '#ab2c65', '#ff836a', '#ffe988', '#f3542f')
      c.fill()
      c.lineWidth = 1.6
      c.strokeStyle = '#fff3bd'
      c.stroke()
      star(c, w, h, 5 + 6 * seed(i))
    }
    c.restore()
  }
  for (let i = -2; i <= 2; i++) {
    place(c, 0, 12, Math.PI + i * .26, .75)
    flame(c, t * 2 + i, 201 - Math.abs(i) * 31)
    c.restore()
  }
  sparks(c, t, 60, 200, '#ff5a38')
  lotus(c, 112, stretch, true)
  flash(c, 42, '#ffce4e')
}
