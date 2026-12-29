import { clamp, ease, noise, tau, type Pen } from './api'
import { aqua, gold, iris, jade, line, loop, mist, pearl, pulse, ripples, spray, star, stroke, sword, tint } from './ink'

// Width follows the crest. Alternating highlights and foam share its contour as it unfurls.
export function breaker(c: Pen, turn: number, radius: number, width: number, span: number, violet = false) {
  if (span < .03 || radius < .1) return
  c.save()
  c.rotate(turn)
  const n = Math.ceil(18 * span)
  const crest: number[] = []
  const body: number[] = []
  const edge: number[] = []
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const bulge = Math.sin(Math.PI * u ** 2) ** .88
    const widthAt = width * (bulge + .1 * Math.sin(u * Math.PI))
    const r = radius * (.52 + .55 * u)
    const a = span * (u - 1)
    edge.push((r + widthAt * (.42 + .16 * noise(i))) * Math.cos(a), (r + widthAt * .46) * Math.sin(a))
    body.push((r - widthAt * .58) * Math.cos(a), (r - widthAt * .58) * Math.sin(a))
    crest.push((r + widthAt * .3) * Math.cos(a), (r + widthAt * .3) * Math.sin(a))
  }
  const dye = c.createRadialGradient(0, 0, .35 * radius, 0, 0, radius + width * .47)
  dye.addColorStop(0, violet ? '#8954d000' : '#23bec100')
  dye.addColorStop(.54, violet ? '#4f229bb5' : '#12698fb0')
  dye.addColorStop(.79, violet ? '#985aed' : '#18adbe')
  dye.addColorStop(.95, violet ? mist : aqua)
  dye.addColorStop(1, pearl)
  c.beginPath()
  for (let i = 0; i < edge.length; i += 2) c.lineTo(edge[i], edge[i + 1])
  for (let i = body.length - 2; i >= 0; i -= 2) c.lineTo(body[i], body[i + 1])
  c.closePath()
  c.fillStyle = dye
  c.fill()
  stroke(c, violet ? iris : jade, .48)
  for (let band = 0; band < 5; band++) {
    c.beginPath()
    for (let i = 0; i < crest.length; i += 2) {
      const p = .97 - .223 * band + .09 * Math.sin(i * .24 + band)
      c.lineTo(body[i] + p * (crest[i] - body[i]), body[i + 1] + p * (crest[i + 1] - body[i + 1]))
    }
    stroke(c, [pearl, '#ffffff88', '#ffffffe6', gold, '#ffffff90'][band], band === 0 ? 1.07 : .46)
  }
  for (let j = 0; j < width * 1.6; j++) {
    const i = 2 * Math.floor(n * (.36 + .64 * noise(j + 7)))
    const s = noise(j + 1)
    c.beginPath()
    c.arc(edge[i] + (noise(j + 3) - .36) * width * .62, edge[i + 1] - s * width * .48, .25 + s * .77, 0, tau)
    c.fillStyle = j % 3 ? pearl : violet ? iris : jade
    c.fill()
  }
  star(c, radius * 1.07, 0, width * .55, pearl)
  c.restore()
}

export function arcCut(c: Pen, x: number, y: number, size: number, turn: number, t: number, color = iris) {
  const head = ease(2.5 * t)
  const tail = ease((t - .26) * 1.37)
  if (head <= tail) return
  c.save()
  c.translate(x, y)
  c.rotate(turn)
  c.scale(size / 100, size / 100)
  const point = (k: number) => ({ x: (k * 2 - 1) * 102, y: 21 - 96 * k * (1 - k) })
  for (const [j, w] of [10, 4.1, 1.32, .58].entries()) {
    c.beginPath()
    for (let i = 0; i <= 40; i++) {
      const p = point(tail + i / 40 * (head - tail))
      c.lineTo(p.x, p.y + (j === 3 ? 7 * Math.sin(i / 40 * Math.PI) : 0))
    }
    stroke(c, [color + '38', color, '#ffffff', gold][j], w * Math.sqrt(head - tail))
  }
  const p = point(head)
  star(c, p.x, p.y, 16 * pulse(head - tail), gold)
  c.restore()
}

