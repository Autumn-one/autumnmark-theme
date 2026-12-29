import {
  butterfly,
  clamp,
  ease,
  glow,
  noise,
  polygon,
  ramp,
  ring,
  rose,
  sheet,
  smooth,
  star,
  tau,
  type Pen
} from './origami'

export function burst(c: Pen, t: number, r: number, count: number, fire = false) {
  const p = ease(t)
  for (let i = 1; i <= count; i++) {
    const angle = i * 2.4 + 0.6 * t
    const d = (0.22 + 0.9 * noise(i)) * p * r
    const x = Math.cos(angle) * d
    const y = Math.sin(angle) * d * 0.83 + 0.29 * r * t * t
    if (i % 4 === 1) {
      star(c, x, y, 11 * Math.sin(t * Math.PI), fire ? '#fff3b7' : '#e9ab68')
    } else {
      sheet(
        c,
        x,
        y,
        (6 + 22 * noise(i + 65)) * (1 - t ** 3),
        angle + t * 4,
        i + t * 9,
        fire && i % 3 === 0,
        fire && i % 3 === 1
      )
    }
  }
}

// Each rank grows from the shoulder outwards. Detaching the tips first leaves a recognisable wing through the dissolve.
function wing(c: Pen, t: number, side: number) {
  c.save()
  c.scale(side, 1)
  const lift = smooth(ramp(t, 0.11, 0.46))
  c.rotate(0.68 * (1 - lift) + 0.058 * Math.sin(t * 11))
  for (let rank = 0; rank < 6; rank++) {
    for (let k = 18 - rank * 2; k >= 0; k--) {
      const i = rank * 21 + k
      const u = k / 18
      const grow = ease(ramp(t, 0.045 + u * 0.17 + rank * 0.02, 0.27 + u * 0.19 + rank * 0.025))
      if (!grow) continue
      const shed = ramp(t, 0.88 - u * 0.18 - noise(i) * 0.1, 1)
      const x = 22 + u * 318 + rank * 3
      const y =
        10 - 153 * u - 38 * Math.sin(u * Math.PI * 1.5) - 39 * u ** 5 + rank * (14 + 21 * Math.sin(u * Math.PI))
      c.save()
      c.translate(
        x * grow + shed * (150 + 100 * noise(i)),
        y * grow + (1 - grow) * 130 + shed * (noise(i + 9) - 0.4) * 410
      )
      c.rotate(
        -0.26 +
          rank * 0.23 +
          0.15 * Math.sin(9 * u + t * 9) -
          0.57 * u ** 3 +
          (1 - grow) * 4 +
          shed * (noise(i) - 0.5) * 10
      )
      c.scale(grow * (1 - 0.65 * shed), grow)
      const tip = 59 + 41 * u + noise(i) * 35 - 4 * rank
      const h = 18 + noise(i + 42) * 13
      polygon(c, '#636bb0', [-5, -12, tip, -16, tip - 12, h, -9, h + 5], '#445189', 0.8)
      polygon(c, rank % 2 ? '#e4edff' : '#fbfeff', [-5, -12, tip, -16, tip - 12, h - 3, -7, h], '#819ad0', 0.85)
      polygon(c, rank % 2 ? '#97afe7' : '#b9cdf5', [tip, -16, tip - 12, h - 3, -7, h])
      polygon(c, '#fdfcff', [tip - 8, -13, tip - 18, h - 4, 12, h - 4])
      if (rank === 5 || k >= 15 - 2 * rank) {
        polygon(c, '#dfecff', [8, -11, tip - 6, -14, tip - 21, 0])
        star(c, tip - 12, h - 4, 7 * Math.sin(t * 35 + i), '#ffbe67')
      }
      c.restore()
    }
  }
  c.restore()
}

