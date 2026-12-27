import { glint, glow, gold, jade, line, noise, page, red, ring, type Pen } from './art'
import type { Heading, Plugin } from './main'

// Each anchor is measured on the 3:1 artwork, before the title and margins are added.
const lights = [
  { u: 0.53, v: 0.66, color: jade },
  { u: 0.49, v: 0.63, color: jade },
  { u: 0.5, v: 0.49, color: '#ff9852' },
  { u: 0.43, v: 0.59, color: red },
  { u: 0.55, v: 0.26, color: gold }
]

export function focalPoint({ art: [x, y, w, h], slot }: Heading) {
  const { u, v } = lights[slot - 1] ?? lights[0]
  return { x: x + u * w, y: y + v * h }
}

function illuminate(p: Pen, heading: Heading, time: number, full: boolean) {
  const {
    art: [x, y, w, h],
    slot
  } = heading
  if (h <= 0 || y + h < 0 || y > innerHeight) return
  const { color } = lights[slot - 1] ?? lights[0]
  const focus = focalPoint(heading)
  p.save()
  p.beginPath()
  p.rect(x, y, w, h)
  p.clip()
  p.translate(focus.x, focus.y)
  p.scale(h / 300, h / 300)
  const pulse = 0.5 + 0.4 * Math.sin(time * 1.8)
  if (slot === 5) {
    for (const sign of [-1, 1]) {
      const a = time * 0.54 + (sign * Math.PI) / 2
      ring(p, 66, sign > 0 ? '#baddff' : gold, 0.75, a - 0.64, 0.64)
      glint(p, Math.cos(a) * 66, Math.sin(a) * 66, 8, sign > 0 ? '#8daaff' : gold)
    }
  } else {
    glow(p, 0, 0, 65, color, pulse * 0.42)
    glint(p, 0, 0, 6 + 9 * pulse, color)
  }
  for (let i = 0; i < (full ? 30 : 13); i++) {
    const u = (noise(i) + time * (0.09 + noise(i + 44) * 0.15)) % 1
    const dx = (noise(i + 32) - 0.44) * 180 + 17 * Math.sin(u * 4 + i)
    const dy = 68 - u * 210
    p.globalAlpha = Math.sin(Math.PI * u) * 0.69
    if (slot === 2) line(p, dx, -dy - 55, dx - 2, -dy - 40, '#b0f7ff', 0.7)
    else if (slot === 1 && i % 5 === 0) page(p, dx, dy, 6, i + u * 3)
    else if (slot === 3) line(p, dx, dy, dx - 3, dy + 7, i % 2 ? red : gold, 1.45)
    else if (slot === 4) glint(p, dx + u * 90, dy, 3 + 3 * noise(i), gold)
    else glow(p, dx, dy, 2 + 4 * noise(i), color)
  }
  p.restore()
}

export function atmosphere(api: Plugin) {
  const background = api.layer === 'background'
  const full = api.settings.themeMotion === 'full'
  const canvas = document.createElement('canvas')
  canvas.className = background ? 'am-air' : 'theme-motion-scene'
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%'
  document.body.append(canvas)
  const pen = canvas.getContext('2d')
  if (!pen) return
  const p = pen
  let active = true
  let headings: Heading[] = []
  let frame = 0
  let last = -100

  function resize() {
    const ratio = Math.min(
      1.5,
      devicePixelRatio,
      Math.sqrt(2200000 / Math.max(1, innerWidth * innerHeight))
    )
    canvas.width = Math.round(innerWidth * ratio)
    canvas.height = Math.round(innerHeight * ratio)
    p.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  function render(now: number) {
    frame = 0
    if (!active) return
    if (now - last >= (full ? 40 : 66)) {
      last = now
      p.clearRect(0, 0, innerWidth, innerHeight)
      if (background) {
        for (let i = 0; i < (full ? 28 : 12); i++) {
          const t = (noise(i) + now / (18000 + i * 320)) % 1
          const x =
            (0.5 + (i % 2 ? 1 : -1) * (0.49 - noise(i + 32) * 0.08)) * innerWidth +
            Math.sin(t * 8) * 16
          p.globalAlpha = Math.sin(t * Math.PI) * 0.23
          if (i % 5 === 0) page(p, x, t * innerHeight, 10, t * 4 + i)
          else glint(p, x, t * innerHeight, 4, i % 2 ? jade : gold)
        }
      } else {
        if (!headings.length) return
        for (const h of headings) illuminate(p, h, now / 1000, full)
      }
    }
    frame = requestAnimationFrame(render)
  }
  resize()
  window.addEventListener('resize', resize)
  api.listen((message) => {
    if (message.type === 'active') active = message.value === true
    else if (message.type === 'layout') {
      headings = message.value.headings
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      last = -100
    } else return
    if (active && !frame) frame = requestAnimationFrame(render)
  })
}
