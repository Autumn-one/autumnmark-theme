import type { Heading, Plugin } from './api'
import { butterfly, noise, ring, sheet, star, type Pen } from './origami'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, seconds: number) {
  if (w < 10 || h < 10 || y + h < 0 || y >= innerHeight) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [4, 20, 4, 20])
  c.clip()
  const u = Math.min(w / 900, h / 300)
  if (slot === 1 || slot === 5) {
    c.strokeStyle = '#ffffffa6'
    c.lineWidth = 0.85
    c.beginPath()
    for (let i = 0; i < 45; i++) {
      const px = noise(i) * w
      if (px > w * 0.55 && px < w * 0.85) continue
      const py = ((noise(i + 65) + seconds * (0.8 + noise(i + 3))) % 1) * h
      c.moveTo(px, py)
      c.lineTo(px - 2 * u, py + 14 * u)
    }
    c.stroke()
  }
  for (let i = 0; i < 10; i++) {
    const phase = (noise(i * 3) + seconds * (0.06 + noise(i + 9) * 0.08)) % 1
    const px = w * (i % 3 ? 0.35 + 0.2 * phase : 0.87 + 0.14 * phase)
    const py = h * (0.5 + 0.41 * Math.sin(i * 1.4 + phase * 4))
    c.globalAlpha = 0.82 * Math.sin(phase * Math.PI)
    if (slot === 1 || slot === 2) {
      butterfly(c, px, py, (7 + 10 * noise(i)) * u, 1 + 0.4 * Math.sin(seconds * 2 + i), i + seconds * 7, slot === 2)
    } else if (slot === 3 || slot === 4) {
      sheet(c, px, py, u * (13 + 16 * noise(i)), i + seconds * 0.7, i + seconds * 3, slot === 4)
    } else {
      star(c, px, py, u * (4 + 4 * Math.sin(seconds * 2 + i)))
    }
  }
  if (slot === 5) {
    const q = (seconds * 0.096) % 1
    c.globalAlpha = Math.sin(q * Math.PI)
    sheet(c, w * (0.55 - q * 0.43), h * (0.79 + 0.06 * Math.cos(q * 11)), 18 * u, q * 5, q * 14, false, true)
  }
  c.restore()
}

function margins(c: Pen, seconds: number, full: boolean) {
  const count = full ? 32 : 14
  const gutter = Math.max(30, Math.min(150, innerWidth * 0.11))
  for (let i = 0; i < count; i++) {
    const t = (noise(i) + seconds * (0.042 + 0.065 * noise(i + 40))) % 1
    const dx = (noise(i + 36) * 0.7 + 0.18 + 0.12 * Math.sin(t * 10 + i)) * gutter
    const x = i % 2 ? dx : innerWidth - dx
    const y = (i % 4 ? t : 1 - t) * innerHeight
    c.globalAlpha = (0.11 + 0.23 * noise(i + 19)) * Math.sin(t * Math.PI)
    if (i % 4 === 0) butterfly(c, x, y, 13 + 5 * noise(i), Math.sin(t * 5), seconds * 4 + i)
    else if (i % 4 === 1) sheet(c, x, y, 17, i + t * 5, i + seconds * 2.1)
    else {
      c.strokeStyle = '#548bbf'
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - 2, y + 18)
      c.stroke()
      ring(c, x - 2, y + 18, 21 * ((t * 5) % 1), 0.17, '#7691dc')
    }
  }
  c.globalAlpha = 1
}

export function atmosphere(api: Plugin) {
  const background = api.layer === 'background'
  const canvas = document.createElement('canvas')
  canvas.className = background ? 'am-air' : 'theme-motion-scene am-title-fx'
  canvas.style.cssText = 'display:block;width:100vw;height:100vh'
  document.body.append(canvas)
  const c = canvas.getContext('2d')
  if (!c) return
  let visible: Heading[] = []
  let active = true
  let frame = 0
  let previous = 0
  let seconds = 0
  const full = api.settings.themeMotion === 'full'

  function update() {
    if (!c || !active || document.hidden || (!background && !visible.length)) {
      cancelAnimationFrame(frame)
      frame = 0
      c?.clearRect(0, 0, innerWidth, innerHeight)
      return
    }
    if (!frame) frame = requestAnimationFrame(tick)
  }

  function tick(now: number) {
    frame = 0
    if (c && now - previous >= (full ? 32 : 48)) {
      seconds += Math.min(0.09, (now - previous) / 1000)
      previous = now
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) margins(c, seconds, full)
      else for (const heading of visible) cover(c, heading, seconds)
    }
    update()
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.75, Math.sqrt(1_700_000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = Math.ceil(innerWidth * ratio)
    canvas.height = Math.ceil(innerHeight * ratio)
    c?.setTransform(ratio, 0, 0, ratio, 0, 0)
    update()
  }

  api.listen((message) => {
    if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      visible = message.value.headings
      previous = 0
    } else if (message.type === 'active') active = message.value === true
    else return
    update()
  })
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', update)
  resize()
}
