import { api, type Heading, type Pen, reduced } from './api'
import { glow, gold, ice, ink, seed, star, turn, violet } from '../../src/themeInteraction/ten-crowns/light'
import { blade, coronation, world } from './signs'

function glints(c: Pen, slot: number, w: number, h: number, time: number) {
  const count = api.settings.themeMotion === 'full' ? 14 : 7
  c.save()
  c.beginPath()
  c.roundRect(0, 0, w, h, [3, 23])
  c.clip()
  if (slot === 4) {
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      for (let j = 0; j <= 64; j++) {
        const f = j / 64
        c.lineTo(w * f * .58, h * (.82 - .27 * f + .065 * Math.sin(f * 8 + time + i * .92)))
      }
      ink(c, ['#6da3e076', '#b08ae685', '#ffcf7c98'][i], 1.6)
    }
  }
  for (let i = 0; i < count; i++) {
    const f = (time * .088 + seed(i + slot * 12)) % 1
    const x = w * (.04 + .51 * f)
    const y = h * (.85 + .048 * Math.sin(f * 8 + i) - .5 * f ** 4)
    c.globalAlpha = .83 * Math.sin(Math.PI * f)
    const size = h * .018 + 3 * seed(i + 31)
    if (slot === 3) {
      if (i % 3) blade(c, x, y, f * 6 + i, size * 1.2, i % 2 === 0)
      else world(c, x, y, size, f * turn)
    } else if (slot === 5) {
      glow(c, x, y, 23, gold, 1, 2)
      star(c, x, y, size, gold)
    } else if (slot === 2) {
      c.beginPath()
      c.moveTo(x - size, y)
      c.quadraticCurveTo(x, y + size * 2, x + size, y)
      ink(c, '#4086b7', 1.2)
    } else star(c, x, y, size, slot === 4 ? violet : gold)
  }
  const f = (time * .088) % 1
  c.globalAlpha = .9 * Math.sin(Math.PI * f)
  const x = w * (.05 + f * .48)
  glow(c, x, h - 6, w * .16, gold, 1, 4)
  star(c, x, h - 6, 9, ice)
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
      coronation(pen, 171, time * .047, 10)
      pen.restore()
      pen.save()
      for (let i = 0; i < 19; i++) {
        const q = (time * .036 + seed(i)) % 1
        const edge = 37 * seed(i + 37) + 16 * Math.sin(q * 8 + i)
        const x = i % 2 ? edge : innerWidth - edge
        const y = innerHeight * q
        pen.globalAlpha = .46 * Math.sin(q * Math.PI)
        if (i % 3) blade(pen, x, y, q * 6 + i, 5 + seed(i + 9) * 7, i % 2 === 0)
        else star(pen, x, y, 7, gold)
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
    if (time - last < 54 || !c) return
    last = time
    paint(c, time / 1000)
  }

  function sync() {
    if (!c) return
    const visible = background || headings.some(({ art: [, y, , h] }) => y < innerHeight && y + h > 0)
    const run = active && api.settings.themeMotion !== 'off' && visible && !document.hidden && !(api.settings.themeMotionReduce && reduced.matches)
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
    if (type === 'active' || type === 'layout') sync()
  })
}
