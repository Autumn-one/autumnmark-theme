import type { Heading, Plugin } from './main'
import { arc, feather, flare, glow, noise, tau, type Pen } from './ornaments'

function chapter(c: Pen, { slot, art: [x, y, w, h] }: Heading, seconds: number) {
  if (!w || !h || y + h < 0 || y > innerHeight) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 6)
  c.clip()
  const pulse = 0.5 + Math.sin(seconds * 1.7) * 0.34
  const jewel = slot === 5
  const grove = slot === 6
  for (let i = 0; i < 22; i++) {
    const f = (noise(i + 19) + seconds * (0.06 + 0.19 * noise(i))) % 1
    const px = w * (0.31 + noise(i + 51) * 0.69) + Math.sin(seconds * 0.8 + i) * 15
    if ((slot === 1 || slot === 4) && px > 0.61 * w && px < 0.86 * w) continue
    const py = h * (grove ? f : 1 - f)
    c.save()
    c.globalAlpha = Math.sin(f * Math.PI) * 0.83
    c.translate(px, py)
    c.rotate(grove ? seconds * 2 + i : 0.56)
    glow(c, 0, 0, grove ? 6 : 4, jewel ? '#40e8ff' : '#ff6817', 0.86)
    c.fillStyle = grove ? '#ff6336' : '#fff3bb'
    c.fillRect(-1, -2, grove ? 4 : 1.3, 3)
    c.restore()
  }
  if (slot === 3) {
    glow(c, w * 0.723, h * 0.5, h, '#ffae31', pulse, 0.052)
    flare(c, w * 0.723, h * (0.2 + pulse * 0.6), h * 0.09)
  } else if (jewel) {
    c.translate(w * 0.805, h * 0.81)
    flare(c, 0, -h * 0.06, h * 0.065 * (pulse + 0.4))
    c.scale(1, 0.15)
    for (let i = 0; i < 2; i++) {
      const u = (seconds * 0.36 + i * 0.5) % 1
      c.globalAlpha = Math.sin(u * Math.PI) * 0.68
      arc(c, (0.05 + u * 0.91) * h, 0, tau, '#ffda82', 2)
    }
  }
  c.restore()
}

function ambient(c: Pen, time: number) {
  const width = innerWidth
  const height = innerHeight
  const edge = Math.min(width * 0.17, 190)
  glow(c, width, height * 0.9, edge * 1.4, '#e94018', 0.17, 1.9)
  glow(c, 0, height * 0.35, edge * 1.4, '#13706e', 0.2, 2.1)
  for (let i = 0; i < 46; i++) {
    const side = i % 2
    const p = (noise(i + 825) + time * (0.018 + noise(i) * 0.058)) % 1
    const d = noise(i + 50) * edge + 16 * Math.sin(p * tau + i)
    const x = side ? width - d : d
    const y = height * (1 - p)
    c.save()
    c.globalAlpha = Math.sin(Math.PI * p) * 0.47
    if (i % 8 === 1) {
      feather(c, x, y, p * 4.9 + i, 17 + noise(i) * 38, i % 3 === 0, Math.sin(p * 9))
    } else {
      glow(c, x, y, 6, side ? '#ff5b17' : '#51ebe4')
      c.fillStyle = side ? '#ffb353' : '#90e7d8'
      c.fillRect(x, y, 1.6, 2.8)
    }
    c.restore()
  }
}

export function scenery(api: Plugin, host: HTMLElement) {
  const background = api.layer === 'background'
  const canvas = document.createElement('canvas')
  canvas.className = 'theme-motion-scene'
  const c = canvas.getContext('2d')
  if (!c) return
  host.append(canvas)
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = -Infinity
  let changed = false

  function schedule() {
    if (!frame && active && !document.hidden && (background || headings.length || changed)) {
      frame = requestAnimationFrame(paint)
    }
  }

  function paint(now: number) {
    frame = 0
    if (!active || document.hidden || !c) return
    if (changed || now - last >= 1000 / (api.settings.themeMotion === 'full' ? 26 : 18)) {
      changed = false
      last = now
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) ambient(c, now / 1000)
      else for (const item of headings) chapter(c, item, now / 1000)
    }
    schedule()
  }

  function resize() {
    if (!c) return
    const ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(2200000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = Math.ceil(innerWidth * ratio)
    canvas.height = Math.ceil(innerHeight * ratio)
    canvas.style.width = innerWidth + 'px'
    canvas.style.height = innerHeight + 'px'
    c.scale(ratio, ratio)
    changed = true
    schedule()
  }

  api.listen(({ type, value }) => {
    if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      headings = value.headings
      changed = true
      schedule()
    } else if (type === 'active') {
      active = value === true
      schedule()
    }
  })
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', schedule)
  resize()
}
