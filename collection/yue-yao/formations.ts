import { clamp, ease, noise, tau, type Pen } from './api'
import { circle, drift, flash, frost, glow, gold, ink, line, moon, needle, pearl, plum, rose } from './ink'

function night(c: Pen, radius: number, red = false) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, radius)
  g.addColorStop(0, red ? '#531846e3' : '#102144ed')
  g.addColorStop(.42, red ? '#7f2249a8' : '#1d3e72de')
  g.addColorStop(.74, red ? '#d6466b40' : '#6f98e577')
  g.addColorStop(1, '#bccfff00')
  c.fillStyle = g
  c.fillRect(-radius, -radius, radius * 2, radius * 2)
}

export function ribbon(c: Pen, r: number, t: number, color: string, spread = 1) {
  c.save()
  c.rotate(t)
  c.scale(r / 100, r / 100 * spread)
  const g = c.createLinearGradient(-98, 0, 85, 0)
  g.addColorStop(0, color + '00')
  g.addColorStop(.23, color + '48')
  g.addColorStop(.71, color + 'c9')
  g.addColorStop(.92, pearl)
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.beginPath()
  c.moveTo(-103, 16)
  c.bezierCurveTo(-71, -94, 79, -107, 100, -3)
  c.bezierCurveTo(45, -103, -56, -64, -103, 16)
  c.fill()
  c.beginPath()
  c.moveTo(-105, 0)
  c.bezierCurveTo(-33, -119, 81, -75, 95, -7)
  c.lineWidth = 1.2
  c.strokeStyle = pearl
  c.stroke()
  circle(c, 97, -9, 1.55, '#ffe9ae')
  flash(c, 92, -15, 8)
  c.restore()
}

function tracery(c: Pen, r: number, a: number, t: number, count: number) {
  c.save()
  c.rotate(a)
  const end = tau * ease(t * 3)
  circle(c, 0, 0, r, '#35548e', 1.9, 0, end)
  circle(c, 0, 0, r, '#c5faff', .85, 0, end)
  circle(c, 0, 0, r * .946, '#ffc787', .56, 0, end)
  for (let i = 0; i < count; i++) {
    if (i * tau / count > end) break
    c.rotate(tau / count)
    const long = i % 5 === 0
    line(c, r * .96, 0, r * (long ? 1.12 : 1.025), 0, long ? pearl : '#ffdfad', long ? .8 : .46)
    if (long) {
      circle(c, r * 1.04, 0, 1.84, ink)
      circle(c, r * 1.04, 0, 1.4, '#ffde93')
      flash(c, r * 1.04, 0, 2.9)
    }
  }
  c.restore()
}

function plumWindow(c: Pen, r: number, angle: number) {
  c.save()
  c.rotate(angle)
  c.scale(r / 100, r / 100)
  const g = c.createLinearGradient(0, 0, 0, -100)
  g.addColorStop(0, '#f7659755')
  g.addColorStop(.5, '#9c1956bf')
  g.addColorStop(.94, '#ffafcc9e')
  g.addColorStop(1, '#fff1ccdd')
  for (let i = 0; i < 5; i++) {
    c.rotate(tau / 5)
    c.beginPath()
    c.moveTo(0, -9)
    c.bezierCurveTo(-59, -53, -45, -108, 0, -95)
    c.bezierCurveTo(45, -108, 59, -53, 0, -9)
    c.fillStyle = g
    c.fill()
    c.strokeStyle = '#ffe7b5'
    c.lineWidth = .85
    c.stroke()
    c.beginPath()
    c.moveTo(-16, -34)
    c.quadraticCurveTo(-30, -71, .1, -87)
    c.quadraticCurveTo(30, -71, 16, -34)
    c.strokeStyle = '#fcf6feae'
    c.stroke()
    for (let k = -1; k <= 1; k++) {
      const y = k ? -57 : -70
      line(c, 0, -16, k * 13, y, '#ffce7d', .67)
      circle(c, k * 13, y, 1.4, pearl)
    }
  }
  c.restore()
}

