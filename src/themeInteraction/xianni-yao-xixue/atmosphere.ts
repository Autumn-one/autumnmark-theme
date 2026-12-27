import { butterfly, flare, glow, gold, ice, noise, red, tau, type Pen } from './art'
import type { Heading, Plugin } from './main'

// Focal points follow the elixir, compass, leading tablet, reflection and wings in the five static covers.
const lights = [
  [0.364, 0.39],
  [0.787, 0.18],
  [0.51, 0.36],
  [0.35, 0.75],
  [0.75, 0.26]
]
const portraits = [0.68, 0.29, 0.26, 0.7, 0.5]

export function focalPoint({ art: [x, y, w, h], slot }: Heading) {
  const [u, v] = lights[slot - 1] ?? lights[0]
  return { x: x + u * w, y: y + v * h }
}

function lightCover(p: Pen, heading: Heading, time: number, full: boolean) {
  const {
    art: [x, y, w, h],
    slot
  } = heading
  const focus = focalPoint(heading)
  const color = slot === 4 ? ice : slot === 1 ? red : gold
  p.save()
  p.beginPath()
  p.rect(x, y, w, h)
  p.clip()
  const pulse = 0.52 + Math.cos(time * 2.4) * 0.24
  glow(p, focus.x, focus.y, h * 0.32, color, pulse * 0.65)
  flare(p, focus.x, focus.y, h * pulse * 0.38, color)
  for (let i = 0; i < (full ? 32 : 14); i++) {
    const a = (time * (0.046 + 0.05 * noise(i)) + noise(i + 50)) % 1
    const u = noise(i + 12) + Math.sin(a * tau + i) * 0.047
    const v = slot === 4 ? a : 1 - a
    if (Math.abs(u - portraits[slot - 1]) < 0.1 && v < 0.57) continue
    p.globalAlpha = 0.8 * Math.sin(a * Math.PI)
    if (slot !== 4 && i % 8 === 0) {
      butterfly(p, x + u * w, y + v * h, 0.042 * h, time * 6 + i, u - 0.5)
    } else {
      glow(p, x + u * w, y + v * h, 1.6 + 3.5 * noise(i), color)
    }
  }
  p.restore()
}

export function atmosphere(api: Plugin) {
  const background = api.layer === 'background'
  const canvas = document.createElement('canvas')
  canvas.className = background ? 'am-air' : 'theme-motion-scene'
  document.body.append(canvas)
  const pen = canvas.getContext('2d')
  if (!pen) return
  const p = pen
  let active = true
  let headings: Heading[] = []
  let frame = 0
  let last = -100
  function resize() {
    const ratio = Math.min(1.5, devicePixelRatio, Math.sqrt(2200000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = Math.round(innerWidth * ratio)
    canvas.height = Math.round(innerHeight * ratio)
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%'
    p.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  function render(now: number) {
    frame = 0
    if (!active) return
    if (now - last >= 40) {
      last = now
      p.clearRect(0, 0, innerWidth, innerHeight)
      if (!background) {
        if (!headings.length) return
        for (const h of headings) lightCover(p, h, now / 1000, api.settings.themeMotion === 'full')
      } else {
        for (let i = 0; i < 30; i++) {
          const y = (noise(i) - now / (14000 + i * 702) + Math.ceil(now / 14000)) % 1
          const dx = (i % 2 ? 1 : -1) * (0.49 - noise(i + 39) * 0.11) + Math.sin(y * 7) * 0.023
          const x = (dx + 0.5) * innerWidth
          p.globalAlpha = Math.sin(y * Math.PI) * 0.27
          if (i % 7 === 0) butterfly(p, x, y * innerHeight, 14, now / 270 + i, dx)
          else glow(p, x, y * innerHeight, 4, i % 2 ? gold : red)
        }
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
