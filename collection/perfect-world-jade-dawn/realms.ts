import { api, type Pen } from './api'
import { clamp, comet, gold, insignia, jade, leaf, light, mint, noise, orbit, out, pine, rays, sparkle, sparks, sprig, stroke, tau, wash } from './brush'

const scroll = new Image()
if (api.media['scroll.webp']) scroll.src = api.media['scroll.webp']

function world(c: Pen, x: number, y: number, r: number, index: number) {
  if (r < .5) return
  c.save()
  c.translate(x, y)
  wash(c, 0, 0, r * 1.8, '#ffce568a')
  c.beginPath()
  c.arc(0, 0, r, 0, tau)
  c.fillStyle = '#7ecfa3'
  c.fill()
  c.save()
  c.clip()
  if (scroll.naturalWidth) {
    const band = scroll.naturalHeight / 5
    const left = (scroll.naturalWidth - band) * (.18 + noise(index) * .81)
    c.drawImage(scroll, left, (index % 5) * band + 4, band, band - 8, -r, -r, 2 * r, 2 * r)
  }
  const sky = c.createRadialGradient(0, -r * .2, 0, 0, 0, r)
  sky.addColorStop(0, '#fffcb000')
  sky.addColorStop(.66, '#efffa416')
  sky.addColorStop(.94, '#035950c5')
  sky.addColorStop(1, '#00e9a8')
  c.fillStyle = sky
  c.fillRect(-r, -r, r * 2, r * 2)
  c.restore()
  orbit(c, 0, 0, r + 1.3, 1, gold, 2.7)
  orbit(c, 0, 0, r + 1, 1, light, 1.4)
  orbit(c, 0, 0, r * 1.39, .24, '#ffd372', 1.5, -.45)
  sparkle(c, -r * .54, -r * .65, r * .56)
  c.restore()
}

function wheel(c: Pen, t: number, radius: number, n: number) {
  c.save()
  c.rotate(t)
  const rim = c.createLinearGradient(-radius, 0, radius, 0)
  for (const [i, color] of ['#b37515', '#ffffcc', '#d38c27', '#fff8ac', '#9a671b'].entries()) {
    rim.addColorStop(i / 4, color)
  }
  orbit(c, 0, 0, radius, 1, '#047866a8', 9)
  orbit(c, 0, 0, radius + 6, 1, '#eca644', 1.6)
  orbit(c, 0, 0, radius - 6, 1, light)
  c.beginPath()
  const arc = tau / n
  for (let i = 0; i < n; i++) {
    c.moveTo(radius + 10, 0)
    c.lineTo(radius + 16, 4)
    c.lineTo(radius + 26, 0)
    c.lineTo(radius + 16, -4)
    c.closePath()
    c.moveTo(radius - 2, 0)
    c.quadraticCurveTo(radius * .52, radius * arc * .45, radius * Math.cos(arc) - 2, radius * Math.sin(arc))
    for (let j = 0; j < 7; j++) {
      c.moveTo(radius - 4, 0)
      c.lineTo(radius + (j ? 2 : 7), 0)
      c.rotate(arc / 7)
    }
  }
  stroke(c, rim, 1.65)
  c.restore()
}

export function cosmos(c: Pen, t: number, origin: number, single = false) {
  const grow = out(t * 2.65)
  const turn = origin + t * 2.4 + grow * .72
  wash(c, 0, 0, 330 * grow, '#003d41f5')
  rays(c, t, 312 * grow, turn * .26)
  wash(c, 0, 0, 165, '#00d291ba')
  c.save()
  c.scale(grow, grow)
  wheel(c, turn, 189, 12)
  wheel(c, -turn * 1.3, 99, 9)
  for (let i = 0; i < 3; i++) {
    const a = turn * .54 + i * tau / 3
    orbit(c, 0, 0, 225, .46, '#04795f9c', 4, a)
    orbit(c, 0, 0, 225, .46, '#fff7ad', 1.3, a)
  }
  for (let i = 0; i < 12; i++) {
    const a = turn + tau * i / 12
    const x = Math.cos(a)
    const y = Math.sin(a)
    leaf(c, 73 * x, 73 * y, a + .38, 83, i % 2 === 0)
    if (i % 2 === 0) {
      c.save()
      c.rotate(a)
      for (let j = 0; j < 4; j++) {
        c.beginPath()
        c.moveTo(138, 0)
        c.quadraticCurveTo(256, 42 - j * 8, 221 + j * 7, -84 + 14 * Math.sin(i + t * 5))
        stroke(c, j % 2 ? '#009473ac' : '#ffcc6acc', j ? 1 : 3)
      }
      comet(c, 231, -84 + 14 * Math.sin(i + t * 5), .68)
      c.restore()
    }
    const appear = out((t - i * .021) * 6.2)
    world(c, 189 * x, 189 * y, (i % 2 ? 19 : 31) * appear, i)
  }
  if (single) world(c, 0, 0, 72, 2)
  else insignia(c, 0, 0, 1.06)
  c.restore()
  sparkle(c, 0, 0, 48 * (1 - grow) + 12)
  sparks(c, t, grow * 273, 95, 1.32)
}

