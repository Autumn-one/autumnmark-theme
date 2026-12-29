import { api, type Heading, noise, type Pen, reduced } from './api'
import { crystal, feather, flare, gold, lilac, line, setting, star } from './jewels'

function glints(c: Pen, slot: number, w: number, h: number, time: number) {
  const full = api.settings.themeMotion === 'full'
  const count = full ? 12 : 6
  c.save()
  c.beginPath()
  c.roundRect(0, 0, w, h, [4, 22])
  c.clip()
  for (let i = 0; i < count; i++) {
    const f = (time * .093 + noise(i + slot * 13)) % 1
    const x = w * (.06 + .53 * f)
    const y = h * (.86 + .062 * Math.sin(f * 8 + i) - .39 * f ** 4)
    c.globalAlpha = .83 * Math.sin(Math.PI * f)
    const r = h * .018 + 3 * noise(i + 31)
    if (slot === 3) crystal(c, x, y, r * 1.5, f * 7, f * 2)
    else if (slot === 4 || slot === 1 && i % 3 === 0) feather(c, x, y, r * 2.5, f * 7, slot === 4)
    else flare(c, x, y, r, slot === 2 ? '#74bced' : gold)
  }
  const wave = (time * .132) % 1
  c.globalAlpha = .72 * Math.sin(Math.PI * wave)
  const x = w * (.04 + wave * .49)
  const y = h * .955
  c.beginPath()
  c.moveTo(x - w * .12, y)
  c.lineTo(x, y)
  line(c, '#ffdf9a', 1)
  flare(c, x, y, 7)
  c.restore()
}

export function atmosphere() {
  const background = api.layer === 'background'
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
    if (background) {
      pen.save()
      pen.globalAlpha = .128
      pen.translate(innerWidth + 31, innerHeight - 24)
      setting(pen, 147, time * .04, 10)
      pen.restore()
      pen.save()
      for (let i = 0; i < 19; i++) {
        const q = (time * .036 + noise(i)) % 1
        const edge = 37 * noise(i + 37) + 16 * Math.sin(q * 8 + i)
        const x = i % 2 ? edge : innerWidth - edge
        const y = innerHeight * q
        pen.globalAlpha = .46 * Math.sin(q * Math.PI)
        if (i % 3) feather(pen, x, y, 11 + noise(i + 9) * 13, q * 6 + i, i % 2 === 0)
        else star(pen, x, y, 6, lilac, time * .28)
      }
      pen.restore()
      return
    }
    for (const { art: [x, y, w, h], slot } of headings) {
      if (!w || !h || y + h < 0 || y > innerHeight) continue
      pen.save()
      pen.translate(x, y)
      glints(pen, slot, w, h, time)
      pen.restore()
    }
  }

  function tick(time: number) {
    frame = requestAnimationFrame(tick)
    if (time - last < 49 || !c) return
    last = time
    paint(c, time / 1000)
  }

  function sync() {
    if (!c) return
    const visible = background || headings.some(({ art: [, y, , h] }) => y < innerHeight && y + h > 0)
    const run = active && visible && !document.hidden && !(api.settings.themeMotionReduce && reduced.matches)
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
