import { clamp, crescent, ease, embers, flare, gold, haze, ice, jade, lilac, rim, ripples, seed, smooth, star, tau, type Pen } from './ink'

let moon: HTMLCanvasElement | undefined

// The same lunar terrain appears in the fire, its reflection and the repaired sky.
function terrain() {
  if (moon) return moon
  moon = document.createElement('canvas')
  const n = 512
  moon.width = moon.height = n
  const c = moon.getContext('2d')
  if (!c) throw new Error('Canvas 2D unavailable')
  c.beginPath()
  c.arc(n / 2, n / 2, n / 2, 0, tau)
  c.clip()
  const light = c.createRadialGradient(158, 127, 10, 256, 256, 256)
  light.addColorStop(0, '#e3ffff')
  light.addColorStop(0.45, '#99f8eb')
  light.addColorStop(0.87, '#49c4da')
  light.addColorStop(1, '#daffff')
  c.fillStyle = light
  c.fillRect(0, 0, n, n)
  const noise = document.createElement('canvas')
  const grain = noise.getContext('2d')
  if (!grain) throw new Error('Canvas 2D unavailable')
  for (let scale = 6; scale <= n; scale *= 2) {
    noise.width = noise.height = scale
    const pixels = grain.createImageData(scale, scale)
    for (let i = 0; i < scale * scale; i++) {
      const f = seed(i + scale)
      const color = f > 0.55 ? [243, 255, 255] : [2, 56, 114]
      pixels.data.set(color, i * 4)
      pixels.data[i * 4 + 3] = 184 * Math.abs(2 * f - 1) * (6 / scale) ** 0.21
    }
    grain.putImageData(pixels, 0, 0)
    c.drawImage(noise, 0, 0, n, n)
  }
  for (let i = 0; i < 275; i++) {
    const x = seed(i + 79) * n
    const y = seed(i + 892) * n
    const r = 0.6 + 18 * seed(i + 11) ** 12
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fillStyle = i % 3 ? '#154d871f' : '#eaffff32'
    c.fill()
    c.beginPath()
    c.arc(x, y, r, 0.5, 2.9)
    c.strokeStyle = '#ffffff58'
    c.stroke()
  }
  const rimLight = c.createRadialGradient(256, 256, 155, 256, 256, 256)
  rimLight.addColorStop(0, '#beffff00')
  rimLight.addColorStop(0.8, '#87fff83f')
  rimLight.addColorStop(1, '#eaffffff')
  c.fillStyle = rimLight
  c.fillRect(0, 0, n, n)
  return moon
}

export function orb(c: Pen, x: number, y: number, r: number) {
  haze(c, x, y, r * 2.25, jade, 0.8)
  c.drawImage(terrain(), x - r, y - r, r * 2, r * 2)
  c.save()
  c.translate(x, y)
  rim(c, r, '#edffff', 1.6)
  rim(c, r * 1.05, '#a8faff99', 0.65)
  c.restore()
}

// Tapered tongues share a rotating root but curl back on themselves at different speeds.
export function fire(c: Pen, r: number, phase: number, height: number, count: number) {
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < count; i++) {
    const k = seed(i)
    const a = phase * (0.7 + k * 0.35) + i * tau / count
    const sway = Math.sin(phase * 4 + i)
    const h = height * (0.4 + k * 0.48 + 0.2 * sway)
    const w = (0.025 + seed(i + 34) * 0.094) * r
    c.save()
    c.rotate(a)
    c.translate(0, -r)
    const plume = c.createLinearGradient(0, 0, h * 0.6, -h)
    plume.addColorStop(0, '#1366b79a')
    plume.addColorStop(0.43, i % 3 ? '#15dbbc82' : '#277dff90')
    plume.addColorStop(1, '#71ffff00')
    c.beginPath()
    c.moveTo(-w, 0)
    c.bezierCurveTo(-w - h * 0.08, -h * 0.64, h * 0.84, -h * 0.48, h * (0.58 + sway * 0.24), -h)
    c.bezierCurveTo(h * 0.94, -h * 0.47, w * 0.2, -h * 0.36, w, 1)
    c.fillStyle = plume
    c.fill()
    c.strokeStyle = i % 4 ? '#74ffed69' : '#c4fdffd9'
    c.lineWidth = i % 3 ? 0.58 : 1.4
    c.stroke()
    c.restore()
  }
  c.restore()
}

export function ignite(c: Pen, t: number) {
  const swell = ease(t / 0.38)
  const burst = ease((t - 0.29) * 3)
  const r = 30 + 69 * swell
  haze(c, 0, 0, 336, '#001738', 0.97)
  haze(c, 0, 0, 290, '#005bba', 0.72)
  c.save()
  c.translate(0, 26 - 44 * swell)
  fire(c, r * 1.04, 3.6 * t, (70 + 66 * burst) * swell, 48)
  fire(c, r * 0.99, 5.5 * t + 1, 67 * swell, 32)
  orb(c, 0, 0, r)
  for (let i = 0; i < 3; i++) {
    const a = t * 5.6 + i * tau / 3
    const d = 120 + 46 * burst
    rim(c, d, ice, 1.25, a - 1.54, a)
    rim(c, d + 5, '#9deefe8c', 0.8, a - 1.19, a + 0.13)
    flare(c, Math.cos(a) * d, Math.sin(a) * d, 9 + i * 2)
  }
  c.save()
  c.globalAlpha *= 1 - burst
  rim(c, r + 258 * burst, '#b7fff9', 3)
  c.restore()
  embers(c, t, 344, jade, 156, 1.82)
  c.restore()
  haze(c, 0, 129, 301, '#43ebff', 0.9, 0.067)
  ripples(c, 137, 288, t * 1.52, jade)
  flare(c, 0, 128, 22 * Math.sin(t * Math.PI))
}