function bolt(c: Pen, x: number, y: number, dx: number, dy: number, seed: number, width: number) {
  c.beginPath()
  c.moveTo(x, y)
  for (let i = 1; i <= 24; i++) {
    const t = i / 24
    const jitter = Math.sin(t * Math.PI) * (noise(seed + i) - .5) * width * .16
    const px = x + dx * t - dy * jitter
    const py = y + dy * t + dx * jitter
    c.lineTo(px, py)
    if (i % 6 === 0) {
      c.lineTo(px + dy * jitter * 2.4, py + dy * .06)
      c.lineTo(px + dy * jitter * 2, py + dy * .08)
      c.lineTo(px + dy * jitter * 3, py + dy * .21)
      c.moveTo(px, py)
    }
  }
  stroke(c, '#4048a744', width * 8)
  stroke(c, '#658eff9e', width * 4)
  stroke(c, '#c9f6ff', width * 1.8)
  stroke(c, '#ffffff', width * .86)
}

const bark = new Path2D('M-96 128C-27 115 -11 94 -23 67Q-44 27 0 -15L-35 -49L9 -29L23 -58Q24 -26 69 -41C-6 -6 6 15 22 58C38 94 -24 111 107 132Q45 128 16 123L41 142Q-17 120 -82 142L-50 126Z')

function willow(c: Pen, phase: number, t: number) {
  const grain = c.createLinearGradient(-28, 15, 32, -1)
  for (const [i, color] of ['#082539', '#11664b', '#1b3d2c', '#c1923c', '#072f36'].entries()) {
    grain.addColorStop(i / 4, color)
  }
  for (let i = 0; i < 6; i++) {
    const r = 35 + ((i / 6 + t) % 1) * 195
    orbit(c, 0, 136, r, .153, i % 2 ? '#1f9488c4' : '#fed57d', 2)
  }
  c.fillStyle = grain
  c.fill(bark)
  stroke(c, '#edba63', 2, bark)
  for (let j = 0; j < 14; j++) {
    const x = (noise(j + 44) - .5) * 34
    const z = j % 2 ? 1 : -1
    c.beginPath()
    c.moveTo((22 + noise(j) * 101) * z, 132 + 13 * noise(j - 7))
    c.bezierCurveTo(x - 37, 100, x + 29, 66, x - 3, 26)
    c.quadraticCurveTo(x - 21, -7, 13 + 38 * z * noise(j), -39)
    stroke(c, '#003c3f', 3 + noise(j) * 3)
    stroke(c, j % 3 ? '#e9b453' : mint, 1.2)
  }
  for (let j = 0; j < 17; j++) {
    const side = j % 2 ? 1 : -1
    const x = side * (201 - j * 11 + 9 * noise(j))
    const y = -69 - j * 6.3 - 42 * noise(2 + j)
    const twig = 16 + 22 * noise(j - 30)
    const endX = x + side * twig
    const endY = y - 7 + 17 * noise(j + 17)
    const grow = out((phase - noise(j) * .19 - Math.abs(x) * .001) * 1.7)
    const mid = -26 - noise(j + 36) * 54
    c.beginPath()
    c.moveTo(4, 17)
    c.bezierCurveTo(6, mid, .63 * x, -.1 * y, x, y)
    c.quadraticCurveTo(x + side * 13, y - 23, endX, endY)
    stroke(c, pine, 4 + 5 * noise(j))
    stroke(c, phase > .3 ? '#30845e' : '#63542a', 3)
    stroke(c, '#ffe68a', 1)
    if (!grow) continue
    wash(c, x, y, 61 * grow, '#0be8a39e')
    const sway = Math.sin(t * 8 + j) * 14
    for (let strand = 0; strand < 3; strand++) {
      const k = j * 7 + strand
      const px = endX - strand * 17 * side
      const py = endY - 9 * Math.sin(j - strand) - strand * 4
      const h = Math.min(-py + 56, 36 + 119 * noise(k))
      sprig(c, px, py, sway - 22 * grow, h, -9 - 24 * noise(k + 71), grow, 9, t, k % 8 === 0)
      for (let i = 0; i < 6; i++) {
        const angle = (i - 3) * .67
        const size = grow * (16 + noise(k + i * 81) * 33)
        leaf(c, px, py, angle + .76 + sway * .017, size, (k + i) % 11 === 0, 1.35)
      }
      if (!strand) sparkle(c, px, py, 6 + 8 * Math.sin(j + t * 7) ** 2)
    }
  }
  wash(c, 0, -14, 94 * phase, '#fff799b0')
}

