import {
  arc, beam, blue, clamp, flare, glow, gold, ice, ink, ivory, noise, ramp, rise, seal,
  shard, silk, sparks, star, sword, tau, wakes, type Pen
} from './drawing'

export function slash(c: Pen, t: number, angle: number, size = 100, warm = false) {
  if (t < 0 || t >= 1) return
  const k = rise(t * 1.85)
  const tip = -114 + k * 228
  c.save()
  c.rotate(angle)
  c.scale(size / 100, size / 100)
  c.globalAlpha *= 1 - t ** 1.75
  c.beginPath()
  c.rect(-125, -95, tip + 125, 190)
  c.clip()
  c.beginPath()
  c.moveTo(-114, 32)
  c.quadraticCurveTo(20, -55 + t * 32, 114, 36)
  c.quadraticCurveTo(32, -23 + t * 6, -114, 32)
  c.fillStyle = ramp(c.createLinearGradient(0, -14, 0, 31),
    warm ? '#bc5315' : '#0b5099', warm ? gold : ice, '#ffffff', warm ? gold : blue)
  c.fill()
  c.strokeStyle = warm ? '#e99830' : '#218dae'
  c.lineWidth = .7
  c.stroke()
  for (let i = 0; i < 4; i++) {
    c.beginPath()
    c.moveTo(-109 + 14 * i, 26)
    c.quadraticCurveTo(15, -65 - i * 4 + 28 * t, 112 - i * 6, 35)
    c.lineWidth = i === 0 ? 2 : .8
    c.strokeStyle = [ivory, gold, ice, '#1599d978'][i]
    c.stroke()
  }
  c.restore()
  c.save()
  c.rotate(angle)
  c.scale(size / 100, size / 100)
  c.globalAlpha *= 1 - t
  const y = tip * tip * .003 - 6
  glow(c, tip, y, 25, warm ? gold : ice)
  star(c, tip, y, 13)
  c.restore()
  sparks(c, t, size * .88, 18)
}

export function wave(c: Pen, t: number, r: number, tilt: number, warm = false) {
  if (t < 0 || t >= 1) return
  c.save()
  c.rotate(tilt)
  c.scale(1, .36)
  c.globalAlpha *= Math.sin(Math.PI * t) ** .6
  const width = r * rise(t)
  arc(c, width, warm ? gold : blue, 2.2)
  arc(c, width * .98, ivory, 1.3)
  for (let i = 0; i < 7; i++) {
    arc(c, width * (.83 + i * .041), i % 2 ? gold : ice, .8 + i * .32, i * 2.4 + t, .85)
  }
  c.restore()
}

export function moon(c: Pen, radius: number) {
  c.save()
  c.scale(radius / 65, radius / 65)
  c.beginPath()
  c.arc(0, 0, 65, 0, tau)
  c.clip()
  c.fillStyle = ramp(c.createRadialGradient(-19, -25, 3, 6, 2, 72),
    '#fffef5', '#fff6ce', '#d0f4ff', '#77bfec', '#255c9c')
  c.fillRect(-66, -66, 132, 132)
  for (let i = 0; i < 45; i++) {
    const x = noise(i) * 120 - 60
    const y = noise(i + 50) * 120 - 60
    c.beginPath()
    c.arc(x, y, 2 + noise(i + 20) * 14, 0, tau)
    c.fillStyle = i % 2 ? '#ffffff30' : '#518aba13'
    c.fill()
  }
  arc(c, 64, ivory, 2)
  arc(c, 61, '#eabc65', .7)
  c.restore()
}

export function convergence(c: Pen, t: number, start = 0) {
  const gather = rise(t / .32)
  const fuse = clamp((t - .35) / .28) ** 2.35
  const impact = clamp((t - .59) / .41)
  glow(c, 0, 0, 182 * gather, ink, .97 * (1 - impact))
  glow(c, 0, 0, 90 * gather, blue, .82)
  c.save()
  c.globalAlpha *= gather * (1 - impact)
  wakes(c, start + t * 7.4, 120 * gather + 20 * impact, 9, 1)
  seal(c, 101 * gather + 31 * impact, start + t * 2.5)
  seal(c, 56 * gather, -t * 2, 8)
  for (let i = 0; i < 36; i++) {
    const a = i * tau / 36 + start + t * 3
    arc(c, 115 + 3 * Math.sin(t * 15 + i), i % 3 ? ice : gold, i % 3 ? .85 : 2.1, a, .086)
  }
  for (let i = 0; i < 18; i++) {
    const p = rise((t - i * .008) / .25)
    if (!p || fuse >= 1) continue
    const a = start + tau * (i / 18 + .85 * t + .2 * fuse)
    const r = (172 - (i % 2 ? 96 : 74) * p) * (1 - fuse)
    c.save()
    c.globalAlpha *= p * (1 - fuse ** 3)
    c.translate(Math.cos(a) * r, Math.sin(a) * r)
    c.rotate(a - Math.PI / 2 - .6 * (1 - p))
    glow(c, 0, 0, 20, i % 3 ? ice : gold, .42)
    sword(c, 0, 0, i % 2 ? 53 : 72, 0, i % 3 === 0)
    c.restore()
  }
  c.restore()
  sparks(c, t * 1.5, 138, 48, true)
  const length = 184 * rise((t - .21) * 2.6)
  glow(c, 0, 0, 32 + 55 * fuse, ice, .82)
  beam(c, Math.PI / 2, length * .67, 5 + 5 * fuse)
  sword(c, 0, 0, length, Math.PI, true)
  star(c, 0, length / 2, 16 + 22 * fuse)
  if (impact > 0) {
    flare(c, impact, 185)
    beam(c, -.09, 210 * rise(impact * 2), 19 * (1 - impact), true)
    wave(c, impact, 166, 0)
    wave(c, impact - .1, 137, -.13, true)
    sparks(c, impact, 172, 82)
    glow(c, 0, 0, 36, '#fffdea', 1 - impact)
  }
}

