import type { Heading, Plugin } from './api'
import { gallery } from './gallery'
import { interaction } from './input'
import { arc, butterfly, glint, gold, ice, line, pulse, seed, sheet, tau, type Pen } from './paper'

function rain(c: Pen, w: number, h: number, time: number, count: number) {
  for (let i = 0; i < count; i++) {
    const p = (time * (0.47 + 0.36 * seed(i + 8)) + seed(i)) % 1
    const x = seed(i + 32) * w - p * 12
    const y = p * h
    line(c, '#a7dfff8c', 0.72, x, y, x + 1, y - 7 - 18 * seed(i))
  }
}

function chapter(c: Pen, { art: [x, y, w, h], slot }: Heading, seconds: number, count: number) {
  if (w <= 0 || h <= 0 || y > innerHeight || y + h < 0) return
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.translate(x, y)
  const scale = Math.min(1.65, w / 820)
  if (slot === 1 || slot === 4) {
    c.globalAlpha = 0.52
    rain(c, w * 0.64, h, seconds * 1.26, count * 5)
  }
  for (let i = 0; i < count; i++) {
    const p = (seconds * (0.12 + seed(i) * 0.16) + seed(i + 11)) % 1
    const left = w * seed(i + 63) * 0.62
    const top = h * seed(i + 42)
    const size = scale * (2 + 6 * seed(i + 19))
    c.save()
    c.globalAlpha = pulse(p) * 0.72
    if (slot === 1) {
      c.translate(left, h * (0.83 + seed(i) * 0.17))
      arc(c, p * size * 3.6, ice, 0.92, 0, tau, 0.2)
    } else if (slot === 2) {
      const u = 0.66 - 0.64 * p
      const v = 0.48 + p * 0.4 + Math.sin(p * 8 + i) * 0.16
      butterfly(c, w * u, h * v, size, -0.9, seconds * 11 + i)
    } else if (slot === 3) {
      sheet(c, w * (0.64 - p * 0.69), top + h * 0.19 * Math.sin(i + 4 * p), size * 1.46, -0.4 + p * 2, p * 7 + i)
    } else if (slot === 4) {
      const px = w * 0.48 + (left - w * 0.36) * p
      const py = h * (1 - p)
      line(c, '#ff8251', scale * 1.3, px, py, px + size * 0.7, py + size * 1.9)
      glint(c, px, py, size * 0.65, gold)
    } else {
      glint(c, left + 24 * p, h * (0.67 + 0.32 * seed(i)), size, gold)
    }
    c.restore()
  }
  c.restore()
}

function atmosphere(api: Plugin, pane: HTMLElement) {
  const canvas = document.createElement('canvas')
  canvas.className = 'theme-motion-scene'
  const pen = canvas.getContext('2d')
  if (!pen) return
  const c = pen
  const background = api.layer === 'background'
  const count = api.settings.themeMotion === 'full' ? 17 : 8
  let active = true
  let timer = 0
  let headings: Heading[] = []
  pane.append(canvas)

  function draw() {
    clearTimeout(timer)
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
      canvas.width = innerWidth
      canvas.height = innerHeight
    }
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (!active || document.hidden || (!background && !headings.length)) return
    const seconds = performance.now() / 1000
    if (background) {
      c.globalAlpha = 0.17
      rain(c, innerWidth, innerHeight, seconds * 0.49, 52)
    } else {
      for (const h of headings) chapter(c, h, seconds, count)
    }
    timer = window.setTimeout(draw, background ? 80 : 50)
  }

  api.listen(message => {
    if (message.type === 'active') {
      active = message.value === true
      draw()
    } else if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      if (!background) {
        headings = message.value.headings
        draw()
      }
    }
  })
  window.addEventListener('resize', draw)
  document.addEventListener('visibilitychange', draw)
  draw()
}

export function mount(api: Plugin) {
  document.documentElement.style.colorScheme = 'dark'
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  if (api.layer === 'interaction') interaction(api, pane)
  else if (api.layer === 'gallery') gallery(api)
  else atmosphere(api, pane)
}
