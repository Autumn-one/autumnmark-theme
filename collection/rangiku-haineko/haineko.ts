import { reflection } from '../../src/themeInteraction/reflection'
import { gilt } from '../../src/themeInteraction/steel'
import { clamp, ease, noise, tau, type Pen } from './api'
import {
  at, blue, burst, crescent, disc, fill, flash, gold, guard, halo, ink, line, palette, rose,
  shard, steel, steelArc, white, wine
} from './ink'

let smoke: HTMLCanvasElement | undefined

function ashCloud(c: Pen, x: number, y: number, size: number) {
  if (!smoke) {
    smoke = document.createElement('canvas')
    smoke.width = smoke.height = 112
    const brush = smoke.getContext('2d')
    if (!brush) return
    for (let i = 0; i < 36; i++) {
      const theta = noise(i) * tau
      const r = noise(i + 37) * 32
      const px = 56 + r * Math.cos(theta)
      const py = 56 + r * Math.sin(theta)
      const mist = brush.createRadialGradient(px, py, 0, px, py, 23)
      mist.addColorStop(0, '#2a385125')
      mist.addColorStop(.43, '#53678617')
      mist.addColorStop(1, '#7586a100')
      disc(brush, px, py, 23, mist)
    }
  }
  c.drawImage(smoke, x - size, y - size, 2 * size, 2 * size)
}

function impact(c: Pen, t: number, tint: string) {
  if (t <= 0 || t >= 1) return
  const speed = ease(t)
  const alpha = c.globalAlpha
  c.globalAlpha *= 1 - t
  for (let i = 0; i < 67; i++) {
    const a = noise(i + 9) * tau
    const reach = 65 + 80 * noise(i)
    const end = reach * speed
    const start = end * (.38 + .57 * noise(i + 17))
    c.beginPath()
    c.moveTo(start * Math.cos(a), start * Math.sin(a))
    c.lineTo(end * Math.cos(a - .01), end * Math.sin(a - .01))
    c.lineTo(end * Math.cos(a + .009), end * Math.sin(a + .009))
    fill(c, [white, gold, tint][i % 3])
  }
  flash(c, 0, 0, 55 * (1 - t), tint)
  c.globalAlpha = alpha
}

export function slash(c: Pen, t: number, angle: number, scale = 1) {
  if (t < 0 || t >= 1) return
  at(c, 0, 0, scale, angle, () => {
    const travel = ease(t * 2.35)
    const tip = 243 * travel - 121
    const start = -122 + 206 * t ** 3
    const width = (1 - t) ** 1.45
    c.globalAlpha *= 1 - t ** 2
    halo(c, 0, 0, 53 * width, rose)
    for (const [i, color] of [ink, rose, steel, white].entries()) {
      const dy = [0, 7, -1, -3][i] * width
      const h = [22, 9, 14, 6][i] * width
      c.beginPath()
      c.moveTo(start, 14 + dy)
      c.quadraticCurveTo(0, -11 - h + dy, tip, -3 + dy)
      c.quadraticCurveTo(0, -11 + h + dy, start, 14 + dy)
      fill(c, color)
    }
    for (let i = 0; i < 64; i++) {
      const x = 210 * noise(i) - 105
      if (x > tip) continue
      const a = (i % 2 ? -1 : 1) * (.25 + noise(i + 11) * 1.3)
      const d = 57 * noise(i + 47) * ease(t)
      shard(c, x + d * Math.cos(a), d * Math.sin(a) - 2, 1 + noise(i + 31) * 5 * width, a * t * 2, palette[i % 7])
    }
    flash(c, tip - 10, -3, 16 * width)
    flash(c, 0, -5, Math.sin(travel * Math.PI * .86) * 24 * width, steel)
  })
}

export function sword(c: Pen, steelLeft: number, t: number) {
  const length = 159 * clamp(steelLeft)
  c.fillStyle = wine
  c.fillRect(-95, -5, 50, 10)
  c.strokeStyle = ink
  c.lineWidth = 1.5
  c.strokeRect(-95, -5, 50, 10)
  for (let i = 0; i < 5; i++) shard(c, -87 + i * 9, 0, 4.6, 0, white)
  c.fillStyle = gilt(c, -46, -7, -43, 7)
  c.fillRect(-99, -6, 6, 12)
  c.fillRect(-48, -7, 12, 14)
  at(c, -46, 0, .68, -.11, () => {
    c.scale(.52, 1)
    guard(c)
  })
  const tip = -36 + length
  if (length > 2) {
    const blade = new Path2D()
    blade.moveTo(-36, -6)
    blade.lineTo(tip, -7)
    blade.quadraticCurveTo(tip - length * .06, 4, tip - length * .2, 5)
    blade.lineTo(-36, 6)
    blade.closePath()
    const gradient = c.createLinearGradient(0, -6, 0, 5)
    for (const [i, color] of [ink, steel, blue, ink, steel, white].entries()) gradient.addColorStop(i / 5, color)
    c.fillStyle = gradient
    c.fill(blade)
    c.strokeStyle = ink
    c.lineWidth = 1.2
    c.stroke(blade)
    reflection(c, blade, [-36, 0], [tip, -1], .47 + .28 * Math.sin(5 * t), '#28153398', '#ffebe7cf')
    c.beginPath()
    c.moveTo(-36, 3)
    c.quadraticCurveTo(tip - length * .13, 4, tip - length * .02, -5)
    c.quadraticCurveTo(tip - length * .07, 3, tip - length * .21, 4)
    c.lineTo(-36, 5)
    fill(c, white)
  }
  flash(c, tip - 2, -4, 9 + 4 * Math.cos(t * 13), steel)
}

