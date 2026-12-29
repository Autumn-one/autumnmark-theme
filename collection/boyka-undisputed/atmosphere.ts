import { api, type Heading, noise, type Pen, reduced } from './api'
import { flash, glow, gold, ice, scarlet, white } from './impact'

function ringside(c: Pen, slot: number, w: number, h: number, time: number) {
  const full = api.settings.themeMotion === 'full'
  const color = [scarlet, ice, scarlet, gold, white][slot - 1] ?? gold
  c.save()
  c.beginPath()
  c.rect(0, 0, w * .59, h)
  c.clip()
  for (let i = 0; i < (full ? 28 : 12); i++) {
    const f = (time * (.12 + .1 * noise(i)) + noise(17 + i)) % 1
    const x = w * (.019 + .48 * noise(i + 57) + .045 * f)
    const y = h * (slot === 2 ? f : 1 - f)
    c.globalAlpha = .82 * Math.sin(Math.PI * f)
    if (slot === 3) {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + 4 * f, y - f * 15)
      c.strokeStyle = color
      c.lineWidth = 1
      c.stroke()
    } else {
      glow(c, x, y, (slot === 4 ? 7 : 4) * noise(i + 24) + 1, color)
    }
  }
  const phase = time * .17 % 1
  c.globalAlpha = Math.sin(phase * Math.PI)
  flash(c, w * (.02 + phase * .5), h - 2, 12, color)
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
      const count = api.settings.themeMotion === 'full' ? 27 : 11
      for (let i = 0; i < count; i++) {
        const f = (time * .06 + noise(i + 1)) % 1
        const edge = 42 * noise(i + 37) + 13 * Math.sin(f * 9 + i)
        const x = i % 2 ? edge : innerWidth - edge
        const y = innerHeight * (1 - f)
        pen.globalAlpha = (.33 + .24 * noise(i + 12)) * Math.sin(f * Math.PI)
        glow(pen, x, y, 1.6 + 4 * noise(i + 6), i % 2 ? scarlet : ice)
      }
      pen.restore()
      return
    }
    for (const { art: [x, y, w, h], slot } of headings) {
      if (!w || !h || y + h < 0 || y > innerHeight) continue
      pen.save()
      pen.translate(x, y)
      ringside(pen, slot, w, h, time)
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
    const run = active && visible && api.settings.themeMotion !== 'off' && !document.hidden && !(api.settings.themeMotionReduce && reduced.matches)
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
