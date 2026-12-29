import { clamp, ease, noise, tau, type Pen } from './api'
import { blue, brush, burst, crystal, cut, cyan, flake, flare, glow, gold, ivory, line, night, poly, ramp, red, ribbon, ring } from './brush'
import { book, orbitPages, sword } from './relics'

export function constellation(c: Pen, t: number, amount: number, radius: number) {
  c.save()
  c.rotate(t * .55)
  for (let i = 0; i < 7; i++) {
    const k = clamp(amount * 7 - i)
    ring(c, radius, '#2565a1a0', .9, .042, tau / 7 - .084)
    if (k > 0) ring(c, radius, gold, 1.6, .042, k * (tau / 7 - .084))
    crystal(c, radius, 0, 6 + k * 4, Math.PI / 2, k > .5)
    flare(c, radius, 0, k * (5 + Math.sin(i + t * 6) * 1.8), gold)
    c.rotate(tau / 7)
  }
  c.restore()
}

export function seven(c: Pen, t: number, origin: number) {
  const grow = ease(t * 4)
  const gather = clamp((t - .56) / .19) ** 2
  const strike = clamp((t - .73) / .27)
  const spin = origin + tau * (ease(t * 1.28) * .77 + t * .18 + gather * .21)
  const r = 90 * grow * (1 - gather * .9)
  glow(c, 0, 0, 121 * grow, '#074390', .92 - strike * .78)
  glow(c, 0, 0, 66 * grow, '#1ec6ff', .9)
  c.save()
  c.globalAlpha *= 1 - gather
  ring(c, r, blue, 2.9)
  ring(c, r + 2, '#cdfeff', 1.2)
  ring(c, r * .84, '#fff3ac', .72)
  for (let i = 0; i < 3; i++) {
    ribbon(c, r + (i % 2) * 10, spin + i * tau / 3, 2.81 * grow, 8)
    ribbon(c, r * .53, i * tau / 3 - 9 * t, -1.96, 4.3)
  }
  c.rotate(spin)
  for (let i = 0; i < 7; i++) {
    const petal = i * tau / 7 + Math.PI / 7
    const lift = 12 + 18 * Math.sin(petal * 2 + t * 17) ** 2
    c.save()
    c.rotate(Math.PI / 7)
    c.globalAlpha *= .88 * grow
    for (let k = -2; k <= 2; k++) {
      const length = (lift + 5) * (1 - .28 * Math.abs(k))
      crystal(c, r + .47 * length, k * 5.2, length, 1.57 + k * .22)
    }
    c.restore()
    const next = 3 * tau / 7
    line(c, r, 0, Math.cos(next) * r, Math.sin(next) * r, '#a6ffffcc', .78)
    const u = ease((t - .024 * i) * 5)
    const reach = r * (1.42 - .53 * u)
    glow(c, reach, 0, 18 * u, cyan)
    sword(c, reach, 0, 67 * u, 1.57 - u * 2.87 + gather * .62)
    flare(c, reach + 10, -3, 4.3 * u, gold)
    c.rotate(tau / 7)
  }
  c.restore()
  constellation(c, t * 2, grow, 30 * grow)
  flake(c, 0, 0, 26 * grow, -spin)
  burst(c, t, 85, 133, false, 1.8)
  if (strike > 0) {
    glow(c, 0, 0, 117 * (1 - strike), '#9effff')
    burst(c, strike, 106, 143)
    cut(c, strike, -.36, 145)
    sword(c, 0, 47 - 65 * ease(strike * 2), 155 * ease(strike * 4), .21)
  }
}