export function disintegrate(c: Pen, t: number) {
  const progress = clamp((t - .1) * 1.4)
  sword(c, 1 - progress, t)
  for (let i = 0; i < 190; i++) {
    const u = noise(i + 14)
    const age = progress - (1 - u) * .8
    if (age < 0) continue
    const dy = -age * (17 + 90 * noise(i + 5))
    const x = -36 + u * 156 + 24 * Math.sin(age * 6 + u * 7) * age
    const y = (noise(i) - .5) * 11 + dy + 15 * age * Math.cos(10 * age + i)
    if (i % 27 === 1) flash(c, x, y, 6, steel)
    else shard(c, x, y, .8 + 4 * noise(i + 54), -age * 8, palette[i % palette.length])
  }
}

function coil(c: Pen, t: number, origin: number, u: number, band: number) {
  const a = origin + 19 * t - 12 * u + band * 2.08
  const width = 27 + 75 * u ** 1.7 + Math.cos(u * 9 - t * 12) * 6
  const x = width * Math.cos(a) + 14 * Math.sin(4 * u + 5 * t)
  const y = 97 - 196 * u + width * .22 * Math.sin(a)
  c.beginPath()
  c.moveTo(x, y)
  for (let j = 0; j <= 56; j++) {
    const f = (j <= 28 ? j : 56 - j) / 28
    const h = u - f * .268
    const r = 27 + 75 * Math.max(0, h) ** 1.7 + Math.cos(h * 9 - t * 12) * 6
    const theta = a + f * 3.216
    const depth = .64 + .36 * Math.sin(theta)
    const thickness = j <= 28 ? 0 : Math.sin(f * Math.PI) * depth * (band === 1 ? 12 : 21)
    c.lineTo(r * Math.cos(theta) + 14 * Math.sin(4 * h + 5 * t), 97 - 196 * h + .22 * r * Math.sin(theta) + thickness)
  }
  const edge = c.createLinearGradient(-width, 0, width, 0)
  edge.addColorStop(0, band === 1 ? wine : ink)
  edge.addColorStop(.38, band === 1 ? rose : blue)
  edge.addColorStop(.58, band === 1 ? '#ffb398' : steel)
  edge.addColorStop(1, band === 1 ? wine : ink)
  fill(c, edge)
  line(c, band === 1 ? '#ffe499' : white, 1.1)
  if (Math.sin(a) > 0) flash(c, x, y, 9, gold)
}

export function cyclone(c: Pen, t: number, origin: number) {
  const rise = ease(t * 2.8)
  at(c, 0, 70 * (1 - rise), .2 + .8 * rise, -.14, () => {
    const angle = origin + t * tau * 3.6
    halo(c, 0, 0, 115, steel)
    for (let i = 0; i < 32; i++) {
      const u = (noise(i) + t * .84) % 1
      const a = angle + i * 2.4 - 13 * u
      const r = 24 + u * u * 66
      const x = r * Math.cos(a)
      const y = 97 - 190 * u + Math.sin(a) * r * .24
      ashCloud(c, x, y, (25 + 32 * noise(i + 2)) * Math.sin(u * Math.PI))
    }
    at(c, 0, 93, 1, 0, () => {
      c.scale(1, .25)
      steelArc(c, 81 * rise, angle, 4.8, 9)
      crescent(c, 100, angle + 1.6, 3.5, 4, wine)
    })
    for (let layer = 0; layer < 2; layer++) {
      c.save()
      if (!layer) c.globalAlpha *= .43
      for (let i = 0; i < 280; i++) {
        const u = (noise(i) + t * (1.48 + noise(i + 78))) % 1
        const a = angle + noise(i + 31) * tau - 12 * u
        const depth = Math.sin(a)
        if ((depth > 0) !== Boolean(layer)) continue
        const radius = (31 + 83 * u ** 1.7) * (.56 + .65 * noise(i + 7))
        const x = radius * Math.cos(a) + 13 * Math.sin(u * 4 + 5 * t)
        const y = 98 - 204 * u + depth * radius * .22
        const s = (1 + 5.5 * noise(i + 29) ** 3) * (.87 + .42 * depth)
        if (i % 33 === 0) flash(c, x, y, 7 * Math.sin(Math.PI * u))
        else {
          const direction = Math.atan2(-13 + 10 * Math.cos(a), -radius * depth)
          shard(c, x, y, s, direction, palette[i % 7])
          if (i % 4 === 1) {
            c.beginPath()
            c.moveTo(x, y)
            c.lineTo(x - 5 * s * Math.cos(direction), y - 5 * s * Math.sin(direction))
            line(c, i % 3 ? '#fffcf0d8' : '#364766aa', .65)
          }
        }
      }
      c.restore()
      if (!layer) {
        for (let band = 0; band < 3; band++) {
          for (let i = 0; i < 3; i++) coil(c, t, origin, .28 + .32 * i + .056 * Math.sin(angle + i), band)
        }
      }
    }
    at(c, 1, -87, 1, -.02, () => {
      c.scale(1, .28)
      steelArc(c, 114, angle, 4.3, 12)
      crescent(c, 125, angle - 2, 1.85, 5, wine)
    })
    if (t > .57) {
      impact(c, (t - .57) * 3, gold)
      slash(c, (t - .57) * 2.45, -.54)
    }
  })
}