// Project the silver trails onto a tilted ellipse. The back half passes behind the formation.
function orbit(c: Pen, t: number, radius: number, near: boolean, reverse: boolean) {
  c.save()
  c.rotate(reverse ? .31 : -.35)
  const dir = reverse ? -1 : 1
  const a = dir * t * 10.8
  for (let i = 0; i < 3; i++) {
    const angle = a + tau * i / 3
    const color = i === 0 ? '#ffca82' : reverse ? '#62caff' : '#ff87a6'
    c.save()
    c.beginPath()
    c.rect(-154, near ? 0 : -80, 308, 80)
    c.clip()
    c.scale(1, .35)
    const r = radius * (.98 + i * .035)
    const lo = dir === 1 ? angle - 1.9 : angle
    const hi = lo + 1.9
    const g = c.createLinearGradient(r * Math.cos(lo), r * Math.sin(lo), r * Math.cos(hi), r * Math.sin(hi))
    g.addColorStop(reverse ? 1 : 0, color + '00')
    g.addColorStop(.55, color + 'cc')
    g.addColorStop(reverse ? 0 : 1, pearl)
    c.beginPath()
    c.arc(0, 0, r, lo, hi)
    c.strokeStyle = g
    c.lineWidth = 5
    c.stroke()
    circle(c, 0, 0, r + 3, '#ffe6a986', .63)
    c.restore()
    if ((Math.sin(angle) > 0) !== near) continue
    const x = r * Math.cos(angle)
    const y = .35 * r * Math.sin(angle)
    glow(c, x, y, near ? 18 : 10, color)
    flash(c, x, y, 8)
    line(c, x - 18, y, x + 18, y, '#fff5d9cc', .62)
  }
  c.restore()
}

export function burst(c: Pen, t: number, warm: boolean) {
  if (t <= 0 || t >= 1) return
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < 57; i++) {
    const u = clamp(t * 1.36 - noise(i + 47) * .36)
    const far = 50 + 97 * noise(i * 13 + 5)
    const end = far * ease(u)
    const start = far * (1 - (1 - u) ** 1.35)
    const theta = tau * noise(i * 31 + 7)
    const dx = Math.cos(theta)
    const dy = Math.sin(theta)
    c.globalAlpha = alpha * Math.sin(u * Math.PI)
    line(c, dx * start, dy * start, dx * end, dy * end, i % 3 ? pearl : warm ? gold : frost, .56 + noise(i) * .74)
    if (i % 4 === 0) flash(c, dx * end, dy * end, 3.7, warm ? '#fff2cb' : '#91ddff')
  }
  c.restore()
}

export function fivefold(c: Pen, t: number, angle: number) {
  const rise = ease(t * 3.5)
  const bloom = ease((t - .17) * 3.8)
  const cast = clamp((t - .57) / .33) ** 1.75
  const turn = angle + rise * 2.9 + t * 1.56 + cast * 1.6
  night(c, 136 * rise, true)
  orbit(c, t, 118 * rise, false, false)
  tracery(c, 92 * rise, turn, t, 75)
  tracery(c, 51 * rise, -t * .74, t, 30)
  if (bloom) plumWindow(c, (81 + 37 * cast) * bloom, turn)
  for (let i = 0; i < 5; i++) {
    c.save()
    c.rotate(turn + i * tau / 5)
    const r = (67 + cast * 67) * rise
    for (let j = -2; j <= 2; j++) {
      c.save()
      c.rotate(j * .165)
      const tip = r + (2 - Math.abs(j)) * 14 * rise
      const length = rise * (j === 0 ? 54 : 39 - Math.abs(j) * 4)
      line(c, 0, -tip + length, 0, -tip - 3, '#ffe5ae', 1)
      needle(c, 0, -tip, length, -Math.PI / 2, j !== 0)
      if (!j) {
        glow(c, 0, -tip, 15 * bloom, gold)
        flash(c, 0, -tip, 9 * bloom)
      }
      c.restore()
    }
    c.restore()
  }
  for (let i = 0; i < 3; i++) ribbon(c, (96 + i * 7) * rise, angle + t * 7 + tau / 3 * i, i === 2 ? gold : rose, 1.22)
  const pulse = Math.sin(Math.PI * clamp((t - .53) / .23))
  glow(c, 0, 0, 33 * rise + 73 * pulse, '#ff9e5b')
  plum(c, 0, 0, 20 * rise, turn, true)
  flash(c, 0, 0, 8 + pulse * 64)
  orbit(c, t, 118 * rise, true, false)
  burst(c, (t - .52) * 2.4, true)
  drift(c, t, 75, 129)
}