export function dreamGate(c: Pen, t: number, origin: number) {
  const enter = ease(t * 4.2)
  const dissolve = ease((t - .74) * 3.8)
  const orbit = t * 1.21 - origin / tau
  const theta = origin - tau * (1.27 * t + .47 * ease(t * 2.2))
  const r = 93 * enter + dissolve * 32
  c.save()
  c.scale(enter, enter)
  glow(c, 0, -5, 131, '#541640', .8)
  glow(c, 0, -16, 89, '#ed4621')
  c.translate(0, -17)
  const moon = 46 + 6 * Math.sin(t * Math.PI) + 30 * dissolve
  c.fillStyle = ramp(c, 0, -moon, 0, moon, '#381136', '#ae1f24', '#ff8738', '#ffde72')
  c.beginPath()
  c.arc(0, 0, moon, 0, tau)
  c.fill()
  ring(c, moon, '#fff8ba', 1.43)
  ring(c, moon + 3, red, 1.03)
  for (let i = 0; i < 15; i++) {
    const k = (noise(i + 7) + t * .3) % 1
    const x = Math.sin(i * 6.8 + t * 2) * Math.sqrt(k * (1 - k)) * moon
    const y = (k * 2 - 1) * moon
    line(c, x - 14, y, x + 19, y, '#ffc04b70', .56)
  }
  c.restore()
  c.save()
  c.globalAlpha *= enter
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(theta * .63 - i * tau / 3)
    c.scale(1, .79)
    ribbon(c, 118, 0, -1.84, 14, true)
    for (let k = 1; k <= 9; k++) {
      c.rotate(.126)
      const offset = 120 + 8 * noise(k + i) + 3 * Math.sin(k + t * 19)
      poly(c, k % 3 ? '#a72216cf' : '#3e2048c9', offset - 2, 0, offset, -7, offset + 3, 11, offset + 1, 18)
    }
    c.restore()
    ribbon(c, r + i * 5, theta + i * tau / 3, -2.45, 10 + i, true)
    ribbon(c, r * .7, theta - i * tau / 3, -1.8, 4, true)
  }
  c.save()
  c.rotate(theta * .61)
  c.font = 'bold 11px ' + brush
  c.textAlign = 'center'
  for (const ch of '君有云仙人书一梦入江湖') {
    c.fillStyle = night
    c.fillText(ch, .6, -r + 14)
    c.fillStyle = ivory
    c.fillText(ch, 0, -r + 13.3)
    c.rotate(tau / 11)
  }
  c.restore()
  orbitPages(c, orbit, 12, r * 1.1, false)
  const size = (1 - dissolve * .63) * enter
  book(c, 0, 39 + Math.sin(t * 9) * 3, size, ease(t * 3), t * 1.5)
  orbitPages(c, orbit, 12, r * 1.1, true)
  c.save()
  c.globalAlpha *= 1 - dissolve
  c.textAlign = 'center'
  c.fillStyle = '#fff1bc'
  c.strokeStyle = '#892013'
  c.lineWidth = 1.43
  c.font = 'bold 21px ' + brush
  for (let i = 0; i < 3; i++) {
    const visible = ease((t - .12 - i * .068) * 8)
    if (!visible) continue
    const x = (i - 1) * 23
    const y = -27 + (1 - visible) * 9 + Math.abs(i - 1) * 3
    c.save()
    c.globalAlpha *= visible
    c.strokeText('仙人书'[i], x, y)
    c.fillText('仙人书'[i], x, y)
    c.restore()
  }
  c.restore()
  burst(c, (t + .16) % 1, 88, 138, true, -2.5)
  burst(c, dissolve, 49, 147, true)
  c.restore()
}

// Each face has its own snow line. Splitting at the same ridge keeps the pieces aligned until impact.
export function mountains(c: Pen, split: number) {
  const d = split * 37
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * d * .82, -d * .38)
    c.rotate(split * side * .13)
    c.scale(side, 1)
    poly(c, '#82c7e987', 0, 59, 18, -4, 74, -36, 117, 53)
    poly(c, '#e1fcff', 31, -7, 74, -36, 90, -2, 72, -20, 66, -12, 66, -19)
    poly(c, ramp(c, 0, -50, 48, 61, '#20558d', '#3995cd', '#55cbec90', '#1b61ac00'),
      0, -78, 26, -36, 36, -40, 57, 3, 68, -9, 105, 57, 0, 64)
    const color = side === -1 ? '#c7f7ff' : '#59b5ec'
    poly(c, color, 0, -78, 26, -36, 22, -30, 35, -38, 44, -15, 36, -26, 10, 12)
    poly(c, '#efffff', 0, -78, 17, -50, 9, -54, 14, -32, 4, -47, 0, -25)
    poly(c, '#d1f2ff', 36, -39, 56, 4, 69, -9, 87, 28, 71, 3, 53, 22)
    for (let j = 0; j < 17; j++) {
      const y = -61 + noise(j) * 85
      const x = (.26 + noise(j + 6) * .24) * (y + 68)
      poly(c, j % 2 ? '#f6feffe0' : '#17488daa', x, y, x + 27, y + 35, x + 8, y + 18)
    }
    line(c, 0, -77, 0, 48, '#dffaff', 2.15)
    c.restore()
  }
}

export function cleave(c: Pen, t: number, power: number) {
  const arrive = ease(t * 4)
  const hit = clamp((t - .32) / .68)
  const split = ease(hit * 1.36) * (.46 + .54 * power)
  glow(c, 0, 0, 124 * arrive, '#296ccd', .74)
  c.save()
  c.translate(0, 50 * (1 - arrive))
  c.globalAlpha *= arrive
  mountains(c, split)
  c.restore()
  ribbon(c, 70 + 28 * hit, -.2 + t * 5, Math.PI * arrive, 6.4)
  sword(c, 0, -91 + ease(hit * 2.9) * 124, arrive * 102, Math.PI)
  if (hit > 0) {
    burst(c, hit, 42 + Math.round(power * 58), 138)
    cut(c, hit, Math.PI / 2, 134)
    cut(c, hit * 1.35, -.18, 140, power > .76)
    glow(c, 0, 0, 84 * (1 - hit), '#eeffff')
    if (power > .76) {
      for (let i = 0; i < 6; i++) {
        const a = i * tau / 6 + hit
        sword(c, Math.cos(a) * 88 * split, Math.sin(a) * 88 * split, 45 * split, a + Math.PI / 2)
      }
    }
  }
}