export function wings(c: Pen, t: number) {
  const lift = ease(ramp(t, 0, 0.36))
  glow(c, 0, -20, 350 * lift, '#9abfffc9')
  for (let i = 0; i < 4; i++) {
    const r = 135 + 34 * i
    ring(c, 0, -15, r * lift, 1, i % 2 ? '#fff' : '#bc8744', i % 2 ? 2.5 : 1, t * 8 + i, 4.2)
  }
  for (let i = 0; i < 48; i++) {
    const a = (tau * i) / 48 + 3 * t
    const r = (220 + noise(i) * 38) * lift
    const len = 24 + 54 * noise(i + 12)
    c.save()
    c.rotate(a)
    polygon(c, '#91cfff89', [r, -2, r + len, 0, r, 2])
    if (i % 3 === 0) star(c, r, 0, 4 + 5 * noise(i), '#ffc175')
    c.restore()
  }
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    const trail = ease(ramp(t, 0.16, 0.55))
    c.globalAlpha *= trail
    for (let j = 0; j < 4; j++) {
      c.lineWidth = j === 0 ? 4 : 1.4
      c.strokeStyle = ['#78b7f699', '#fff', '#e8a456', '#8798de'][j]
      c.beginPath()
      c.moveTo(0, 135 - 12 * j)
      c.bezierCurveTo(96, 234, 312, 34 + 29 * j, 430 * trail, -194 + j * 32)
      c.stroke()
    }
    c.restore()
    wing(c, t, side)
  }
  const settle = smooth(ramp(t, 0.05, 0.45))
  for (let i = 0; i < 45; i++) {
    const spread = ramp(t, 0.18 + noise(i) * 0.2, 0.79)
    if (spread === 0 || spread === 1) continue
    const side = i % 2 ? 1 : -1
    const x = (95 + noise(i) * 270 + spread * 124) * side
    const y = 86 - Math.abs(x) * 0.31 + 190 * (noise(i + 7) - 0.5) - spread * 85
    sheet(c, x, y, (15 + 34 * noise(i * 7)) * Math.sin(Math.PI * spread), side * (2 - spread), i + t * 15)
  }
  for (let i = 0; i < 53; i++) {
    const a = i * 2.4 + 7 * t
    const radius = 90 + (1 - settle) * 215 + noise(i) * 74 + 190 * t ** 4
    const x = Math.cos(a) * radius * 1.24
    const y = Math.sin(a) * radius
    if (i % 6) sheet(c, x, y, 10 + noise(i + 17) * 20, a, i + t * 13)
    else butterfly(c, x, y, 12 + noise(i + 53) * 13, a + 1.3, 38 * t + i)
  }
  for (const r of [90, 92, 110]) ring(c, 0, 0, lift * r, 1, r === 92 ? '#f9af58' : '#fff', 2)
  glow(c, 0, 0, 145 * lift, '#fff1c1d9')
  rose(c, 0, 0, 84 * lift * (1 - ramp(t, 0.75, 1)), settle, 1.7 * t)
  star(c, 22, -24, 22 * (1 - Math.abs(t - 0.48) * 5))
  if (t > 0.66) burst(c, ramp(t, 0.66, 1), 260, 42)
}

function fireball(c: Pen, x: number, y: number, radius: number, t: number) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.translate(x, y)
  c.globalAlpha *= 1 - t ** 2
  const r = radius * ease(t)
  glow(c, 0, 0, r * 1.72, '#ff5e1fc9', '#fff4b9')
  for (const [scale, color] of [
    [1, '#ad3547'],
    [0.88, '#ff6e2b'],
    [0.69, '#ffbe46'],
    [0.48, '#fff5c0']
  ] as const) {
    const points = []
    for (let i = 0; i < 46; i++) {
      const angle = (tau * i) / 46
      const d = r * scale * (i % 2 === 0 ? 0.36 : 0.67 + 0.7 * noise(i))
      points.push(Math.cos(angle) * d, Math.sin(angle) * d)
    }
    polygon(c, color, points)
  }
  glow(c, 0, 0, 0.65 * r, '#ffffba')
  star(c, 0, 0, r * 0.76, '#fffbe8')
  for (let i = 0; i < 9; i++) {
    c.rotate(2.4)
    const d = r * (1 + noise(i))
    polygon(c, i % 2 ? '#fff6a8' : '#ff8e21', [d * 0.78, 0, d, -1.5, d + 16, 0, d, 1.5])
  }
  ring(c, 0, 0, 1.32 * r, 0.9, '#ffd689', (1 - t) * 2)
  c.restore()
}

