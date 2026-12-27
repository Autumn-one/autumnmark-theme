import { flare, glow, gold, ice, jewel, lilac, teal, ember, tau } from './light'
import type { Plugin } from './input'
import type { Rect } from './techniques'

const colors = [ice, teal, ember, lilac, gold]

export function sky(api: Plugin, pane: HTMLElement) {
  const background = api.layer === 'background'
  const canvas = document.createElement('canvas')
  canvas.className = 'theme-motion-scene'
  pane.append(canvas)
  const c = canvas.getContext('2d')
  if (!c) return
  let headings: { slot: number; art: Rect }[] = []
  let active = true
  let timer = 0
  const count = api.settings.themeMotion === 'full' ? 19 : 9

  function draw() {
    timer = 0
    if (!c || !active || document.hidden) return
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
      canvas.width = innerWidth
      canvas.height = innerHeight
    }
    c.clearRect(0, 0, innerWidth, innerHeight)
    const t = performance.now() * 0.001
    if (background) {
      glow(c, innerWidth * 0.92, innerHeight * 0.75, innerWidth * 0.44, '#485ac2', 0.127)
      for (let i = 0; i < 38; i++) {
        const x = (i % 2 ? 0.91 : 0.08) * innerWidth + 84 * Math.sin(t * 0.19 + i)
        const y = innerHeight * (1 - (i * 0.618 + t * (0.021 + i % 4 * 0.002)) % 1)
        const alpha = 0.26 + Math.sin(t + i) * 0.19
        glow(c, x, y, 12, lilac, alpha)
        flare(c, x, y, 6, i % 3 ? ice : gold, alpha)
      }
    } else {
      for (const { art: [x, y, w, h], slot } of headings) {
        if (w <= 0 || y + h < -20 || y > innerHeight) continue
        const tint = colors[slot - 1] ?? ice
        c.save()
        c.translate(x + w / 2, y + h)
        for (let i = 0; i < count; i++) {
          const p = (t * 0.101 + i * 0.618) % 1
          const a = p * tau
          const dx = Math.sin(a) * w * 0.456
          const dy = -(Math.cos(a) + 1) * h * (0.06 + 0.024 * Math.cos(i * 5))
          const alpha = 0.43 + 0.32 * Math.sin(i + t * 2)
          flare(c, dx, dy, 4 + i % 5 * 1.9, i % 3 ? tint : gold, alpha)
          if (i % 6 === 0) jewel(c, dx, dy, 3.6, tint, a)
        }
        c.restore()
      }
      if (!headings.length) return
    }
    timer = window.setTimeout(draw, 50)
  }

  function refresh() {
    clearTimeout(timer)
    draw()
  }

  api.listen(message => {
    if (message.type === 'layout') {
      headings = message.value.headings
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      if (!background || !timer) refresh()
    } else if (message.type === 'active') {
      active = message.value === true
      refresh()
    }
  })
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('resize', refresh)
}
