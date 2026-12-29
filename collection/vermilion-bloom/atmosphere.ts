import { api, type Heading, noise, type Pen, reduced } from './api'
import { lantern } from './city'
import { butterfly } from './grove'
import { flare, flower, glow, petal, star } from './paint'

// Heading effects stay in the border bands. The title and the portrait share the still background.
function edge(c: Pen, w: number, h: number, slot: number, seconds: number) {
  const scale = Math.min(w / 720, h / 238)
  const count = api.settings.themeMotion === 'gentle' ? 9 : 19
  for (let i = 0; i < count; i++) {
    const u = (seconds * (.059 + .048 * noise(i + 7)) + noise(i + 3)) % 1
    const x = w * (i % 3 === 0 ? .03 + noise(i) * .45 : .84 + noise(i) * .14)
    const y = h * (i % 3 ? u : .75 + u * .26)
    c.globalAlpha = Math.sin(u * Math.PI) * .82
    const drift = 15 * Math.sin(u * 5 + i) * scale
    if (slot === 2) petal(c, x + drift, y, (9 + i % 7) * scale, i + u * 6, Math.sin(i + u * 5))
    else if (slot === 4 && i % 3 === 1) lantern(c, x + drift, h - y, .39 * scale, .17 * Math.sin(u * 3))
    else if (slot === 3) {
      c.save()
      c.translate(x + drift, h - y)
      c.rotate(.42)
      c.scale(1, 2.2)
      glow(c, 0, 0, 6 * scale)
      star(c, 0, 0, 5 * scale)
      c.restore()
    } else flare(c, x, y, scale * (4 + 4 * Math.sin(i + seconds * 1.7)))
  }
  if (slot === 5) {
    c.globalAlpha = .91
    butterfly(c, w * (.92 + .04 * Math.sin(seconds)), h * (.53 + .23 * Math.cos(seconds * 1.2)),
      .26 * scale, Math.sin(seconds), seconds * 7.1)
  }
}

function margin(c: Pen, seconds: number) {
  const band = Math.min(innerWidth * .061, 67)
  c.save()
  c.globalAlpha = .081
  flower(c, innerWidth - 8, innerHeight, 137, -.5)
  flower(c, 0, innerHeight * .21, 61, .13)
  c.restore()
  for (let i = 0; i < 19; i++) {
    const u = (seconds * (.026 + noise(i + 5) * .025) + noise(i + 18)) % 1
    const d = band * (.26 + .51 * noise(i + 6) + .24 * Math.sin(i + 9 * u))
    const x = i % 2 ? d : innerWidth - d
    c.globalAlpha = .47 * Math.sin(u * Math.PI)
    if (i % 4) petal(c, x, innerHeight * u, 9 + noise(i + 3) * 13, i + u * 5, Math.cos(u * 8 + i))
    else flare(c, x, innerHeight * (1 - u), 5 + 4 * Math.sin(i + seconds))
  }
}

export function atmosphere() {
  const background = api.layer === 'background'
  const root = document.createElement('div')
  root.className = 'theme-motion-scene'
  const canvas = document.createElement('canvas')
  canvas.className = background ? 'am-air' : 'am-title-fx'
  canvas.style.cssText = 'display:block;width:100vw;height:100vh'
  root.append(canvas)
  document.body.append(root)
  const c = canvas.getContext('2d')
  if (!c) return
  let active = true
  let headings: Heading[] = []
  let frame = 0
  let last = -Infinity

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    if (now - last < 42) return
    last = now
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (background) {
      margin(c, now * .001)
      return
    }
    for (const { art: [x, y, w, h], slot } of headings) {
      if (!w || !h || y + h < 0 || y > innerHeight) continue
      c.save()
      c.translate(x, y)
      c.beginPath()
      c.roundRect(0, 0, w, h, [3, 14])
      c.clip()
      edge(c, w, h, slot, now * .001)
      c.restore()
    }
  }
  const sync = () => {
    const visible = background || headings.some(({ art: [, y, , h] }) => y < innerHeight && y + h > 0)
    const play = active && visible && !document.hidden && !(api.settings.themeMotionReduce && reduced.matches)
    if (play && !frame) frame = requestAnimationFrame(tick)
    if (!play && frame) {
      cancelAnimationFrame(frame)
      frame = 0
      c.clearRect(0, 0, innerWidth, innerHeight)
    }
  }
  const resize = () => {
    const scale = Math.min(devicePixelRatio, 1.6, Math.sqrt(1760000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = Math.ceil(innerWidth * scale)
    canvas.height = Math.ceil(innerHeight * scale)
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
    } else if (type === 'active') active = value === true
    sync()
  })
}