// The two banks share a vanishing point but peel away at different speeds down the page.
export function ocean(c: Pen, t: number) {
  const split = smooth(ramp(t, 0.05, 0.47))
  const plunge = ramp(t, 0.3, 1)
  c.save()
  c.rotate(-0.11)
  c.translate(0, -185)
  glow(c, 0, 200, 440, '#7291d3b0', '#393779d9')
  const sea = c.createLinearGradient(0, 0, 0, 480)
  sea.addColorStop(0, '#75d5ff00')
  sea.addColorStop(0.16, '#447eca')
  sea.addColorStop(0.63, '#25285a')
  sea.addColorStop(1, '#3b286000')
  c.fillStyle = sea
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(-390 * split, 490)
  c.lineTo(390 * split, 490)
  c.fill()
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let k = 0; k < 24; k++) {
      const v = (k + 1) / 24
      const y = v ** 1.65 * 445
      const x = 5 + split * (0.59 * y + 15 * Math.sin(v * 8))
      const swell = Math.sin(v * Math.PI)
      const crestX = x + 135 + swell * 60 + noise(k + 11) * 55
      const crestY = y - 52 - split * (140 * swell + 74 * noise(k)) - 25 * Math.sin(t * 11 + k * 0.6)
      const surf = c.createLinearGradient(x, y, x + 218, y - 25)
      surf.addColorStop(0, '#fcfcff')
      surf.addColorStop(0.08, '#86defb')
      surf.addColorStop(0.38, '#407bc8')
      surf.addColorStop(1, '#6195ff00')
      c.fillStyle = surf
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + 135, y - 28, crestX - 88, crestY + 23, crestX, crestY)
      c.quadraticCurveTo(crestX - 45, crestY + 33, x + 270, y - 56)
      c.lineTo(x + 18, y + 54)
      c.fill()
      c.strokeStyle = '#ffffffce'
      c.lineWidth = 1 + v * 2
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + 122, y - 46, crestX - 96, crestY + 14, crestX, crestY)
      c.stroke()
      for (let j = 0; j < 9; j++) {
        const seed = k * 9 + j
        const spray = (t * 2 + noise(seed + 14)) % 1
        const dx = crestX - 65 * noise(seed) + spray * 69
        const dy = crestY + noise(seed + 12) * 58 - spray * (34 + 63 * noise(seed))
        const s = (1.8 + noise(seed + 9) * 6) * (1 - spray)
        polygon(c, j % 3 ? '#ffffffdb' : '#79dcffbf', [dx, dy, dx - s, dy + s, dx - s * 2.2, dy + s * 4, dx, dy + s])
      }
      for (let j = 0; j < 6; j++) {
        const seed = k * 6 + j
        const height = (j - 2) * (16 + 32 * v)
        const arc = noise(seed) * 45
        const fall = j > 1 ? plunge ** 2 * (40 + arc * 3) : 0
        const px = x - height * 0.46 + arc - fall * 0.18
        const py = y + height * 0.6 + fall - arc
        const spin = noise(seed + 57) - 0.5
        sheet(c, px, py, 6 + v * 42, 0.91 + spin * (1 + fall * 0.02), seed + t * 10, j > 1 || seed % 4 === 0)
      }
    }
    c.restore()
  }
  for (let i = 0; i < 15; i++) {
    const v = i / 14
    const q = ramp(t, 0.29 + 0.37 * v, 0.58 + 0.44 * v)
    const y = v * 381
    fireball(c, (i % 2 ? 1 : -1) * y * 0.37 * split, y, 28 + 98 * v, q)
  }
  c.restore()
  if (t > 0.35) burst(c, ramp(t, 0.35, 1), 430, 87, true)
  if (t < 0.35) {
    const q = ramp(t, 0, 0.35)
    for (let i = 0; i < 18; i++) {
      const a = (tau * i) / 18 - 8 * q
      const r = 172 * (1 - q)
      sheet(c, Math.cos(a) * r, Math.sin(a) * r, 47 * (1 - q), a, a + t * 29, true)
    }
  }
}

