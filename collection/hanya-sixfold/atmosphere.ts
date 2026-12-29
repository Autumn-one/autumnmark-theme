import type { Heading, Plugin } from './api'
import { blue, feather, gem, glow, gold, noise, pearl, ruby, star, tau, type Pen } from './drawing'

function light(c: Pen, heading: Heading, time: number) {
  const { art: [x, y, w, h], slot } = heading
  if (w < 64 || h < 30 || y > innerHeight || y + h < 0) return
  const t = time + slot
  const aqua = slot === 6
  const ink = aqua ? blue : slot % 2 === 0 ? ruby : gold
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, [4, 32, 4, 32])
  c.clip()
  c.translate(x, y)
  const alpha = c.globalAlpha
  for (let i = 0; i < 21; i++) {
    const u = (noise(i + slot) + t * (.038 + noise(i) * .061)) % 1
    const px = (.45 + .55 * noise(i + 7)) * w + 17 * Math.sin(i + u * 3)
    const py = h * (slot === 1 || slot === 5 ? u : 1 - u)
    if (slot % 2 && px > w * .56 && px < w * .84 && py < h * .76) continue
    c.globalAlpha = alpha * Math.sin(Math.PI * u)
    if (slot === 5 && i % 4 === 0) feather(c, px, py, t * .6 + i, Math.min(36, w * .045))
    else if (slot === 4 && i % 4 === 0) gem(c, px, py, 4)
    else {
      const r = 1.8 + 3 * Math.sin(t * 1.5 + i) ** 2
      glow(c, px, py, r * 1.7, ink)
      star(c, px, py, r, pearl)
    }
  }
  c.globalAlpha = alpha * .79
  const from = (t * .12) % 1
  const rail = c.createLinearGradient(0, 0, w, 0)
  rail.addColorStop(0, '#f2be6600')
  rail.addColorStop(from, ink)
  rail.addColorStop(1, '#f2be6600')
  c.fillStyle = rail
  c.fillRect(0, h - 2, w, 2)
  glow(c, from * w, h - 2, 16, ink)
  if (slot === 2 || slot === 6 || slot === 3) {
    c.strokeStyle = rail
    for (let i = 0; i < 3; i++) {
      c.lineWidth = i === 1 ? 1.4 : .75
      c.beginPath()
      c.moveTo(.29 * w, h)
      const crest = Math.sin(1.2 * t + i) * h * .15
      c.bezierCurveTo(.51 * w, .71 * h + crest, w * .69, h - crest, w, h * (.85 + .056 * i))
      c.stroke()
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
  const fps = sky || gentle ? 20 : 30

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
    for (let i = 0; i < 20; i++) {
      const f = (noise(i) + elapsed * (.019 + noise(i + 35) * .031)) % 1
      const inset = (.01 + .12 * noise(i + 4)) * innerWidth
      const x = (i % 2 ? innerWidth - inset : inset) + 18 * Math.sin(tau * f)
      const y = innerHeight * f
      c.globalAlpha = Math.sin(Math.PI * f) * .29
      if (i % 3 === 0) gem(c, x, y, 3, i % 2 === 0)
      else if (i % 3 === 1) feather(c, x, y, f * tau + i, 27)
      else star(c, x, y, 6, ruby)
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