function surge(c: Pen, t: number) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.rotate(-.24)
  const extent = 135 * ease(t * 1.6)
  const breadth = 39 * pulse(t)
  const veil = c.createLinearGradient(0, -breadth, 0, breadth)
  veil.addColorStop(0, '#138db000')
  veil.addColorStop(.29, '#17b5cc93')
  veil.addColorStop(.5, '#e6ffff')
  veil.addColorStop(.74, '#7b59dd89')
  veil.addColorStop(1, '#834bbb00')
  c.fillStyle = veil
  c.fillRect(-extent, -breadth, 2 * extent, 2 * breadth)
  for (let i = 0; i < 24; i++) {
    const band = (noise(i) - .5) * 2
    c.beginPath()
    for (let j = 0; j <= 36; j++) {
      const u = j / 36
      const y = band * (.47 + .31 * Math.sin(7 * u + i - t * 11) + .24 * Math.cos(19 * u - t * 17))
      c.lineTo((u * 2 - 1) * extent, y * breadth)
    }
    stroke(c, [pearl, '#fffdf399', '#1e9dcabb', '#6632ab99', '#f1be60be'][i % 5], .3 + .46 * noise(i + 1))
    const x = ((t * 1.3 + noise(i + 9)) % 1 * 2 - 1) * extent
    star(c, x, band * breadth, pulse(t) * (1 + 4 * noise(i + 7)), i % 2 ? gold : pearl)
  }
  c.restore()
}

export function eastward(c: Pen, t: number, start: number) {
  const open = ease(t / .38)
  const breakOut = ease((t - .63) / .37)
  const spin = start + (t * 1.07 + open * .53 + breakOut * .36) * tau
  c.save()
  c.scale(.32 + .68 * open, .32 + .68 * open)
  c.globalAlpha *= 1 - breakOut * .82
  tint(c, 0, 0, 125, '#5dc4e7')
  tint(c, 0, 0, 74, '#f5fcff')
  for (let i = 0; i < 3; i++) {
    const a = spin + i * tau / 3
    breaker(c, a, 88 + 22 * breakOut, 26, 2.48 * open)
    breaker(c, a + .57, 58, 13, 2.56 * open, true)
    breaker(c, a - .49, 34, 8, 2.25 * open)
  }
  for (let i = 0; i < 10; i++) {
    const a = spin * .74 + tau * i / 10
    const k = ease((t - i * .017) * 4.4)
    const r = 68 * k + 61 * breakOut
    sword(c, r * Math.cos(a), r * Math.sin(a), 48 * k, a + (1 - breakOut) * 1.11)
  }
  for (let i = 0; i < 76; i++) {
    const a = spin * (.6 + .44 * noise(i)) + tau * noise(i + 3)
    const r = 101 + 25 * noise(i + 2) - 5 * Math.sin(a * 3)
    star(c, r * Math.cos(a), r * Math.sin(a), (1.1 + 2.7 * noise(i + 17)) * pulse(t), i % 3 ? gold : jade, a)
  }
  c.restore()
  const strike = clamp((t - .57) / .43)
  surge(c, strike)
  const x = 197 * strike ** 2
  const y = -x * .27
  const reveal = ease((t - .22) * 4.7)
  const angle = -1.02 + .78 * ease(strike * 2)
  tint(c, x, y, 47 * reveal, '#fdfaff')
  sword(c, x, y, (91 + 52 * reveal) * reveal, angle, true)
  star(c, x - 25 * Math.cos(angle), y - 25 * Math.sin(angle), 19 * pulse(t), gold, spin)
  arcCut(c, 0, 0, 138, -.23, strike, jade)
  spray(c, strike, 86, 122, 99)
}

