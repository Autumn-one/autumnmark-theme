import { glint, turn } from '../arcs/ink'
import { responseCanvas } from '../canvas'
import type { Layout, Plugin } from './plugin'
import { butterfly, gold, jade, petal, shard, sin } from './symbols'

export function ambient(api: Plugin, pane: HTMLElement) {
  const margins = api.layer === 'background'
  const full = api.settings.themeMotion === 'full'
  const pen = responseCanvas(innerWidth, innerHeight, 'ambient', 1400000, pane)
  if (!pen) return
  pen.canvas.className = 'theme-motion-scene'
  if (margins) pen.canvas.classList.add('am-air')
  let headings: Layout['headings'] = []
  let active = true
  let frame = 0
  let last = -Infinity
  function resize() {
    if (!pen) return
    const ratio = Math.min(devicePixelRatio, Math.sqrt(1400000 / Math.max(1, innerWidth * innerHeight)))
    pen.canvas.width = innerWidth * ratio
    pen.canvas.height = innerHeight * ratio
    pen.canvas.style.width = innerWidth + 'px'
    pen.canvas.style.height = innerHeight + 'px'
    pen.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  function schedule() {
    if (!frame && active && !document.hidden && (margins || headings.length)) frame = requestAnimationFrame(draw)
  }
  function draw(now: number) {
    frame = 0
    if (!pen || !active || document.hidden) return
    schedule()
    if (now - last < 48) return
    last = now
    pen.clearRect(0, 0, innerWidth, innerHeight)
    const seconds = now / 1000
    if (margins) {
      for (let i = 0; i < 16; i++) {
        const f = (i / 16 + seconds * 0.038) % 1
        const inset = (0.5 + 0.35 * sin(f * 14 + 155 * i)) * Math.min(innerWidth * 0.06, 67)
        const x = i % 2 ? innerWidth - inset : inset
        pen.globalAlpha = 0.42 * sin(f * Math.PI)
        if (i % 3) glint(pen, x, f * innerHeight, 3.5 + 2 * sin(seconds + i), gold)
        else petal(pen, x, f * innerHeight, 0.59, f * turn + i)
      }
      return
    }
    for (const { art: [x, y, w, h], slot } of headings) {
      if (y + h < 0 || y > innerHeight || h < 10) continue
      pen.save()
      pen.beginPath()
      pen.rect(x, y, w, h)
      pen.clip()
      for (let i = 0; i < (full ? 14 : 7); i++) {
        const f = (seconds * 0.135 + i * 0.37) % 1
        const px = x + w * (0.49 + 0.081 * sin(i * 7 + 4 * f) + (i % 3 === 0 ? 0.425 : 0))
        const py = y + (slot === 5 ? f : 1 - f) * h
        const s = h / 275
        pen.globalAlpha = 0.8 * sin(f * Math.PI)
        if (slot === 1) butterfly(pen, px, py, 11 * s, seconds * 5 + i, sin(f * turn) * 0.6)
        if (slot === 2) shard(pen, px, py, 0.46 * s, f * 3 + i)
        if (slot === 3 || slot === 4) glint(pen, px, py, (6 + 4 * sin(i + seconds * 3)) * s, slot === 3 ? gold : jade)
        if (slot === 5) petal(pen, px, py, s, f * 6 + i)
      }
      pen.restore()
    }
  }
  api.listen(message => {
    if (message.type === 'layout') {
      headings = message.value.headings
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      last = -Infinity
    } else if (message.type === 'active') active = message.value === true
    else return
    if (!active || (!margins && !headings.length)) {
      cancelAnimationFrame(frame)
      frame = 0
      pen.clearRect(0, 0, innerWidth, innerHeight)
    }
    schedule()
  })
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', schedule)
  schedule()
}