export function reforge(c: Pen, t: number, origin: number) {
  const gather = ease(t * 1.7)
  const a = origin - 14 * t
  const alpha = c.globalAlpha
  c.globalAlpha *= 1 - clamp((t - .45) * 3.5)
  for (let i = 0; i < 24; i++) {
    const theta = a + tau * noise(i)
    const r = 115 - gather * 77 + 23 * Math.sin(3 * theta - a)
    ashCloud(c, r * Math.cos(theta), r * Math.sin(theta), 31 + 26 * noise(i + 14))
  }
  for (let i = 0; i < 4; i++) {
    const r = 126 - 81 * gather + i * 6
    crescent(c, r, a + i * 1.57, 2.6, 9, [ink, rose, blue, gold][i])
    crescent(c, r - 1, a + i * 1.57, 2.25, 2.2, white)
  }
  at(c, 0, 0, 1, -.64 + .7 * ease((t - .56) * 6), () => {
    for (let i = 0; i < 232; i++) {
      const u = clamp(t * 2.25 - noise(i + 4) * .39)
      const angle = a + tau * noise(i + 15) + u * 2
      const radius = (.44 + .56 * noise(i + 38)) * 141 * (1 - u ** 2)
      const x = radius * Math.cos(angle) + u * (noise(i) * 202 - 93)
      const y = radius * Math.sin(angle)
      shard(c, x, y, (1 - u ** 3) * (1 + 6 * noise(i + 56)), angle - 1.4, palette[i % 7])
    }
    c.globalAlpha = alpha * clamp(7 * t - 1) * (1 - clamp((t - .59) * 10))
    sword(c, ease((t - .2) * 2.95), t)
    flash(c, -42, 0, 27 * Math.sin(gather * Math.PI))
  })
  c.globalAlpha = alpha
  if (t > .55) {
    const u = (t - .55) / .45
    impact(c, u, steel)
    burst(c, u, 131, 136)
    slash(c, u, .06, 1.24)
    slash(c, u - .12, -.14, .95)
  }
}

export function charge(c: Pen, seconds: number) {
  const power = clamp(seconds / 1.4)
  const turn = seconds * (4 + power * 1.8)
  halo(c, 0, 0, 34 + power * 61, rose)
  for (let j = 0; j < 3; j++) {
    steelArc(c, 42 + power * 29 + j * 6, turn + j * tau / 3, 1.5 + power * .63, 3 + 4 * power)
  }
  for (let i = 0; i < 106; i++) {
    const p = (seconds * .94 + noise(i)) % 1
    const a = turn + tau * noise(i + 2) + p * 3
    const r = 28 + 91 * (1 - p)
    shard(c, r * Math.cos(a), r * Math.sin(a), (1 + 4 * power) * Math.sin(p * Math.PI), a + 2, palette[i % 7])
  }
  at(c, 0, 0, .54 + power * .74, Math.sin(turn) * .08, () => guard(c))
  if (power === 1) flash(c, 0, 0, 11 + Math.cos(turn * 2) * 5)
}

export function fireball(c: Pen, t: number) {
  const fire = ['#842139', '#d82632', '#ff551a', '#ffbd41', '#ffeb87']
  const blast = ease((t - .32) * 2.1)
  const r = 5 + ease(t * 3) * 38 + blast * 65
  halo(c, 0, 0, r * 1.5, '#ff5021')
  for (let i = 0; i < 30; i++) {
    const a = tau * noise(i) + t * (i % 2 ? -5 : 6)
    const radius = r * (.38 + .75 * noise(i + 28))
    crescent(c, radius, a, 1 + noise(i + 5) * 2.1, radius * (.17 + .28 * noise(i + 15)), fire[i % fire.length])
  }
  const core = r * (.78 - blast * .6)
  disc(c, 0, 0, core, '#ff802a')
  disc(c, 0, 0, core * .78, '#fff4ad')
  flash(c, 0, 0, core * 1.7, '#ffc02a')
  if (t > .32) {
    impact(c, (t - .32) * 2.44, '#ff6934')
    burst(c, (t - .32) * 1.48, 144, 136, fire)
    at(c, 0, 0, 1, -.34, () => {
      c.scale(1, .29)
      crescent(c, 136 * blast, 12 * t, 5.9, 12 * (1 - t), '#b62230')
      crescent(c, 133 * blast, 12 * t, 5.9, 4, white)
    })
  }
}
