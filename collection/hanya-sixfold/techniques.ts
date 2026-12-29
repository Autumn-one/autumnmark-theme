import { arc, blue, clamp, fan, feather, gem, glow, gold, path, pearl, plum, rise, ruby, scatter, star, tau, type Pen } from './drawing'

export function slash(c: Pen, x: number, y: number, r: number, angle: number, aqua = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r / 100, r / 100)
  const light = aqua ? blue : ruby
  const blade = c.createLinearGradient(-100, 0, 100, 0)
  blade.addColorStop(0, light + '00')
  blade.addColorStop(.43, aqua ? '#083965' : plum)
  blade.addColorStop(.6, light)
  blade.addColorStop(1, light + '00')
  c.beginPath()
  c.moveTo(-106, 1)
  c.quadraticCurveTo(-4, -76, 113, -3)
  c.quadraticCurveTo(-14, -52, -106, 1)
  c.fillStyle = blade
  c.fill()
  c.strokeStyle = aqua ? '#208ab6' : '#c25b34'
  c.lineWidth = .75
  c.stroke()
  c.beginPath()
  c.moveTo(-92, -6)
  c.quadraticCurveTo(1, -66, 95, -11)
  c.strokeStyle = pearl
  c.lineWidth = 1.6
  c.stroke()
  glow(c, 18, -36, 20, light)
  star(c, 18, -36, 10)
  c.restore()
}

export function wake(c: Pen, radius: number, a: number, aqua: boolean, sweep = 3.7) {
  const color = aqua ? blue : ruby
  const dir = aqua ? -1 : 1
  const grad = c.createConicGradient(a + (aqua ? 0 : -sweep), 0, 0)
  const end = sweep / tau
  grad.addColorStop(0, color + (aqua ? 'ff' : '00'))
  grad.addColorStop(end * (aqua ? .32 : .68), color)
  grad.addColorStop(end, color + (aqua ? '00' : 'ff'))
  arc(c, radius, grad, 3.8, a - dir * sweep, dir * sweep)
  arc(c, radius - 4, aqua ? '#126aba' : '#d89036', .78, a - dir * sweep * .79, dir * sweep * .79)
  arc(c, radius, pearl, 1.25, a - dir * sweep * .28, dir * sweep * .28)
  const x = Math.cos(a) * radius
  const y = Math.sin(a) * radius
  glow(c, x, y, 13, color)
  star(c, x, y, 9)
}

const petal = new Path2D('M0 -11 C-4 -35 -50 -40 0 -83C50 -40 4 -35 0 -11Z')
const scroll = new Path2D('M0 -21 Q-29 -53 0 -71 Q27 -54 0 -21 M0 -12 L0 -35 M0 -71L0 -84')
const charm = new Path2D('M0 -100L4 -92L0 -84L-4 -92Z')
export function seal(c: Pen, r: number, a: number, count = 6) {
  c.save()
  c.rotate(a)
  c.scale(r / 100, r / 100)
  const red = c.createLinearGradient(0, -81, 0, -12)
  red.addColorStop(0, '#500e33ec')
  red.addColorStop(.38, '#d21a4d75')
  red.addColorStop(1, '#ff456212')
  for (let i = 0; i < 6; i++) {
    c.save()
    c.rotate(i * tau / 6)
    if (i < count) {
      path(c, petal, red, '#bc7232', 1.15)
      c.strokeStyle = '#ffdf8d'
      c.lineWidth = 1
      c.stroke(scroll)
      gem(c, 0, -58, 11)
    }
    path(c, charm, i < count ? ruby : '#ffe2ba', '#ba813b', .95)
    arc(c, 90, '#aa6339', .8, -1.49, .88)
    arc(c, 93, gold, 1.45, -1.42, .74)
    for (let j = 1; j < 8; j++) {
      c.rotate(tau / 48)
      star(c, 0, -91, j === 4 ? 4.4 : 2.2, j === 4 ? ruby : gold)
    }
    c.restore()
  }
  c.restore()
}