export function candle(c: Pen, t: number, height: number) {
  const flicker = Math.sin(t * 28) * 2.5
  const wax = c.createLinearGradient(-7, 0, 7, 0)
  wax.addColorStop(0, '#643049')
  wax.addColorStop(.34, '#f37557')
  wax.addColorStop(.78, '#bc2b3b')
  wax.addColorStop(1, '#661233')
  c.fillStyle = wax
  c.fillRect(-6, 7, 12, 34)
  for (const y of [8, 12, 38, 41, 48]) {
    const w = y === 41 ? 14 : y === 48 ? 9 : 6
    line(c, -w, y, w, y, '#ffc973', 2)
  }
  line(c, 0, 0, 0, 8, '#512435', 1.4)
  if (height > .01) {
    glow(c, 0, -9, 50 * height, '#ff9542')
    c.save()
    c.scale(height, height)
    c.beginPath()
    c.moveTo(0, 4)
    c.bezierCurveTo(-14, 1, -5, -14, flicker, -30)
    c.bezierCurveTo(1, -15, 17, -6, 0, 4)
    c.fillStyle = '#ffb030'
    c.fill()
    glow(c, 0, -6, 13, '#ffed97')
    flash(c, 0, -6, 10)
    c.restore()
  }
}

export function eclipse(c: Pen, t: number, angle: number) {
  const rise = ease(t * 4.6)
  const fall = ease((t - .5) * 2.74)
  const out = clamp((t - .4) / .14)
  const r = 95 * rise * (1 - fall * .88)
  night(c, 145 * rise * (1 - fall * .43))
  orbit(c, t, 1.27 * r, false, true)
  moon(c, 0, 12 - rise * 36 - fall * 26, 49 * rise, 1 - .94 * ease((t - .22) * 1.94))
  for (let i = 0; i < 3; i++) ribbon(c, r * (1.16 - .08 * i), angle - t * 8 - i * tau / 3, i ? frost : '#8874e8')
  for (let i = 0; i < 18; i++) {
    const a = angle + i * tau / 18 - 4.6 * t
    const y = 15 + 37 * Math.sin(a) * (1 - fall)
    const x = r * Math.cos(a)
    const flare = clamp(1 - out * 1.5 + noise(i) * .65)
    line(c, x, y + 4, x, y + 13, gold, 1.14)
    glow(c, x, y, 15 * flare, '#ffaf52')
    flash(c, x, y, flare * 7, '#fffaca')
    if (fall) flash(c, x, y - 74 * noise(i) * fall, 3.7, frost)
  }
  c.save()
  c.translate(0, 9)
  c.scale(rise, rise)
  candle(c, t, 1 - out)
  c.restore()
  const tip = 124 * (1 - ease((t - .23) * 5)) - 122 * fall
  if (t > .23) {
    line(c, tip + 4, 3, 116, 3, '#9fdaff', 1)
    needle(c, tip, 3, 55, Math.PI, true)
    flash(c, tip, 3, 14)
  }
  if (out) {
    for (let i = 0; i < 6; i++) {
      const u = out * (1 - i / 8)
      const s = Math.sin(6 * t + i / 4)
      c.beginPath()
      c.moveTo(0, 11)
      c.bezierCurveTo(-52 * u, -30, 76 * s, -56, 28 * s, -97 * u)
      c.strokeStyle = i ? '#8fc7ffa6' : pearl
      c.lineWidth = i ? 1.3 : 2
      c.stroke()
    }
  }
  c.save()
  c.translate(0, 62)
  c.scale(1, .16)
  for (let i = 0; i < 4; i++) {
    const u = (t * 2 - i * .25 + 1) % 1
    circle(c, 0, 0, 104 * u, i % 2 ? '#bbefff' : '#5379ae', 2.8)
  }
  c.restore()
  orbit(c, t, 1.27 * r, true, true)
  burst(c, (.52 - t) * 2.4, false)
  drift(c, t, 67, 128, true)
}
