import { surface, type Api, type Heading } from './api'
import { arc, glint, glow, gold, ice, jade, mint, noise, red, tau, violet, type Pen } from './blade'

function sea(c: Pen, t: number) {
  const w = innerWidth
  const h = innerHeight
  glow(c, w, h, Math.min(480, w * 0.54), jade, 0.085)
  glow(c, 0, 0, Math.min(400, w * 0.42), gold, 0.046)
  for (let i = 0; i < 14; i++) {
    const y = h - 2 - 4.2 * i
    const wave = Math.sin(t * 0.75 + i * 0.19) * 23
    c.beginPath()
    c.moveTo(0, y - 29 + wave)
    c.bezierCurveTo(w * 0.22, y + 94 - wave, w * 0.6, y + wave, w, y - 16 - i * 4)
    c.strokeStyle = i % 5 === 0 ? '#ffd27725' : '#59e8b717'
    c.lineWidth = i % 5 === 0 ? 1.3 : 0.8
    c.stroke()
  }
  for (let i = 0; i < 28; i++) {
    const p = (t * 0.035 + noise(i)) % 1
    const x = (i % 2 ? w : 0) + (i % 2 ? -1 : 1) * (w * 0.14 * noise(i + 73) + 16 * Math.sin(p * tau))
    const y = h * (1 - p)
    c.save()
    c.translate(x, y)
    c.rotate(t * 0.23 + i)
    c.globalAlpha = 0.34 * Math.sin(p * Math.PI)
    c.fillStyle = i % 3 ? mint : gold
    c.fillRect(-1, -2, 1.5, 4.7)
    c.restore()
  }
}

function weather(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number, full: boolean) {
  if (w < 1 || h < 1 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y + (h - w / 3) / 2)
  c.scale(w / 900, w / 900)
  c.beginPath()
  c.rect(0, 0, 900, 300)
  c.clip()
  const lift = 0.5 - 0.5 * Math.cos(t * 1.5)
  const color = [mint, ice, red, violet, gold][slot - 1]
  if (!full) c.globalAlpha = 0.68
  if (slot === 1) {
    const p = (t * 0.23) % 1
    glint(c, 524 - p * 517, 180 + 46 * p, 20 * Math.sin(Math.PI * p), ice)
    c.save()
    c.translate(667, 94)
    arc(c, 207, 2.64 + 0.6 * lift, 0.26, 1.5, '#ffeba192')
    c.restore()
  } else if (slot === 2) {
    glow(c, 476, 214, 18 + lift * 12, gold, 0.65)
  } else if (slot === 3) {
    glow(c, 438, 111, 76 + lift * 20, red, 0.38)
  } else if (slot === 4) {
    glint(c, 447, 268, 11 + lift * 9, mint)
    glow(c, 514, 54, 68, violet, 0.4 * lift)
  } else {
    glow(c, 564, 190, 96, gold, 0.25 + 0.25 * lift)
    for (let i = 0; i < 12; i++) {
      const p = (noise(i) + t * 0.21) % 1
      const px = 560 - p * 78 + noise(i + 83) * 42
      glint(c, px, 195 + p * 57, 7 * Math.sin(Math.PI * p), gold)
    }
  }
  for (let i = 0; i < (full ? 37 : 18); i++) {
    const p = (t * (0.1 + noise(i + 11) * 0.17) + noise(i)) % 1
    const snow = slot === 2
    const px = 319 + noise(48 + i) * 270 - p * (snow ? 135 : 52)
    const py = snow ? 301 * p : 303 - p * (slot === 1 || slot === 4 ? 121 : 276)
    c.save()
    c.globalAlpha *= Math.sin(Math.PI * p) * 0.8
    c.translate(px, py)
    c.rotate(snow ? 0.6 : -0.48)
    c.fillStyle = i % 3 ? color : slot === 4 ? mint : gold
    if (snow) {
      c.fillStyle = '#f0f9ff'
      c.beginPath()
      c.ellipse(0, 0, 1.4, 1 + noise(i + 4) * 2.7, 0, 0, tau)
      c.fill()
    } else {
      c.fillRect(0, 0, 1.7, 2 + noise(i + 3) * 6)
    }
    c.restore()
  }
  c.restore()
}

export function motion(api: Api) {
  const background = api.layer === 'background'
  const canvas = document.createElement('canvas')
  canvas.className = background ? 'am-air' : 'theme-motion-scene'
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%'
  document.body.append(canvas)
  let c = surface(canvas)
  let headings: Heading[] = []
  let active = true
  let timer = 0
  let frame = 0
  const full = api.settings.themeMotion === 'full'
  function draw(now: number) {
    frame = 0
    const t = now / 1000
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (background) sea(c, t)
    else for (const heading of headings) weather(c, heading, t, full)
    if (background || headings.length) timer = window.setTimeout(queue, full ? 32 : 65)
  }
  function queue() {
    clearTimeout(timer)
    if (active && !frame) frame = requestAnimationFrame(draw)
  }
  window.addEventListener('resize', () => {
    c = surface(canvas)
    queue()
  })
  api.listen(({ type, value }) => {
    if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      headings = value.headings
      if (!background) queue()
    } else if (type === 'active') {
      active = value === true
      cancelAnimationFrame(frame)
      frame = 0
      queue()
    }
  })
  queue()
}