// Clip the disc on the cut before displacing each half, keeping the fracture edges parallel.
export function sunder(c: Pen, t: number) {
  const ready = rise(t * 4)
  const opening = rise((t - .415) * 2.5)
  const strike = clamp((t - .36) / .64)
  c.save()
  c.rotate(-.58)
  glow(c, 0, 0, 178 * ready, ink, .96)
  wakes(c, 7 * t, 96 * ready + 22 * opening, 7, -1)
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 - 7 * t
    arc(c, 83 + i * 3 + 21 * opening, i % 2 ? gold : ice, i % 2 ? 1 : 2.2, a, 1.8 * ready)
    star(c, 93 * Math.cos(a), 93 * Math.sin(a), 5, ivory)
  }
  c.scale(ready, ready)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * 18 * opening, side * 31 * opening)
    c.beginPath()
    c.rect(-74, 0, 148, side * 74)
    c.clip()
    moon(c, 68)
    c.save()
    c.rotate(.52)
    c.translate(side * 80 * opening, 0)
    silk(c, t * 4, 232, 15, 19)
    c.restore()
    if (strike) {
      c.fillStyle = ivory
      c.fillRect(-68, 0, 136, side * 2.8)
      for (let i = 0; i < 6; i++) {
        const x = i * 19 - 49
        const y = side * (12 + noise(i) * 35) * opening
        c.beginPath()
        c.moveTo(x, 0)
        c.lineTo(x - 8, y * .45)
        c.lineTo(x - 3, y * .52)
        c.lineTo(x - 17, y)
        c.strokeStyle = '#3675a2'
        c.lineWidth = .95
        c.stroke()
      }
    }
    c.restore()
  }
  if (strike) {
    c.save()
    c.scale(1, .42)
    flare(c, strike, 195)
    c.restore()
    beam(c, 0, rise(strike * 5) * 206, 23 * (1 - strike), true)
    beam(c, 0, rise(strike * 4) * 184, 7 * (1 - strike))
    glow(c, 0, 0, 45, ivory, 1 - strike)
    sparks(c, strike, 155, 62)
    for (let i = 0; i < 18; i++) {
      const f = rise(strike * .92)
      shard(c, (noise(i) - .5) * 236 * f, (i % 2 ? -1 : 1) * (8 + noise(i + 77) * 93) * f,
        t * 5 + i, 3 + 12 * noise(i + 49) * (1 - strike))
    }
  } else {
    const a = -t * 9
    sword(c, Math.cos(a) * 80, Math.sin(a) * 80, 97, a)
  }
  c.restore()
}

export function charge(c: Pen, elapsed: number) {
  const power = clamp(elapsed / 1.45)
  const pulse = Math.sin(elapsed * 6)
  glow(c, 0, 0, 57 + power * 78, ink, .66)
  wakes(c, elapsed * 2.7, 58 + 40 * power, 5, 1)
  seal(c, 49 + power * 47 + 3 * pulse, elapsed * 1.75)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(i * tau / 3 - elapsed * 1.7)
    silk(c, elapsed * 3 + i, 137 + 81 * power, 4, 29, i === 0)
    c.restore()
  }
  for (let i = 0; i < 32; i++) {
    const k = (noise(i) + elapsed * .72) % 1
    const a = i * 2.4 + k * 1.5
    const d = (1 - k) * 123
    star(c, Math.cos(a) * d, Math.sin(a) * d, 5 * Math.sin(Math.PI * k), i % 2 ? gold : ice)
  }
  glow(c, 0, 0, 46 + 18 * power, ice)
  sword(c, 0, 0, 60 + 100 * power, -.48, power >= 1)
  if (power >= 1) {
    beam(c, 0, 135, 4 + pulse)
    star(c, -37, -70, 14 + 5 * pulse)
  }
}

export function release(c: Pen, t: number, power: number) {
  const k = rise(t * 3.5)
  const a = -1.68 + k * 1.25
  glow(c, 0, 0, 110, ink, .69 * (1 - t))
  c.save()
  c.globalAlpha *= 1 - t ** 1.2
  c.rotate(a)
  c.translate(-26 + k * 57, 0)
  sword(c, 0, 0, 148, Math.PI / 2, power > .8)
  c.restore()
  slash(c, t, -.43, 123, power > .8)
  beam(c, a, k * (148 + power * 61), (1 - t) * (11 + power * 14))
  if (power > .55) {
    flare(c, t, 142)
    beam(c, -.43, 201 * k, (1 - t) * 6, true)
    wave(c, t - .18, 158, .25, true)
  }
  wave(c, t, 126, -.22)
  sparks(c, t, 153, Math.round(24 + 54 * power))
}

export function triple(c: Pen, t: number) {
  glow(c, 0, 0, 111, ink, .66 * Math.sin(t * Math.PI))
  for (let i = 0; i < 3; i++) {
    const f = (t - i * .155) * 1.48
    if (f < 0 || f > 1) continue
    const k = rise(f * 2.8)
    c.save()
    c.globalAlpha *= 1 - f ** 3
    c.translate([43, -43, 0][i], 44)
    c.rotate([.34, -.34, 0][i])
    c.translate(0, -158 * (1 - k))
    c.save()
    c.translate(0, -74)
    beam(c, Math.PI / 2, 85, (1 - f) * 10, i === 2)
    c.restore()
    sword(c, 0, -52, i === 2 ? 145 : 109, Math.PI, i === 2)
    wave(c, f - .13, 93, 0, i === 2)
    sparks(c, f - .16, 74, 23)
    c.restore()
  }
}
