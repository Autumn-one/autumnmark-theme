import { api, type Heading, noise, type Pen, reduced } from './api'
import { feather, flare, gull, ripple } from './paint'
import { leaf } from './shore'

function edge(c: Pen, w: number, h: number, slot: number, seconds: number) {
  const scale = Math.min(w / 720, h / 238)
  const count = api.settings.themeMotion === 'gentle' ? 8 : 17
  for (let i = 0; i < count; i++) {
    const u = (seconds * (.06 + .07 * noise(i + 7)) + noise(i + 3)) % 1
    const x = w * (i % 3 ? .87 + noise(i + 5) * .12 : .02 + noise(i) * .43)
    const y = h * (i % 3 ? u : .81 + u * .19)
    const r = (4 + 4 * noise(i)) * scale
    c.globalAlpha = Math.sin(u * Math.PI) * .76
    if (slot === 2 || slot === 5) {
      leaf(c, x + 18 * scale * Math.sin(i + u * 7), y, i + u * 7, 2.1 * r, slot === 2)
    } else if (slot === 3) {
      c.save()
      c.translate(x, h - y)
      c.rotate(.52)
      c.scale(.55, 2)
      flare(c, 0, 0, r, '#ff6812')
      c.restore()
    } else if (slot === 4) {
      flare(c, x, h - y, r * 1.2, '#55baff')
    } else if (i % 3) {
      feather(c, x + 7 * Math.cos(i + u * 6), y, u * 4, r * 3)
    } else {
      flare(c, x, y, r * (1.2 + .41 * Math.sin(seconds * 3 + i)))
    }
  }
}

function margin(c: Pen, seconds: number) {
  const band = Math.min(innerWidth * .057, 72)
  c.save()
  c.globalAlpha = .09
  for (const x of [0, innerWidth]) {
    for (const r of [91, 108, 149]) ripple(c, x, x ? 0 : innerHeight, r, r, '#185960', 1.6)
  }
  for (let i = 0; i < 16; i++) {
    const u = (seconds * (.025 + .028 * noise(i + 7)) + noise(i + 2)) % 1
    const d = band * (.5 + .27 * Math.cos(u * 8 + i))
    const x = i % 2 ? d : innerWidth - d
    c.globalAlpha = .44 * Math.sin(Math.PI * u)
    if (i % 6 === 0) gull(c, x, (1 - u) * innerHeight, band * .69, i + seconds * 2.9)
    else if (i % 3) feather(c, x, u * innerHeight, i + u * 3.9, 23, i % 5 === 0)
    else flare(c, x, u * innerHeight, 6 + Math.sin(seconds + i) * 3)
  }
  c.restore()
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
    if (now - last < 49) return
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
      c.roundRect(0, 0, w, h, 3)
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