function silks(c: Pen, r: number, a: number, t: number) {
  c.save()
  c.rotate(a)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    const w = (6 + 4 * Math.sin(t * tau + i)) * r / 100
    const thread = new Path2D()
    thread.moveTo(r * .12, 0)
    thread.bezierCurveTo(r * .74, -r * .02, r * .3, -r * .91, r * .19, -r)
    thread.bezierCurveTo(r * .32 + w, -r * .9, r * .66 + w, w, r * .12, 0)
    const gradient = c.createLinearGradient(0, -r, 0, 0)
    gradient.addColorStop(0, '#e71d5200')
    gradient.addColorStop(.48, '#d60447c9')
    gradient.addColorStop(.84, '#ffac38bb')
    gradient.addColorStop(1, '#ffefea22')
    path(c, thread, gradient, '#e7525866', .7)
    const u = (t * 2.8 + i / 6) % 1
    glow(c, r * (.19 + .22 * Math.sin(u * Math.PI)), -r * (1 - u), 5.3, gold)
  }
  c.restore()
}

function rays(c: Pen, phase: number, power: number, aqua = false) {
  c.save()
  c.globalAlpha *= power
  c.rotate(phase)
  const tint = aqua ? '#0cbdf6' : '#eb2b60'
  const gleam = c.createLinearGradient(0, -34, 0, -149)
  gleam.addColorStop(0, pearl + '00')
  gleam.addColorStop(.46, tint + '96')
  gleam.addColorStop(.74, aqua ? '#82ffffbc' : '#ffd273ce')
  gleam.addColorStop(1, tint + '00')
  c.fillStyle = gleam
  for (let i = 0; i < 48; i++) {
    c.rotate(tau / 48)
    const len = 112 + 37 * Math.sin(i * 2.1 + phase * 4)
    const w = i % 4 ? 1.3 : 4
    c.beginPath()
    c.moveTo(-w, -44)
    c.lineTo(0, -len)
    c.lineTo(w, -48)
    c.fill()
    if (i % 4 === 0) star(c, 0, -len, 4, aqua ? blue : gold)
  }
  c.restore()
}

export function desires(c: Pen, t: number, angle: number) {
  const open = rise(t / .29)
  const draw = clamp((t - .44) / .26) ** 2
  const shock = rise((t - .68) / .32)
  const a = angle + t * 5 + draw * 2.4
  const r = 101 * open * (1 - .92 * draw)
  glow(c, 0, 0, 179 * open, '#d71b54')
  rays(c, a * .49, open * (.49 + .5 * draw) * (1 - shock))
  if (draw < 1) {
    silks(c, r * 1.48, a, t)
    seal(c, r, a * .64)
    wake(c, r * 1.14 + 5, a + 2 * t, false)
    wake(c, r * 1.24 + 5, a + Math.PI + 2 * t, false, 2.25)
    scatter(c, clamp(t / .71), 150, 55, false, true)
  }
  if (shock > 0) {
    c.save()
    c.scale(1, .32)
    wake(c, 11 + 146 * shock, a, false)
    c.restore()
    arc(c, 174 * shock, ruby, 8 * (1 - shock) + .2)
    arc(c, 148 * shock, gold, 1.7)
    for (let i = 0; i < 6; i++) {
      const b = i * tau / 6 + shock
      feather(c, 35 * shock * Math.sin(b), -35 * shock * Math.cos(b), b, 94 * shock)
    }
    scatter(c, clamp((t - .68) / .32), 158, 41)
  }
  glow(c, 0, 0, 22 + 65 * draw, gold)
  gem(c, 0, 0, 16 * open + 11 * draw)
  star(c, 0, 0, 65 * draw * (1 - shock))
}

