import type { Heading, Plugin } from './api'
import { amber, butterfly, gold, jadeLeaf, leaf, limeLeaf, pearl, pulse, seed, silk, star, type Pen } from './botany'
import { gallery } from './gallery'
import { interaction } from './input'

function margins(c: Pen, time: number) {
  const span = Math.min(innerWidth * 0.12, 132)
  for (const sign of [-1, 1]) {
    c.save()
    c.translate(sign > 0 ? 0 : innerWidth, sign > 0 ? 0 : innerHeight)
    c.scale(sign, sign)
    for (let i = 0; i < 12; i++) {
      const p = (time * (0.037 + 0.027 * seed(i + 63)) + seed(i + sign)) % 1
      const angle = i + p * 5
      const x = span * (seed(i + 8) + 0.12 * Math.sin(angle))
      const y = p * innerHeight
      c.globalAlpha = (0.04 + 0.19 * seed(i)) * pulse(p)
      leaf(c, x, y, 10 + 23 * seed(i + 1), angle, i % 4 ? jadeLeaf : silk, Math.cos(angle))
      c.globalAlpha = 0.53 * pulse(p)
      star(c, x - 12, y + 13, 3.8, gold)
    }
    c.restore()
  }
}

function wisps(c: Pen, heading: Heading, time: number, full: boolean) {
  const { slot, art: [x, y, w, h], text: [left, top, width, height] } = heading
  if (w < 10 || h < 10 || y + h < 0 || y > innerHeight) return
  c.save()
  c.translate(x, y)
  // Keep ambient motion in the landscape beside the static illustration, clear of the title.
  c.beginPath()
  c.rect(0, 0, w * (slot === 1 ? 0.54 : 0.61), h)
  c.clip()
  c.rect(left - x - 6, top - y - 3, width + 12, height + 6)
  c.clip('evenodd')
  for (let i = 0; i < (full ? 18 : 9); i++) {
    const u = seed(i + 21)
    const p = (time * (0.085 + seed(i) * 0.136) + seed(i + 7)) % 1
    const a = i + 5 * p
    const dx = w * (0.03 + u * 0.5) + 0.07 * h * Math.sin(a)
    const dy = h * (slot === 2 || slot === 3 ? 1 - p : p)
    const len = h * (0.03 + 0.055 * seed(i + 5))
    c.globalAlpha = pulse(p) * (full ? 0.77 : 0.54)
    if (slot === 2 || slot === 3 || i % 2 === 0) star(c, dx, dy, len * 0.29, i % 2 ? gold : pearl)
    else if (slot === 4) leaf(c, w * (0.58 - p * 0.57), h * (u + p * 0.13), len, -0.33, limeLeaf, 0.49)
    else leaf(c, dx, dy, len, a, slot === 5 ? silk : jadeLeaf, Math.cos(a))
  }
  if (slot === 3) {
    c.globalAlpha = 0.82
    butterfly(c, w * (0.47 + 0.048 * Math.cos(time)), h * (0.4 + 0.095 * Math.sin(1.99 * time)), 0.054 * h, -0.29, time * 8, amber)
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
  const full = api.settings.themeMotion === 'full'
  let headings: Heading[] = []
  let active = true
  let timer = 0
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
    if (background) margins(c, time)
    else for (const item of headings) wisps(c, item, time, full)
    timer = window.setTimeout(draw, background ? 90 : 50)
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
  document.addEventListener('visibilitychange', draw)
  window.addEventListener('resize', draw)
  draw()
}

export function mount(api: Plugin) {
  document.documentElement.style.colorScheme = 'light'
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  if (api.layer === 'gallery') gallery(api)
  else if (api.layer === 'interaction') interaction(api, pane)
  else atmosphere(api, pane)
}
