import { api, type Heading, noise, type Pen, reduced, tau } from './api'
import { arc, blue, cyan, flash, glow, gold, line, red, star } from './light'

const colors = [cyan, red, '#14dcc2', '#ff7b49', '#ff4136']

function sky(c: Pen, slot: number, time: number, density: number) {
  const color = colors[slot - 1] ?? cyan
  for (let i = 0; i < density; i++) {
    const u = (noise(i + 3) + time * (.075 + noise(i + 2) * .12)) % 1
    const x = (i % 4 === 0 ? 274 : 123) + noise(i + 7) * (i % 4 === 0 ? 26 : 49)
    const y = u * 116 - 8
    c.globalAlpha = .85 * flash(u)
    if (slot === 3) {
      const px = x + Math.cos(5 * u + i) * 5
      glow(c, px, 100 - y, 2.8, color)
      star(c, px, 100 - y, 1.4 + noise(i) * 1.6, '#fff', -.38, .62)
    } else if (slot === 4) {
      c.save()
      c.translate(x, y)
      c.rotate(i + u * 4)
      c.beginPath()
      c.moveTo(0, 3.4)
      c.quadraticCurveTo(-3, -.6, -1.1, -3.3)
      c.lineTo(.15, -2.3)
      c.lineTo(1.44, -3.1)
      c.quadraticCurveTo(2.5, 1.7, 0, 3.4)
      c.fillStyle = red
      c.fill()
      c.restore()
    } else {
      glow(c, x, 100 - y, 4, color)
      star(c, x, 100 - y, 1.8 + 2 * noise(i + 18), '#fff', time + i)
    }
  }
  c.globalAlpha = .63
  if (slot === 1) {
    c.translate(218, 39)
    for (let i = 0; i < 3; i++) {
      const a = time * .47 + 2.09 * i
      arc(c, 66, '#fff', .66, a, .73)
      arc(c, 68, cyan, .35, a + .12, .93)
      star(c, Math.cos(a) * 66, Math.sin(a) * 66, 6, '#fff', -.3)
    }
  } else if (slot === 2 || slot === 5) {
    const q = (time * .23) % 1
    if (q > .23) return
    c.globalAlpha = .82 * flash(q / .23)
    c.beginPath()
    c.moveTo(116, 99)
    for (let i = 1; i <= 16; i++) {
      const jitter = slot === 2 ? noise(i + Math.floor(time * 5)) * 18 : 0
      c.lineTo(116 + 3.4 * i + jitter, 99 - i * 6.5)
    }
    line(c, slot === 2 ? red : gold, 1.8)
    line(c, '#fff', .65)
  }
}

function air(c: Pen, time: number, density: number) {
  c.save()
  c.translate(innerWidth + 34, innerHeight - 91)
  c.globalAlpha = .11
  for (let i = 0; i < 6; i++) {
    const start = time * .07 + i * tau / 6
    arc(c, 138, blue, 1, start, .83)
    arc(c, 149, '#5466cf', 2.1, start + .14, .07)
    star(c, 138 * Math.cos(start), 138 * Math.sin(start), 8, blue, start)
  }
  c.restore()
  for (let i = 0; i < density; i++) {
    const q = (time * .027 + noise(i)) % 1
    const x = 58 * noise(i + 12) + 17 * Math.sin(q * 8 + i)
    c.globalAlpha = .32 * flash(q)
    star(c, i % 2 ? x : innerWidth - x, innerHeight * (1 - q), 2 + 6 * noise(i + 2), i % 5 ? blue : red, q * 5 + i)
  }
}

export function atmosphere() {
  const background = api.layer === 'background'
  const full = api.settings.themeMotion === 'full'
  const root = document.createElement('div')
  root.className = 'theme-motion-scene'
  const canvas = document.createElement('canvas')
  canvas.className = background ? 'am-air' : 'am-title-fx'
  root.append(canvas)
  document.body.append(root)
  const c = canvas.getContext('2d')
  if (!c) return
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = -Infinity

  function paint(pen: Pen, time: number) {
    pen.clearRect(0, 0, innerWidth, innerHeight)
    pen.globalAlpha = 1
    if (background) {
      air(pen, time, full ? 22 : 10)
      return
    }
    for (const { art: [x, y, w, h], slot } of headings) {
      if (!w || !h || y + h < 0 || y > innerHeight) continue
      pen.save()
      pen.beginPath()
      pen.rect(x, y, w, h)
      pen.clip()
      const scale = Math.max(w / 300, h / 100)
      pen.translate(x + (w - scale * 300) * .73, y + (h - scale * 100) * .43)
      pen.scale(scale, scale)
      sky(pen, slot, time, full ? 24 : 10)
      pen.restore()
    }
  }

  function tick(time: number) {
    frame = requestAnimationFrame(tick)
    if (time - last < (full ? 40 : 65) || !c) return
    last = time
    paint(c, time / 1000)
  }

  function sync() {
    if (!c) return
    const visible = background || headings.some(({ art: [, y, , h] }) => y < innerHeight && y + h > 0)
    const enabled = api.settings.themeMotion !== 'off' && !(api.settings.themeMotionReduce && reduced.matches)
    const run = active && visible && !document.hidden && enabled
    if (run && !frame) frame = requestAnimationFrame(tick)
    if (!run && frame) {
      cancelAnimationFrame(frame)
      frame = 0
      c.clearRect(0, 0, innerWidth, innerHeight)
    }
  }

  function resize() {
    if (!c) return
    const scale = Math.min(devicePixelRatio, 1.6, Math.sqrt(1750000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = Math.ceil(innerWidth * scale)
    canvas.height = Math.ceil(innerHeight * scale)
    canvas.style.cssText = 'width:100vw;height:100vh;display:block'
    c.setTransform(scale, 0, 0, scale, 0, 0)
    sync()
  }
  resize()
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
  api.listen(({ type, value }) => {
    if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      headings = value.headings
      last = -Infinity
    }
    if (type === 'active') active = value === true
    sync()
  })
}
