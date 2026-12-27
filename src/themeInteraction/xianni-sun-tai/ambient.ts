import { bolt, glow, gold, jade, noise, red, star, turn, violet, type Pen } from './art'
import { sizeCanvas, type Heading, type Plugin } from './api'

function chapter(p: Pen, heading: Heading, t: number, full: boolean) {
  const {
    art: [left, top, width, height],
    slot
  } = heading
  if (width < 1 || height < 1 || top + height < 0 || top > innerHeight) return
  p.save()
  p.translate(left, top)
  p.beginPath()
  p.roundRect(0, 0, width, height, 5)
  p.clip()
  // Keep the rays on the artwork as the host crops it with background-size: cover.
  const scale = Math.max(width / 900, height / 300)
  p.translate((width - 900 * scale) * 0.66, (height - 300 * scale) * 0.46)
  p.scale(scale, scale)
  p.globalAlpha = full ? 0.88 : 0.59
  const color = [jade, red, jade, violet, gold][slot - 1]
  const phase = t * 0.9 + slot
  const pulse = 0.5 + 0.5 * Math.cos(phase * 2.1)
  if (slot === 2) {
    glow(p, 639, 139, 87 + 32 * pulse, red, 0.56)
    star(p, 641, 139, 5 + 13 * pulse)
  } else if (slot === 3) {
    for (let i = 0; i < 4; i++) {
      const x = 550 + i * 49
      const y = 148 - i * 11
      const mist = p.createLinearGradient(x, y, x, y - 112)
      mist.addColorStop(0, '#80ffed88')
      mist.addColorStop(1, '#20efdd00')
      p.beginPath()
      p.moveTo(x, y)
      p.bezierCurveTo(x + 74 * Math.sin(t + i), y - 34, x - 46, y - 92, x + 12, y - 126)
      p.strokeStyle = mist
      p.lineWidth = 3.8
      p.stroke()
      glow(p, x, y, 54 + 12 * Math.sin(t * 2 + i), jade, 0.4)
    }
  } else if (slot === 4) {
    const palm = { x: 472, y: 145 }
    star(p, palm.x, palm.y, 9 + pulse * 23, violet)
    if (pulse > 0.64) {
      p.save()
      p.globalAlpha *= (pulse - 0.64) * 1.45
      bolt(p, { x: 350, y: -8 }, palm, Math.floor(t * 5), violet, 1.3)
      bolt(p, palm, { x: 340, y: 315 }, Math.floor(t * 5) + 5, violet)
      p.restore()
    }
  } else if (slot === 5) {
    glow(p, 511, 72, 106, gold, 0.19 + pulse * 0.15)
    glow(p, 812, 64, 37, gold, 0.45 + pulse * 0.22)
    for (let i = 0; i < 17; i++) {
      const x = 505 + Math.sin(t * 1.8 + 3.1 * i) * (4 + i)
      const y = 196 + 5.2 * i
      p.fillStyle = '#ffd99187'
      p.fillRect(x, y, 5 + 4 * Math.sin(i + t * 3), 1.1)
    }
  } else {
    p.save()
    p.translate(656, 88)
    for (let i = 0; i < 5; i++) {
      const a = t * 0.28 + (turn * i) / 5
      star(p, Math.cos(a) * 196, Math.sin(a) * 148, 4 + pulse * 4, gold)
    }
    p.restore()
    glow(p, 486, 68, 92, jade, 0.21 * pulse)
  }
  for (let i = 0; i < (full ? 43 : 22); i++) {
    const f = (noise(i * 47) + t * (0.069 + noise(i + 6) * 0.1)) % 1
    const x = 26 + 855 * noise(i) + 20 * Math.sin(i + f * 5)
    const y = 300 * (1 - f)
    if (x > 590 && x < 790 && y < 195 && (slot === 1 || slot === 4 || slot === 5)) continue
    star(p, x, y, (0.8 + noise(i * 7) * 3.2) * Math.sin(Math.PI * f), i % 3 === 1 ? gold : color)
  }
  p.restore()
}

export function ambient(api: Plugin) {
  const background = api.layer === 'background'
  const full = api.settings.themeMotion === 'full'
  const canvas = document.createElement('canvas')
  canvas.className = 'theme-motion-scene'
  document.body.append(canvas)
  let p = sizeCanvas(canvas, innerWidth, innerHeight)
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = -Infinity

  function schedule() {
    if (active && !document.hidden && !frame && (background || headings.length))
      frame = requestAnimationFrame(draw)
  }
  function draw(time: number) {
    frame = 0
    if (!active || document.hidden) return
    schedule()
    if (time - last < (background ? 78 : 38)) return
    last = time
    const t = time / 1000
    p.clearRect(0, 0, innerWidth, innerHeight)
    if (!background) {
      for (const heading of headings) chapter(p, heading, t, full)
      return
    }
    glow(p, 0, innerHeight * 0.18, innerWidth * 0.42, '#186967', 0.13)
    glow(p, innerWidth, innerHeight * 0.84, innerWidth * 0.37, '#553681', 0.15)
    for (let i = 0; i < 42; i++) {
      const x = innerWidth * (0.014 + 0.103 * noise(i)) + 15 * Math.sin(i + t * 0.21)
      const f = (noise(i * 4) + t * (0.018 + 0.037 * noise(i + 34))) % 1
      p.globalAlpha = 0.43 * Math.sin(f * Math.PI)
      star(
        p,
        i % 2 ? x : innerWidth - x,
        (1 - f) * innerHeight,
        1.3 + noise(i * 7) * 2,
        i % 2 ? jade : gold
      )
    }
    p.globalAlpha = 1
  }
  api.listen(({ type, value }) => {
    if (type === 'active') active = value === true
    if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      headings = value.headings
      if (!background) {
        last = -Infinity
        if (!headings.length) p.clearRect(0, 0, innerWidth, innerHeight)
      }
    }
    schedule()
  })
  document.addEventListener('visibilitychange', schedule)
  window.addEventListener('resize', () => {
    p = sizeCanvas(canvas, innerWidth, innerHeight)
    schedule()
  })
}