export function crown(c: Pen, x: number, y: number, radius: number, tilt: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.scale(radius / 100, radius * tilt / 100)
  c.rotate(angle)
  const band = c.createRadialGradient(0, 0, 68, 0, 0, 108)
  band.addColorStop(0, '#6d289400')
  band.addColorStop(.38, '#582783cc')
  band.addColorStop(.65, '#351458f7')
  band.addColorStop(.92, '#a869ed86')
  band.addColorStop(1, '#bb87d400')
  c.fillStyle = band
  c.fillRect(-110, -110, 220, 220)
  for (const r of [78, 82, 98, 101]) loop(c, 0, 0, r, r, '#f3be68', r === 98 ? 1.8 : .68)
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    c.beginPath()
    c.moveTo(87, -23)
    c.bezierCurveTo(105, -4, 74, -15, 93, 0)
    c.bezierCurveTo(74, 15, 105, 4, 87, 23)
    stroke(c, '#ffdf95', 1.15)
    star(c, 92, 0, 6.8, pearl)
    line(c, 63, 0, 83, 0, '#ffdb89', 1.2)
    for (let j = -3; j <= 3; j++) {
      line(c, 100 - j * j * .26, j * 6.4, 105 - j * j * .26, j * 6.7, iris, .97)
    }
  }
  c.restore()
}

// The upper seal descends onto the lower one. Each blade bows as the pressure reaches it.
export function dominion(c: Pen, t: number, origin: number) {
  const open = ease(t * 4.6)
  const fall = clamp((t - .26) * 2.52) ** 2
  const impact = clamp((t - .655) * 2.9)
  const spin = origin - (open * .57 + t * .63) * tau
  const roof = -76 + 104 * fall
  c.save()
  c.scale(.28 + open * .72, .28 + open * .72)
  tint(c, 0, 0, 136, '#6a2da0')
  const rays = c.createLinearGradient(0, roof - 5, 0, 65)
  rays.addColorStop(0, '#3f1550bd')
  rays.addColorStop(.4, '#c477f964')
  rays.addColorStop(1, '#ffd28d00')
  for (let i = 0; i < 28; i++) {
    const a = spin + i * tau / 28
    const x = 90 * Math.cos(a)
    const y = 26 * Math.sin(a)
    c.fillStyle = rays
    c.fillRect(x - 2.3, roof + y, 4.6, 47 - roof)
    line(c, x, roof + y, x, 47 + y, i % 4 ? '#eec2ff6b' : '#ffe9b7', .66)
  }
  crown(c, 0, 47, 111 + 20 * impact, .36, spin)
  for (let i = 0; i < 12; i++) {
    const a = origin - tau * i / 12 - .6 * open
    const bow = ease((t - .32 - i * .014) * 4.3)
    const x = Math.cos(a) * (85 - 33 * bow)
    const y = Math.sin(a) * 28 + 37 * bow
    sword(c, x, y, 60 - 21 * bow, Math.PI / 2 + Math.cos(a) * 1.49 * bow)
  }
  crown(c, 0, roof, 96 - 13 * fall, .28, spin - t * 1.38)
  const seal = ease((t - .11) * 5)
  c.save()
  c.translate(0, -19 + 29 * fall)
  c.scale(seal, seal)
  tint(c, 0, 0, 57, '#401254')
  c.rotate(Math.PI / 4)
  for (const s of [28, 31]) {
    c.strokeStyle = '#ffe891'
    c.lineWidth = s === 28 ? 1.2 : .55
    c.strokeRect(-s, -s, s * 2, s * 2)
  }
  c.rotate(-Math.PI / 4)
  c.font = 'bold 24px STKaiti,KaiTi,serif'
  c.textAlign = 'center'
  c.fillStyle = '#fff0a7'
  c.fillText('垂', 0, -2)
  c.fillText('首', 0, 21)
  c.restore()
  if (impact > 0) {
    c.save()
    c.translate(0, 45)
    c.scale(1, .46)
    for (let i = 0; i < 24; i++) {
      c.rotate(tau / 24)
      const reach = (90 + 53 * noise(i)) * ease(impact * 2)
      const bend = 14 * pulse(impact)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(.45 * reach, bend * noise(i + 1))
      c.lineTo(.67 * reach, -bend * .4)
      c.lineTo(reach, 0)
      stroke(c, iris, 2.7 * (1 - impact) + .01)
      stroke(c, pearl, 1.36 * (1 - impact) + .01)
      star(c, reach, 0, 5 * pulse(impact), gold)
    }
    c.restore()
  }
  ripples(c, 0, 45, 145, impact, gold)
  spray(c, impact, 74, 116, 112, gold)
  c.restore()
}