function dial(c: Pen, t: number, r: number) {
  c.save()
  c.rotate(-t * 2.8)
  rim(c, r - 14, '#fbdba7bc')
  rim(c, r, '#fff3d4', 1.5)
  rim(c, r + 5, '#efb05f85', 0.7)
  for (let i = 0; i < 96; i++) {
    c.rotate(tau / 96)
    c.fillStyle = i % 4 ? '#ffdd91ad' : gold
    c.fillRect(-0.65, -r + 1, 1.3, i % 4 ? 4 : 11)
    if (i % 8 === 0) {
      crescent(c, 0, -r + 27, 9, t * 4 + i * Math.PI / 48, gold)
      star(c, 0, -r, 6, ice)
    }
  }
  c.restore()
}

export function rewind(c: Pen, t: number) {
  const mend = smooth((t - 0.09) / 0.56)
  const crack = 1 - mend
  const flash = Math.exp(-(((t - 0.66) * 13) ** 2))
  haze(c, 0, 0, 312, '#170732')
  haze(c, 0, 0, 257, '#854fd2', 0.72)
  dial(c, t, 175 + 18 * crack)
  c.save()
  c.rotate(1.5 * crack - 0.34)
  const count = 18
  for (let i = 0; i < count; i++) {
    const a = tau * (i + seed(i) * 0.65) / count
    const b = tau * (i + 1 + seed((i + 1) % count) * 0.65) / count
    const drift = (29 + 87 * seed(i)) * crack
    c.save()
    c.translate(Math.cos(a) * drift, Math.sin(a) * drift)
    c.rotate((seed(i + 35) - 0.5) * 1.26 * crack)
    c.beginPath()
    c.moveTo(0, 0)
    for (const [j, angle] of [[i, a], [i + 1, b]]) {
      for (let k = 1; k <= 6; k++) {
        const band = j === i ? k : 6 - k
        const r = 21 * band
        const bend = band === 6 ? angle : angle + (seed(j % count * 8 + band) - 0.5) * 0.26
        c.lineTo(Math.cos(bend) * r, Math.sin(bend) * r)
      }
      if (j === i) c.arc(0, 0, 126, a, b)
    }
    c.closePath()
    c.save()
    c.clip()
    c.globalAlpha *= 0.72 + 0.28 * mend
    c.drawImage(terrain(), -126, -126, 252, 252)
    c.fillStyle = i % 3 ? '#67379889' : '#442376a9'
    c.fillRect(-128, -128, 256, 256)
    c.restore()
    c.strokeStyle = i % 2 ? gold : '#fff4c7'
    c.lineWidth = 1.6 * crack + 1.6 * flash + 0.1
    c.stroke()
    c.restore()
  }
  c.restore()
  for (let i = 0; i < 55; i++) {
    const d = 98 + (100 + seed(i) * 132) * crack
    c.save()
    c.rotate(i * 2.4 + crack * 1.76)
    c.translate(d, 0)
    c.rotate(i * 5 - t * 2)
    c.globalAlpha *= crack
    c.beginPath()
    c.moveTo(-17 * seed(i + 8), -2)
    c.lineTo(2, -6 * seed(i + 4))
    c.lineTo(11 * seed(i + 2), 4)
    c.closePath()
    c.fillStyle = i % 2 ? '#ffd884bd' : '#9886edbb'
    c.fill()
    c.strokeStyle = i % 2 ? '#ffedcf' : '#e9ccff'
    c.lineWidth = 0.9
    c.stroke()
    c.restore()
  }
  c.save()
  c.globalAlpha *= smooth((mend - 0.73) / 0.27)
  orb(c, 0, 0, 126)
  c.restore()
  embers(c, 1 - t, 310, gold, 150, 1.72)
  for (let i = 0; i < 3; i++) {
    const a = i * tau / 3 - t * 7.2
    const r = 151 * crack + 22
    rim(c, r, lilac, 1.3, a, a + 1.55)
    flare(c, Math.cos(a) * r, Math.sin(a) * r, 11, gold)
  }
  haze(c, 0, 0, 232, '#fff1c0', flash)
  flare(c, 0, 0, 7 + 50 * flash, gold)
  if (t > 0.64) {
    c.save()
    c.globalAlpha *= 1 - clamp((t - 0.64) * 3)
    rim(c, 120 + 215 * ease((t - 0.64) * 2.4), gold, 2)
    c.restore()
  }
}
