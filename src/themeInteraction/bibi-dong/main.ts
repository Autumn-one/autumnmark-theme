import type { Heading, Plugin } from './api'
import { gallery } from './gallery'
import { interaction } from './input'
import { glow, gold, jade, lilac, line, petal, pulse, ruby, seed, star, stroke, type Pen } from './ink'

function margins(c: Pen, w: number, h: number, time: number, count: number) {
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side === -1 ? w : 0, side === -1 ? h : 0)
    c.scale(side, side)
    const span = Math.min(w * 0.22, h * 0.35)
    c.globalAlpha = 0.2
    glow(c, 0, 0, span * 1.7, '#8334ad')
    for (let i = 1; i < 8; i++) {
      const d = i * span / 7
      c.beginPath()
      c.moveTo(0, d * 1.47)
      c.quadraticCurveTo(d * 0.07, d * 0.3, d, 0)
      stroke(c, lilac, 0.6)
      const p = (time * 0.074 + i * 0.26) % 1
      star(c, d * (0.14 * p * (1 - p) + p ** 2), d * (1 - p) * (1.47 - 0.87 * p), 5 * pulse(p), gold)
    }
    c.globalAlpha = 0.38
    for (let i = 0; i < count; i++) {
      const p = (time * 0.077 + seed(i)) % 1
      const x = seed(i + 1) * w * 0.18 + 10 * Math.sin(i + p * 5)
      star(c, x, (1 - p) * h, pulse(p) * (1.1 + 2.1 * seed(i + 14)), i % 2 ? gold : lilac)
    }
    c.restore()
  }
}

function chapter(c: Pen, { slot, art: [x, y, w, h], text: [left, top, width, height] }: Heading, time: number, count: number) {
  if (w <= 0 || h <= 0 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w * 0.59, h)
  c.clip()
  c.rect(left - x - 2, top - y - 2, width + 4, height + 4)
  c.clip('evenodd')
  const color = [gold, lilac, jade, ruby, '#ffc3de'][slot - 1] ?? gold
  if (slot === 2) {
    for (let i = 0; i < 4; i++) {
      const p = (time * 0.17 + i * 0.29) % 1
      const dx = 0.32 + i * 0.064
      c.save()
      c.globalAlpha = 0.45 * pulse(p)
      const left = w * (dx + p * 0.08)
      line(c, lilac, 0.7, left, 0, left - 0.13 * h, h * 0.97)
      star(c, left - 0.13 * p * h, p * 0.97 * h, 0.024 * h, lilac)
      c.restore()
    }
  }
  for (let i = 0; i < count; i++) {
    const p = (time * (0.11 + seed(i) * 0.23) + seed(i + 22)) % 1
    const u = seed(i + 13) * 0.56 * w
    const v = (1 - p) * h
    const radius = h * (0.004 + seed(i + 39) * 0.012)
    c.save()
    c.globalAlpha = pulse(p) * 0.85
    if (slot === 5) petal(c, u + Math.sin(5 * p + i) * 0.2 * h, p * h, radius * 1.8, i + p * 6)
    else if (slot === 3) {
      c.translate(0.28 * w + u * 0.5, h * (0.98 - 0.24 * seed(i + 73)))
      c.scale(1, 0.16)
      c.beginPath()
      c.arc(0, 0, radius * 8 * p, 0, Math.PI * 2)
      stroke(c, jade, 1.7)
    } else if (slot === 4) {
      const left = u + 0.23 * p * h
      line(c, ruby, radius * 0.44, left, v, left + 0.01 * h, v - radius * 3)
      star(c, left, v, radius * 0.72, gold)
    } else star(c, u + p * 0.08 * h, v, radius, color)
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
  const count = api.settings.themeMotion === 'full' ? 25 : 12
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
    const time = performance.now() / 1000
    if (background) margins(c, innerWidth, innerHeight, time, count)
    else for (const h of headings) chapter(c, h, time, count)
    timer = window.setTimeout(draw, background ? 95 : 50)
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
