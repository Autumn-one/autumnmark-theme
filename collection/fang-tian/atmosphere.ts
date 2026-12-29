import type { Heading, Plugin } from './api'
import { arc, blue, glow, gold, ice, ivory, noise, shard, silk, star, tau, type Pen } from './drawing'

function light(c: Pen, { art: [x, y, w, h], slot }: Heading, elapsed: number) {
  if (w < 64 || h < 30 || y > innerHeight || y + h < 0) return
  const t = elapsed + slot * .63
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, [3, 20])
  c.clip()
  c.translate(x, y)
  c.save()
  c.translate(.56 * w, .95 * h)
  c.rotate(slot === 3 ? -.26 : -.095)
  const scale = Math.min(h / 244, w / 780)
  c.scale(scale, scale)
  c.globalAlpha *= .76
  if (slot === 1 || slot === 5) {
    silk(c, t * .95, 748, 7, 16)
    silk(c, .98 + t * .95, 624, 2, 15, true)
  } else if (slot === 2) {
    c.scale(1, .18)
    for (let i = 0; i < 5; i++) {
      const k = (i / 5 + t * .22) % 1
      arc(c, 200 * k, i % 2 ? gold : ice, 2.4, t, tau * (1 - k))
    }
  } else if (slot === 3 || slot === 6) {
    const count = slot === 6 ? 1 : 3
    for (let i = 0; i < count; i++) {
      const u = (t * .21 + i * .07) % 1
      const d = u * 465 - 170
      const color = c.createLinearGradient(d - 126, 0, d + 24, 0)
      color.addColorStop(0, '#9ff6ff00')
      color.addColorStop(.83, i === 1 ? gold : ice)
      color.addColorStop(1, '#fffaff00')
      c.fillStyle = color
      c.fillRect(d - 126, -i * 8, 150, 1.2)
      star(c, d, -i * 8, 7)
    }
  } else {
    for (let i = 0; i < 3; i++) arc(c, 107 + 8 * i, i === 1 ? ice : gold, 1.3, t * .28 + i, 2)
  }
  c.restore()
  for (let i = 0; i < 28; i++) {
    const k = (noise(i) + t * (.036 + noise(i + 9) * .08)) % 1
    const px = w * (.44 + .56 * noise(i + 38)) + Math.sin(i + k * tau) * 13
    const py = h * (slot % 2 ? k : 1 - k)
    if (px > .59 * w && px < .855 * w && py < .8 * h) continue
    const r = (1 + Math.sin(i + 2.5 * t) ** 2 * 4) * Math.sin(Math.PI * k)
    if (i % 5 === 0) shard(c, px, py, k * tau + i, r * 1.6)
    else {
      glow(c, px, py, r * 2.2, i % 3 ? ice : gold)
      star(c, px, py, r, ivory)
    }
  }
  c.restore()
}

export function atmosphere(api: Plugin) {
  const sky = api.layer === 'background'
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return
  const c: Pen = context
  canvas.className = sky ? 'am-air' : 'theme-motion-scene'
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  document.body.append(canvas)
  let headings: Heading[] = []
  let active = true
  let pending = 0
  let last = 0
  let elapsed = 0
  const gentle = api.settings.themeMotion !== 'full'
  const fps = sky || gentle ? 18 : 30

  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.65, Math.sqrt(2000000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = Math.round(innerWidth * ratio)
    canvas.height = Math.round(innerHeight * ratio)
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  function draw(now: number) {
    pending = requestAnimationFrame(draw)
    if (now - last < 1000 / fps - 1) return
    elapsed += Math.min(75, now - last) / 1000
    last = now
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (!sky) {
      c.globalAlpha = gentle ? .48 : .93
      for (const h of headings) light(c, h, elapsed)
      return
    }
    for (let i = 0; i < 24; i++) {
      const f = (noise(i) + elapsed * (.019 + noise(i + 35) * .031)) % 1
      const inset = (.01 + .12 * noise(i + 4)) * innerWidth
      const x = (i % 2 ? innerWidth - inset : inset) + 18 * Math.sin(tau * f)
      const y = innerHeight * f
      c.globalAlpha = Math.sin(Math.PI * f) * .29
      if (i % 4 === 0) shard(c, x, y, f * tau + i, 8)
      else if (i % 3 === 0) star(c, x, y, 6, '#b77724')
      else glow(c, x, y, 4.5, blue)
    }
  }
  function schedule() {
    cancelAnimationFrame(pending)
    if (active && !document.hidden && (sky || headings.length)) {
      pending = requestAnimationFrame(draw)
    } else c.clearRect(0, 0, innerWidth, innerHeight)
  }
  resize()
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', schedule)
  api.listen(message => {
    if (message.type === 'active') active = message.value === true
    else if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      headings = message.value.headings
    } else return
    schedule()
  })
}