export function globe(c: Pen, r: number, time: number) {
  c.save()
  c.scale(r / 100, r / 100)
  const glass = c.createRadialGradient(-12, -14, 5, 0, 0, 101)
  glass.addColorStop(0, '#efffff1a')
  glass.addColorStop(.66, '#3cefff3b')
  glass.addColorStop(.93, '#1074c5aa')
  glass.addColorStop(1, '#8cffffdd')
  c.fillStyle = glass
  c.beginPath()
  c.arc(0, 0, 100, 0, tau)
  c.fill()
  arc(c, 100, '#1167a1', 1.2)
  arc(c, 97, '#faffff', 2.3, 3.25, 1.8)
  arc(c, 93, '#65fcff', 2.6, -1.1, 1.65)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(time * -1.46 + i * Math.PI / 3)
    c.scale(1, .3 + .11 * Math.cos(time * 4 + i))
    arc(c, 100, '#075d996b', 1.5)
    wake(c, 101, -time * 5.3 + i, true)
    c.restore()
  }
  c.restore()
}

export function ward(c: Pen, t: number, angle: number) {
  const dawn = rise(t / .35)
  const spread = rise((t - .12) / .34) * (1 - rise((t - .76) / .24))
  const a = angle - t * 7
  const r = 83 * dawn + 3 * Math.sin(18 * t)
  glow(c, 0, 0, 133 * dawn, blue)
  rays(c, -t * 2.3, spread * .88, true)
  globe(c, r, t * 1.5)
  wake(c, r + 9, a, true, 4.3)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.translate(38 * spread, 25)
    c.rotate(.16 - spread * .31)
    fan(c, 0, 0, 1.34 + .4 * (1 - spread), 94 * dawn, .72 * spread, true)
    slash(c, 0, 35, 115 * spread, 1.78 + t * .86, true)
    c.restore()
  }
  c.save()
  c.translate(0, 64 * dawn)
  c.scale(1, .23)
  for (let i = 0; i < 3; i++) wake(c, 95 * dawn + 7 + i * 18, a + i * 1.9, true)
  c.restore()
  scatter(c, t, 146, 46, true)
  gem(c, 0, -8, 18 * dawn, true)
  glow(c, 0, -9, 14, '#ccffff')
  star(c, 0, -10, 12 * Math.sin(t * Math.PI) ** 5)
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 39
    const f = (3 * t + i * .29) % 1
    const y = 69 - 128 * f
    c.save()
    c.translate(x, y)
    c.scale(.4, 2.2)
    star(c, 0, 0, 10 * spread * Math.sin(f * Math.PI), pearl)
    c.restore()
  }
}

export function charge(c: Pen, seconds: number) {
  const k = clamp(seconds / 1.45)
  const r = 40 + k * 51
  const angle = seconds * 2.3
  glow(c, 0, 0, r, '#f94857')
  seal(c, r, angle, Math.min(6, 1 + Math.floor(k * 5)))
  for (let i = 0; i < 6; i++) {
    const v = (seconds * .91 + i / 6) % 1
    const b = angle + tau * i / 6 + v * 1.55
    feather(c, (1 - v) * 121 * Math.cos(b), (1 - v) * 121 * Math.sin(b), b - .2, 39 * (1 - v))
  }
  wake(c, r + 8, angle * 2.5, false)
  gem(c, 0, 0, 11 + k * 8)
  if (k === 1) star(c, 0, 0, 19 + Math.sin(seconds * 8) * 6)
}

export function release(c: Pen, t: number, power: number) {
  const spread = rise(t * 2.4)
  const force = rise((t - .18) / .64)
  const count = 6 + Math.round(power * 6)
  glow(c, 0, 0, 145 * (1 - force), ruby)
  rays(c, t * 1.65, Math.sin(t * Math.PI) * (.6 + .4 * power))
  for (let i = 0; i < count; i++) {
    c.save()
    c.rotate(i * tau / count + spread * 1.16)
    c.translate(0, -force * 117)
    slash(c, 0, 0, (34 + power * 9) * spread, -.9)
    feather(c, 0, 7, .35, 43 * spread)
    c.restore()
  }
  arc(c, 9 + 126 * force, '#a91e4aac', 1 + 5 * (1 - force))
  scatter(c, t, 124, 42)
  fan(c, 0, 34, .2 - spread * .35, 105 * (1 - .48 * force), spread)
  glow(c, 0, 0, 56 * (1 - force), gold)
  star(c, 0, 0, 34 * (1 - force))
}
