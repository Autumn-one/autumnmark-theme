import type { Heading, Plugin } from './api'
import { gallery } from './gallery'
import { interaction } from './input'
import { aqua, blue, crystal, flake, gold, halo, line, pulse, seed, star, tau, type Pen } from './ice'

function margins(c: Pen, w: number, h: number, seconds: number) {
  const span = Math.min(w * 0.17, h * 0.28)
  for (const side of [1, -1]) {
    c.save()
    if (side < 0) {
      c.translate(w, h)
      c.rotate(Math.PI)
    }
    c.globalAlpha = 0.12
    halo(c, 0, 0, span * 1.85, '#4cb1eb')
    flake(c, 0, 0, span * 0.91, 0.25)
    c.globalAlpha = 0.076
    for (let i = 0; i < 11; i++) {
      crystal(c, 0, 0, span * (0.28 + seed(i)), span * 0.1, Math.PI - i * 0.157)
    }
    for (let i = 0; i < 22; i++) {
      const p = (seconds * (0.041 + seed(i) * 0.062) + seed(i + 9)) % 1
      const x = span * seed(i + 31) + Math.sin(i + p * 6) * 12
      const y = h * p
      c.globalAlpha = 0.32 * pulse(p)
      if (i % 4) star(c, x, y, 1 + seed(i) * 3, blue)
      else flake(c, x, y, 5 + seed(i) * 5, i + p * 2, '#5399cd')
    }
    c.restore()
  }
}

function weather(c: Pen, { art: [x, y, w, h], text, slot }: Heading, seconds: number, count: number) {
  if (h <= 0 || w <= 0 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w * 0.58, h)
  c.clip()
  c.rect(text[0] - x - 3, text[1] - y - 3, text[2] + 6, text[3] + 6)
  c.clip('evenodd')
  for (let i = 0; i < count; i++) {
    const p = (seconds * (0.085 + seed(i) * 0.14) + seed(i + 9)) % 1
    const left = w * seed(i + 23) * 0.62
    const top = h * seed(i + 44)
    const r = (0.006 + 0.018 * seed(i + 50)) * h
    c.globalAlpha = pulse(p) * 0.76
    switch (slot) {
      case 2:
        star(c, left + p * h * 0.15, top * 0.56 + h * (0.5 - p * 0.4), r, gold)
        break
      case 3: {
        const u = w * (0.78 - p * 0.89)
        const v = top + (p - 0.5) * 0.7 * h
        line(c, '#dfffff', r * 0.26, u, v, u + h * 0.18, v - h * 0.052)
        star(c, u, v, r, aqua)
        break
      }
      case 4: {
        const a = tau * seed(i + 11)
        const radius = h * (0.11 + 0.37 * seed(i + 21))
        star(c, w * 0.5 + Math.cos(a) * radius, h * 0.36 + Math.sin(a) * radius, r * pulse(p) * 1.34)
        break
      }
      case 5: {
        const u = w * 0.37 + (left - w * 0.28) * p * 0.48
        const v = h * (0.56 + 0.44 * seed(i + 14))
        line(c, '#fff7dc', r * 0.33, u - 2 * r, v, u + 2 * r, v)
        star(c, u, v, r, '#ffb38c')
        break
      }
      default:
        if (i % 3) star(c, left - h * 0.4 * p, p * h, r, '#93ceff')
        else flake(c, left - h * 0.48 * p, p * h, r * 1.28, i + p * 2, '#78a9d5')
    }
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
  const count = api.settings.themeMotion === 'full' ? 32 : 14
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
    if (background) margins(c, innerWidth, innerHeight, seconds)
    else for (const h of headings) weather(c, h, seconds, count)
    timer = window.setTimeout(draw, background ? 92 : 48)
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
  document.documentElement.style.colorScheme = 'light'
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  if (api.layer === 'interaction') interaction(api, pane)
  else if (api.layer === 'gallery') gallery(api)
  else atmosphere(api, pane)
}
