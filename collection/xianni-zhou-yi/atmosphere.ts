import { api, size, surface, type Heading } from './api'
import { ember, glow, gold, ice, jade, line, noise, ring, tint, type Pen } from './art'

function paintCover(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number) {
  if (w < 1 || h < 1 || y + h < 0 || y > innerHeight) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  const fire = slot === 3
  const color = [ice, gold, ember, jade, gold][slot - 1]
  const count = api.settings.themeMotion === 'full' ? 62 : 31
  for (let i = 0; i < count; i++) {
    const depth = noise(i + 14)
    const u = (time * (.1 + depth * .28) + noise(i)) % 1
    const flow = fire ? 1 - u : u
    const px = w * (.08 + noise(i + 78) - flow * .12)
    const py = h * flow
    const shimmer = Math.sin(u * Math.PI)
    if (slot === 1 || slot === 4 || slot === 5) {
      line(c, tint(slot === 5 ? ice : color, shimmer * .34), .4 + depth * .8, px, py, px + 3, py - 12)
    }
    if (slot === 2 || fire || i % 5 === 0) {
      glow(c, px + Math.sin(time + i) * 15, py, 2 + depth * 4, i % 3 ? color : gold, shimmer * .8)
    }
  }
  if (slot === 2 || slot === 4) {
    c.translate((slot === 2 ? .606 : .45) * w, (slot === 2 ? .63 : .88) * h)
    const u = time * .43 % 1
    ring(c, h * (.08 + u * .45), 0, tint(ice, (1 - u) * .76), 1, 6.28, .19)
    glow(c, 0, 0, h * .27, ice, .42 + Math.sin(time * 2) * .17, .34)
  }
  c.restore()
}

export function atmosphere() {
  const background = api.layer === 'background'
  const pen = surface(document.body, background ? 'am-air' : 'theme-motion-scene')
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = 0
  let time = 0
  function render(now: number) {
    frame = 0
    if (!active || document.hidden || (!background && !headings.length)) return
    frame = requestAnimationFrame(render)
    if (now - last < 40) return
    time += Math.min(80, now - last) / 1000
    last = now
    pen.clearRect(0, 0, innerWidth, innerHeight)
    if (background) {
      for (let i = 0; i < 44; i++) {
        const x = innerWidth * (i % 2 ? .92 + noise(i) * .08 : noise(i) * .08)
        const u = (time * (.025 + noise(i + 6) * .05) + noise(i + 1)) % 1
        const y = u * innerHeight
        if (i % 3) line(pen, '#7ad1d837', .7, x, y, x - 4, y + 19)
        else glow(pen, x, innerHeight - y, 4, gold, .4 * Math.sin(Math.PI * u))
      }
    } else {
      for (const item of headings) paintCover(pen, item, time)
    }
  }
  function refresh() {
    cancelAnimationFrame(frame)
    frame = 0
    pen.clearRect(0, 0, innerWidth, innerHeight)
    last = 0
    if (active && !document.hidden) frame = requestAnimationFrame(render)
  }
  function resize() {
    size(pen, innerWidth, innerHeight)
    refresh()
  }
  api.listen(({type, value}) => {
    if (type === 'active') {
      active = value === true
      refresh()
    }
    if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      headings = value.headings
      if (!background) refresh()
    }
  })
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', refresh)
  resize()
}
