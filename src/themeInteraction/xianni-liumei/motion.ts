import {
  type Pen,
  sin,
  cos,
  PI,
  seed,
  gold,
  jade,
  ruby,
  ice,
  feather,
  petal,
  streak,
  line,
  orbit
} from './art'
import { bindEditorWidth, type Heading, type Plugin } from './api'

function cover(c: Pen, { art: [x, y, width, height], slot }: Heading, time: number, full: boolean) {
  if (y + height < 0 || y > innerHeight || height <= 0) return
  const color = [ice, '#ff9db6', jade, gold, ruby][slot - 1] ?? gold
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, width, height, 5)
  c.clip()
  c.globalAlpha = full ? 0.88 : 0.6
  const threads = full ? 4 : 2
  for (let i = 0; i < threads; i++) {
    const phase = time * 0.69 + i * 0.45
    c.beginPath()
    c.moveTo(0, height * (0.92 + 0.04 * cos(phase)))
    c.bezierCurveTo(
      width * 0.28,
      height * (0.58 + 0.26 * sin(phase)),
      width * 0.62,
      height * 1.3,
      width,
      height * (0.65 + 0.27 * sin(phase + 2))
    )
    line(c, i % 2 ? color : gold, 0.72, 0.67)
  }
  if (slot === 2) {
    c.save()
    c.translate(width * 0.515, height * 0.808)
    c.scale(1, 0.12)
    for (let i = 0; i < 3; i++) {
      const u = (time * 0.32 + i / 3) % 1
      orbit(c, width * u * 0.18, color, 2.2, sin(PI * u))
    }
    c.restore()
  }
  for (let i = 0; i < (full ? 34 : 16); i++) {
    const u = (seed(i) + time * (0.04 + 0.07 * seed(i + 5))) % 1
    const left = width * (seed(i + 4) + sin(time * 0.45 + i) * 0.062)
    if (left > width * 0.55 && left < width * 0.8 && u < 0.72) continue
    c.save()
    c.globalAlpha *= sin(u * PI)
    if (i % 4 === 0 && slot < 3) {
      petal(c, left, height * u, time + i, 5 + 9 * seed(i), '#ff9eac')
    } else {
      const sy = slot < 3 ? height * u : height * (1 - u)
      streak(c, left, sy, 4 + 12 * sin(i * 5 + time) ** 2, color)
    }
    c.restore()
  }
  c.restore()
}

function margins(c: Pen, time: number) {
  for (let i = 0; i < 16; i++) {
    const u = (seed(i) + time * (0.024 + 0.016 * seed(i + 7))) % 1
    const inset = 12 + seed(i + 2) * Math.min(118, innerWidth * 0.1)
    c.save()
    c.globalAlpha = 0.33 * sin(u * PI)
    c.translate((i % 2 ? innerWidth - inset : inset) + 19 * cos(time * 0.38 + i), u * innerHeight)
    if (i % 4 < 2) feather(c, 1.2 * sin(time * 0.32 + i) + i, 40 + seed(i) * 53, 1.3)
    else petal(c, 0, 0, i + 4 * u, 9 + 8 * seed(i), ruby)
    c.restore()
  }
}

export function motion(api: Plugin) {
  const background = api.layer === 'background'
  const full = api.settings.themeMotion === 'full'
  const canvas = document.createElement('canvas')
  canvas.className = 'theme-motion-scene'
  const c = canvas.getContext('2d')
  if (!c) return
  document.body.append(canvas)
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = 0

  function resize() {
    const dpr = Math.min(
      devicePixelRatio,
      1.5,
      Math.sqrt(2100000 / Math.max(1, innerWidth * innerHeight))
    )
    canvas.width = innerWidth * dpr
    canvas.height = innerHeight * dpr
    canvas.style.width = '100vw'
    canvas.style.height = '100vh'
    c?.setTransform(dpr, 0, 0, dpr, 0, 0)
    update()
  }

  function draw(now: number) {
    frame = 0
    if (!active || document.hidden || !c) return
    if (now - last >= (full ? 40 : 62)) {
      last = now
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) margins(c, now / 1000)
      else for (const heading of headings) cover(c, heading, now / 1000, full)
    }
    if (background || headings.length) frame = requestAnimationFrame(draw)
  }
  function update() {
    last = -Infinity
    if (!frame) frame = requestAnimationFrame(draw)
  }
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', update)
  api.listen(({ type, value }) => {
    if (type === 'active') active = value === true
    else if (type === 'layout') {
      headings = value.headings
      bindEditorWidth(value.editorWidth)
    } else return
    update()
  })
  resize()
}
