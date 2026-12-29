import type { Heading, Plugin } from './api'
import { arc, dial, feather, glow, gold, ivory, noise, star, tau, willowLeaf, type Pen } from './drawing'

function light(c: Pen, heading: Heading, time: number) {
  const { art: [x, y, w, h], slot } = heading
  if (w < 64 || h < 30 || y > innerHeight || y + h < 0) return
  const t = time + slot
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, [4, 28, 4, 28])
  c.clip()
  c.translate(x, y)
  c.globalAlpha *= .78
  c.save()
  c.translate(w * .5, h * 1.09)
  c.scale(.94, .94)
  if (slot === 1 || slot === 5 || slot === 3) {
    dial(c, t * (slot === 5 ? .34 : .15), Math.min(h * .51, w * .15), 21, slot === 3)
  } else if (slot === 2) {
    c.scale(1, .34)
    for (let i = 0; i < 7; i++) {
      const a = t * .8 + i
      arc(c, Math.min(h, w * .27) * (.56 + i * .13), i % 2 ? ivory : '#9bf4f2', 2, a, 1.48)
    }
  }
  c.restore()
  for (let i = 0; i < 25; i++) {
    const u = (noise(i + 1) + t * (.044 + noise(i) * .04)) % 1
    const px = (.4 + .6 * noise(i + 73)) * w + 12 * Math.sin(i + 3 * u)
    const py = h * (slot === 6 ? 1 - u : u)
    if (px > w * .59 && px < w * .84 && py < h * .68) continue
    if (i % 5 === 0 && (slot === 4 || slot === 2)) {
      feather(c, px, py, t + i, Math.min(32, w * .043), slot === 2)
    } else if (slot === 7 && i % 6 === 0) {
      willowLeaf(c, px, py, t * 1.3 + i, .74)
    } else if (slot === 1 && i % 4 === 0) {
      c.save()
      c.translate(px, py)
      c.rotate(.8)
      c.scale(.4, 1.8)
      glow(c, 0, 0, 11, gold)
      star(c, 0, 0, 8, ivory)
      c.restore()
    } else {
      const r = 1.6 + 3 * Math.sin(t * 1.2 + i) ** 2
      glow(c, px, py, r * 1.6, slot === 6 ? '#ff6437' : slot === 7 ? '#b9eaff' : gold)
      star(c, px, py, r, ivory)
    }
  }
  const sweep = (t % 8) / 8
  const start = w * sweep
  const rail = c.createLinearGradient(0, 0, w, 0)
  rail.addColorStop(0, '#f4b94b00')
  rail.addColorStop(sweep, '#ffcb65')
  rail.addColorStop(1, '#f4b94b00')
  c.fillStyle = rail
  c.fillRect(0, h - 2, w, 2)
  glow(c, start, h - 2, 13, gold)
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
    for (let i = 0; i < 24; i++) {
      const f = (noise(i) + elapsed * (.019 + noise(i + 35) * .031)) % 1
      const inset = (.01 + .12 * noise(i + 4)) * innerWidth
      const x = (i % 2 ? innerWidth - inset : inset) + 18 * Math.sin(tau * f)
      const y = innerHeight * f
      c.globalAlpha = Math.sin(Math.PI * f) * .29
      if (i % 3 === 0) willowLeaf(c, x, y, f * tau + i, .73)
      else if (i % 3 === 1) feather(c, x, y, f * tau + i, 21)
      else star(c, x, y, 7, '#bf7726')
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