export function renewal(c: Pen, t: number, seedling = false) {
  const u = out(t * 4)
  const green = out((t - .27) * 1.95)
  wash(c, 0, 0, 327 * u, green < .18 ? '#2e327bde' : '#055045db')
  rays(c, t, 286 * green, -t)
  if (t < .53) {
    const flash = Math.floor(t * 16)
    c.save()
    c.globalAlpha *= clamp((.53 - t) * 5)
    for (let i = -1; i <= 1; i++) bolt(c, i * 242, -330, -i * 242, 330, flash + i * 35, i ? 1.35 : 2.5)
    c.restore()
  }
  c.save()
  c.scale(u, u)
  if (seedling) {
    for (let i = 0; i < 7; i++) sprig(c, 0, 92, (i - 3) * 51, -213 + 40 * Math.abs(i - 3), -58, green, 9, t)
    orbit(c, 0, 92, 148, .16, jade, 3)
  } else willow(c, green, t)
  wash(c, 0, 0, 105, '#72ffd8c4')
  if (green > .05) {
    for (let i = 0; i < 3; i++) {
      orbit(c, 0, 80 - i * 39, 175 * green, .21, i % 2 ? mint : light, 1.45, -.18)
      const a = i * Math.PI - 14 * t
      comet(c, Math.cos(a) * 175 * green, 80 - i * 39 + 36 * Math.sin(a) - 32 * Math.cos(a), 1.15)
    }
  }
  c.restore()
  sparkle(c, 0, 0, 38 + 100 * Math.exp(-(((t - .27) * 16) ** 2)))
  sparks(c, t, 257 * u, 100, -1.55)
}

export function chains(c: Pen, t: number) {
  const rise = out(t * 3)
  const shatter = clamp((t - .54) * 2.25)
  wash(c, 0, 0, 350 * rise, '#003931fc')
  c.save()
  c.scale(rise, rise)
  rays(c, t, 323, -t * .51, true)
  wheel(c, t, 128, 8)
  for (let i = 0; i < 4; i++) {
    orbit(c, 0, 0, 190 + shatter * 105, .43, '#ffcd6eba', 1.9, t * 2.3 + i * tau / 8)
  }
  for (let i = 0; i < 8; i++) {
    c.save()
    c.rotate(tau * i / 8 + .15 + rise * .24 - shatter * .48)
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(129, -67, 296, 10)
    stroke(c, '#ffeb895c', 9)
    sprig(c, 70, -12, 96, -21, 47, rise, 5, t)
    for (let j = 0; j < 13; j++) {
      const k = (j + t * 6) % 13
      const x = 38 + k * 11 + k * k * .78
      const y = -Math.sin(x / 303 * Math.PI) * 31
      const scatter = noise(j + 17 * i) - .5
      c.save()
      c.translate(x + shatter ** 2 * 151, y + scatter * 229 * shatter)
      c.rotate(-.29 * Math.cos(x / 303 * Math.PI) + scatter * shatter * 12)
      const size = .68 + k * .088
      c.scale(size, size * (j % 2 ? .32 : 1))
      c.beginPath()
      c.roundRect(-12, -6, 24, 12, 6)
      stroke(c, '#794016', 6)
      stroke(c, '#e5a335', 4.4)
      stroke(c, light, 1.55)
      if (j % 4 === 0) comet(c, 9, 0, .65)
      c.restore()
    }
    c.restore()
  }
  wash(c, 0, 0, 122, '#ffb437')
  insignia(c, 0, 0, 1.12 + shatter * .64)
  sparkle(c, 0, 0, 15 + 195 * Math.exp(-(((t - .54) * 23) ** 2)))
  c.restore()
  sparks(c, t, 295 * rise, 84)
}
