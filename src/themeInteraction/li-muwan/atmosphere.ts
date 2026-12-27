import { glow, gold, ice, jade, petal, rose, seal, seed, star, wave, type Pen } from './drawing'
import type { Heading, Plugin } from './host'

const tones = [jade, '#ffb345', rose, '#b1ffc2', ice]

function season(p: Pen, heading: Heading, time: number, full: boolean) {
  const {
    box: [left, top, width, height],
    slot
  } = heading
  if (top + height < 0 || top > innerHeight || width <= 0) return
  const tint = tones[slot - 1] ?? ice
  p.save()
  p.translate(left, top)
  p.scale(width / 900, height / 300)
  p.beginPath()
  p.rect(2, 2, 896, 296)
  p.clip()
  p.globalCompositeOperation = 'lighter'
  for (let i = 0; i < (full ? 32 : 15); i++) {
    const u = (time * (0.079 + seed(i + 3) * 0.068) + seed(i + 16)) % 1
    const y = slot === 2 ? 214 - 243 * u : slot === 1 ? 285 - 225 * u : u * 323 - 13
    const x =
      (slot === 2 ? 400 + 158 * (seed(i) - 0.5) : 44 + seed(i) * 817) + Math.sin(i * 8 + u * 6) * 33
    if (x > 553 && x < 800 && y < 218) continue
    p.globalAlpha = wave(u) * (full ? 0.77 : 0.48)
    const r = 1.9 + seed(i + 8) * 4
    if (slot === 3 || slot === 4) petal(p, x, y, r * 2.8, time + i, tint, slot === 3 ? 1.6 : 0.86)
    else {
      glow(p, x, y, r * 1.9, tint, 0.48)
      star(p, x, y, r, i % 3 ? tint : gold)
    }
  }
  if (slot === 1 || slot === 2 || slot === 5) {
    p.globalAlpha = 0.15 + 0.08 * Math.sin(time * 2.4)
    const [x, y] = slot === 1 ? [445, 64] : slot === 2 ? [400, 141] : [542, 162]
    glow(p, x, y, 92, slot === 1 ? jade : gold)
  }
  p.restore()
}

function mist(p: Pen, w: number, h: number, time: number) {
  p.save()
  p.translate(w, h)
  const r = Math.min(290, w * 0.29, h * 0.4)
  p.globalAlpha = 0.11
  seal(p, r, time * 0.036, jade)
  p.globalAlpha = 0.055
  glow(p, -r * 0.48, -r * 0.3, r * 1.44, jade)
  p.restore()
  for (const side of [1, -1]) {
    p.save()
    p.translate(side === 1 ? 0 : w, h)
    p.scale(side, 1)
    for (let j = 0; j < 4; j++) {
      const length = w * (0.42 - j * 0.07)
      p.beginPath()
      p.moveTo(0, 0)
      for (let i = 0; i <= 120; i++) {
        const u = i / 120
        const s = 1 - u
        const height =
          Math.sin(u * 12 + j + side) + Math.sin(u * 41 - j) * 0.38 + seed(i + j) * 0.38 + 2.4
        p.lineTo(length * u, -h * (0.17 - j * 0.036) * s * height * 0.61)
      }
      p.closePath()
      p.fillStyle = ['#83bfd00b', '#64b6d50d', '#06172740', '#0818297a'][j]
      p.fill()
    }
    for (let i = 0; i < 19; i++) {
      const u = (time * (0.018 + seed(i + 7) * 0.04) + seed(i)) % 1
      const x = 13 + seed(i + 5) * w * 0.159 + 19 * Math.sin(u * 6.3 + i)
      p.globalAlpha = wave(u) * 0.48
      star(p, x, -h * u, 2 + (i % 5), i % 2 ? jade : gold)
    }
    p.restore()
  }
}

export function atmosphere(api: Plugin, host: HTMLElement) {
  const backdrop = api.layer === 'background'
  const canvas = document.createElement('canvas')
  canvas.className = backdrop ? 'am-air' : 'theme-motion-scene'
  const p = canvas.getContext('2d')
  if (!p) return
  host.append(canvas)
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = -Infinity
  let elapsed = 0
  const full = api.settings.themeMotion === 'full'
  const interval = backdrop ? 72 : 40

  function draw(time: number) {
    frame = 0
    if (!p || !active || document.hidden) return
    if (time - last >= interval) {
      elapsed += Math.min(100, time - last) / 1000
      last = time
      p.clearRect(0, 0, innerWidth, innerHeight)
      if (backdrop) mist(p, innerWidth, innerHeight, elapsed)
      else for (const heading of headings) season(p, heading, elapsed, full)
    }
    if (backdrop || headings.length) frame = requestAnimationFrame(draw)
  }

  function schedule() {
    if (!frame && active && !document.hidden) frame = requestAnimationFrame(draw)
  }

  function size() {
    const ratio = Math.min(
      devicePixelRatio,
      1.6,
      Math.sqrt(1600000 / Math.max(1, innerWidth * innerHeight))
    )
    canvas.width = innerWidth * ratio
    canvas.height = innerHeight * ratio
    canvas.style.width = '100vw'
    canvas.style.height = '100vh'
    p?.setTransform(ratio, 0, 0, ratio, 0, 0)
    schedule()
  }
  window.addEventListener('resize', size)
  document.addEventListener('visibilitychange', schedule)
  size()
  api.listen(({ type, value }) => {
    if (type === 'active') active = value === true
    if (type === 'layout') {
      headings = value.headings
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      if (!backdrop) last = -Infinity
    }
    if (type === 'active' || type === 'layout') schedule()
  })
}
