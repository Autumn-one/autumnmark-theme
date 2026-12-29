import { api, type Heading, noise, type Pen, reduced, tau } from './api'
import { dial, leaf, pearl, ring, star, sun } from './ink'

function sky(c: Pen, slot: number, time: number) {
  for (let i = 0; i < 20; i++) {
    const q = (time * (.045 + noise(i + 6) * .076) + noise(i)) % 1
    const x = 234 + (i % 3 ? 121 : -188) * noise(i + 41) + 16 * Math.sin(q * 5)
    const y = 111 * (slot === 2 ? q : 1 - q)
    if (x > 189 && x < 273 && y > 12 && y < 77) continue
    c.globalAlpha = .86 * Math.sin(q * Math.PI)
    if (slot === 2 || slot === 5 && i % 3 === 1) {
      leaf(c, x, y, 7, q * 5 + i, slot === 5)
    } else {
      sun(c, x, y, 3.4, slot === 3 ? '#4dceff' : '#ffb936')
      star(c, x, y, 2 + 2 * Math.cos(time * 3 + i), pearl, time * .5 + i)
    }
  }
  c.globalAlpha = .8
  if (slot === 1) {
    const a = time * .4
    for (let i = 0; i < 3; i++) {
      const phase = a + i * tau / 3
      ring(c, 215, 34, 56, '#ffffdb', .35, phase, .95)
      star(c, 215 + 56 * Math.cos(phase), 34 + 56 * Math.sin(phase), 5, pearl, phase)
    }
  } else if (slot === 3) {
    const f = time % 5
    if (f > .8) return
    c.globalAlpha = Math.sin(f / .8 * Math.PI)
    c.beginPath()
    c.moveTo(126, 0)
    for (let i = 1; i <= 12; i++) c.lineTo(126 + i * 4 + noise(i + Math.floor(time)) * 10, i * 5)
    c.strokeStyle = '#dbffff'
    c.lineWidth = .85
    c.stroke()
  } else if (slot === 4) {
    const f = Math.pow((time % 4) / 4, 2)
    const x = 177 - 88 * f
    const y = 72 - 56 * f
    c.globalAlpha = Math.sin(f * Math.PI)
    sun(c, x, y, 13)
    star(c, x, y, 11, pearl, time)
  } else if (slot === 5) {
    for (let i = 0; i < 10; i++) {
      const f = (time * .19 + i * .16) % 1
      c.globalAlpha = Math.sin(f * Math.PI)
      star(c, 82 + f * 101, 84 - f * 32 + Math.sin(f * 8 + i) * 6, 2.5, pearl, 1.1)
    }
  }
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
      pen.globalAlpha = .095
      pen.translate(innerWidth + 44, innerHeight - 40)
      dial(pen, 163, time * .026, '#b88425', 10)
      dial(pen, 131, time * -.034, '#178879', 10)
      pen.restore()
      for (let i = 0; i < 18; i++) {
        const q = (time * .032 + noise(i)) % 1
        const x = 42 * noise(i + 12) + 14 * Math.sin(q * 8 + i)
        pen.globalAlpha = .38 * Math.sin(q * Math.PI)
        leaf(pen, i % 2 ? x : innerWidth - x, innerHeight * q, 12 + 11 * noise(i + 2), q * 8 + i, i % 3 === 0)
      }
      return
    }
    for (const { art: [x, y, w, h], slot } of headings) {
      if (!w || !h || y + h < 0 || y > innerHeight) continue
      pen.save()
      pen.beginPath()
      pen.rect(x, y, w, h)
      pen.clip()
      const scale = Math.max(w / 300, h / 100)
      pen.translate(x + (w - scale * 300) * .73, y + (h - scale * 100) * .45)
      pen.scale(scale, scale)
      sky(pen, slot, time)
      pen.restore()
    }
  }

  function tick(time: number) {
    frame = requestAnimationFrame(tick)
    if (time - last < 42 || !c) return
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
