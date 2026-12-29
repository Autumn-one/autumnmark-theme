import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { at, cinnabar, dot, glow, gold, jade, leaf, light, pearl, ring, ripple, star } from './ink'

function heading(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number) {
  if (w < 42 || h < 24 || y >= innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [24, 4])
  c.clip()
  const s = Math.min(w * .3, h)
  const t = slot + time
  const pulse = .5 + .5 * Math.sin(t * 1.8)
  const u = (t * .22) % 1
  if (slot === 1) {
    ripple(c, .24 * w, h - .066 * s, s * .37, u)
    ripple(c, .32 * w, h - .092 * s, s * .24, (u + .45) % 1)
  } else if (slot === 2) {
    const beam = c.createLinearGradient(0, 0, 0, h)
    beam.addColorStop(0, '#fff1a487')
    beam.addColorStop(.66, '#f7ac391c')
    beam.addColorStop(1, '#ed772500')
    for (let i = 0; i < 5; i++) {
      const dx = w * .48 + s * (.3 * noise(i) + pulse * .07)
      c.fillStyle = beam
      c.beginPath()
      c.moveTo(dx, 0)
      c.lineTo(dx + s * .044, 0)
      c.lineTo(dx - s * .43, h)
      c.lineTo(dx - s * .66, h)
      c.fill()
    }
  } else if (slot === 3) {
    at(c, .99 * w, .92 * h, s * .0022, t * .15, () => {
      ring(c, 95, '#ffdaa37c', 1.4)
      for (let i = 0; i < 24; i++) {
        c.rotate(tau / 24)
        ring(c, 88, '#ffc26e99', 2, .04, .18)
        dot(c, 0, -95, 3.8, gold)
        star(c, 0, -95, 3)
      }
    })
  } else if (slot === 4) {
    at(c, .96 * w, -.08 * h, 1, 0, () => {
      for (let i = 0; i < 4; i++) {
        const radius = s * (.36 + i * .084)
        ring(c, radius, '#ffe6ac8a', 1.1, 1.64 + .19 * Math.sin(t + i), 1.46)
        star(c, radius * Math.cos(2.2 + pulse), radius * Math.sin(2.2 + pulse), 4 + i)
      }
    })
  } else if (slot === 5) {
    for (let i = 0; i < 9; i++) {
      const p = (u + i / 9) % 1
      leaf(c, w * (.8 + .22 * p), h * noise(i + 28) - 11 * p, s * .062, 5 * p + i, i % 2 ? gold : cinnabar)
    }
  }
  for (let i = 0; i < 26; i++) {
    const f = (noise(i) + t * (.046 + noise(i + 39) * .07)) % 1
    const px = w * (i % 2 ? .42 + .17 * noise(i + 5) : .92 + .08 * noise(i + 6)) + 6 * Math.sin(f * 8 + i)
    const py = h * (slot === 6 || slot === 1 ? f : 1 - f)
    const r = 2.4 + Math.cos(i + t * 2) * 1.6
    if (slot === 6) dot(c, px, py, .66 * r, '#fffdf6cf')
    else if (slot === 1 && i % 5 === 1) leaf(c, px, py, s * .042, i + f * 4)
    else {
      glow(c, px, py, 1.8 * r, slot === 3 ? '#f33b6e' : '#ffb144')
      star(c, px, py, r, light)
    }
  }
  c.restore()
}

function margin(c: Pen, t: number) {
  for (let i = 0; i < 25; i++) {
    const u = (noise(i + 17) + t * (.014 + noise(i) * .032)) % 1
    const edge = innerWidth * (.012 + .076 * noise(i + 33))
    const x = (i % 2 ? innerWidth - edge : edge) + 11 * Math.sin(i + 8 * u)
    const y = u * innerHeight
    c.globalAlpha = Math.sin(u * Math.PI) * .36
    if (i % 4 === 0) leaf(c, x, y, 11, t * .78 + i)
    else if (i % 3 === 0) pearl(c, x, y, 2.1, jade)
    else star(c, x, y, 3.2 + Math.sin(i + t) * 1.8, gold)
  }
}

export function atmosphere() {
  const behind = api.layer === 'background'
  const gentle = api.settings.themeMotion !== 'full'
  const canvas = document.createElement('canvas')
  const pen = canvas.getContext('2d')
  if (!pen) return
  const c: Pen = pen
  canvas.className = behind ? 'am-air' : 'theme-motion-scene'
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  document.body.append(canvas)
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = 0
  let time = 0
  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (now - last < (gentle || behind ? 49 : 32)) return
    time += Math.min(85, now - last) / 1000
    last = now
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (behind) margin(c, time)
    else {
      c.globalAlpha = gentle ? .49 : .87
      for (const h of headings) heading(c, h, time)
    }
  }
  function update() {
    const paused = !active || document.hidden || api.settings.themeMotion === 'off' || (api.settings.themeMotionReduce && reduced.matches)
    if (paused || (!behind && !headings.length)) {
      cancelAnimationFrame(frame)
      frame = 0
      c.clearRect(0, 0, innerWidth, innerHeight)
    } else if (!frame) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.7, Math.sqrt(1750000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = Math.round(innerWidth * ratio)
    canvas.height = Math.round(innerHeight * ratio)
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  resize()
  window.addEventListener('resize', resize)
  reduced.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
  api.listen(message => {
    if (message.type === 'active') active = message.value === true
    else if (message.type === 'layout') headings = message.value.headings
    else return
    update()
  })
}