export function fuse(c: Pen, progress: number, seconds: number) {
  const fill = clamp(progress)
  const r = 48 + fill * 86
  glow(c, 0, 0, r * 1.45, '#ff995e9b')
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24 + seconds * (i % 2 ? 2 : -2)
    const d = r * (i % 2 ? 0.78 : 1.11)
    sheet(c, Math.cos(a) * d, Math.sin(a) * d, r * 0.31, a + Math.PI / 2, 1.2 + Math.sin(seconds * 5 + i), true)
  }
  ring(c, 0, 0, r * 1.34, 1, '#97404c', 2)
  ring(c, 0, 0, r * 1.34, 1, '#ffba46', 5, -Math.PI / 2, tau * fill)
  sheet(c, 0, 0, r * 1.1, -0.16, Math.PI / 2, true)
  star(c, r * 1.34 * Math.sin(tau * fill), -r * 1.34 * Math.cos(tau * fill), 17)
}

export function detonate(c: Pen, t: number) {
  const wave = ease(t)
  for (let i = 0; i < 24; i++) {
    const angle = i * 2.4
    const d = (112 + 174 * noise(i)) * wave
    const x = Math.cos(angle) * d
    const y = Math.sin(angle) * d * 0.7
    const start = 0.12 + i * 0.018
    if (t < start) sheet(c, x, y, 51, angle + t * 12, 1.6 + 1.1 * Math.sin(angle + t * 11), true)
    fireball(c, x, y, 35 + noise(i + 33) * 53, ramp(t, start, start + 0.43))
  }
  fireball(c, 0, 0, 137, ramp(t, 0, 0.65))
  ring(c, 0, 0, wave * 340, 0.61, '#f3a552', 3 * (1 - t))
  burst(c, t, 344, 63, true)
}

export function rainbow(c: Pen, t: number) {
  const sweep = ease(ramp(t, 0, 0.68))
  const colors = ['#e76877', '#ff9963', '#ffd385', '#6bd9c8', '#75bbff', '#938aff', '#c99fe9']
  c.save()
  c.translate(0, 135)
  c.globalAlpha *= 0.64
  for (let i = 0; i < colors.length; i++) {
    ring(c, 0, 0, 357 - 10 * i, 0.86, colors[i], 11, Math.PI, sweep * Math.PI)
  }
  c.restore()
  for (let i = 0; i < 46; i++) {
    const q = i / 46
    if (q > sweep) break
    const a = Math.PI * (1 + q)
    const r = 314 + 42 * noise(i)
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r * 0.86 + 135
    star(c, x, y, 3 + 6 * Math.sin(22 * t + i))
    if (i % 4 === 1) butterfly(c, x, y + 35 * Math.sin(7 * t + i), 19, a + 0.9, t * 29 + i)
  }
  const drift = smooth(ramp(t, 0.06, 0.84))
  const x = 300 - 580 * drift
  const y = 35 - 95 * Math.sin(t * 3.2) + 29 * Math.sin(t * 12)
  glow(c, x, y, 76, '#ffd4839e')
  sheet(c, x, y, 58, t * 7, 12 * t, false, true)
  if (t > 0.42) rose(c, 0, 36, 62 * ease((t - 0.42) * 4), (t - 0.42) * 3, t)
}
