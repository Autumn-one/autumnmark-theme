import { api, picture, type Heading, type Pen, reduced, resize, surface } from './api'
import { azure, bronze, butterfly, coral, flare, glint, gold, noise, pearl, shard, stroke, tau } from './jade'

function sky(c: Pen, clock: number) {
  for (let i = 0; i < 42; i++) {
    const u = (clock * (0.025 + noise(i) * 0.045) + noise(i + 12)) % 1
    const d = innerWidth * (0.015 + noise(i + 65) * 0.112)
    const x = (i % 2 ? d : innerWidth - d) + 18 * Math.sin(u * 9 + i)
    const y = (1 - u) * (innerHeight + 60) - 30
    c.save()
    c.globalAlpha = 0.46 * Math.sin(Math.PI * u)
    if (i % 8 === 0) butterfly(c, x, y, 10 + noise(i) * 9, clock * 6 + i, Math.cos(u * 9 + i) * 0.72)
    else if (i % 6 === 0) shard(c, x, y, 14, clock * 0.43 + i)
    else glint(c, x, y, 3 + Math.sin(i + clock * 3) * 2, i % 2 ? bronze : coral)
    c.restore()
  }
}

function title(c: Pen, { art, slot }: Heading, clock: number, gentle: boolean) {
  const [x, y, w, h] = picture(art)
  if (w < 1 || h < 1 || y + h < 0 || y > innerHeight || x > innerWidth) return
  c.save()
  c.beginPath()
  c.roundRect(...art, 4)
  c.clip()
  c.translate(x, y)
  c.globalAlpha = gentle ? 0.62 : 0.96
  const t = clock * (gentle ? 0.64 : 1)
  for (let i = 0; i < (gentle ? 12 : 28); i++) {
    const u = (t * (0.047 + noise(i) * 0.055) + noise(i + 18)) % 1
    const px = w * ((i % 2 ? 0.395 : 0.888) + 0.114 * noise(i + 45)) + h * 0.026 * Math.sin(8 * u)
    const py = (1.04 - 1.1 * u) * h
    const size = 4 + 3.8 * Math.sin(i * 6.47 + 3 * t)
    glint(c, px, py, size, i % 4 ? pearl : gold)
    if (slot === 5 && i % 5 === 0) shard(c, px, py, h * 0.068, t + i)
  }
  if (slot === 1) {
    const a = t * 1.15
    butterfly(
      c,
      w * 0.494 + h * 0.115 * Math.sin(a),
      h * (0.53 + 0.13 * Math.sin(2 * a)),
      h * 0.065,
      t * 7,
      0.6 * Math.cos(a)
    )
    flare(c, w * 0.512, h * 0.49, h * (0.1 + 0.07 * Math.sin(3 * t)))
  } else if (slot === 2) {
    c.translate(w * 0.49, h * 0.51)
    c.rotate(0.43)
    c.scale(1, 0.53)
    for (const a of [t * 1.75, t * 1.75 + Math.PI]) {
      const r = 0.427 * h
      c.beginPath()
      c.arc(0, 0, r, a - 1.75, a)
      stroke(c, gold, 1.35)
      flare(c, Math.cos(a) * r, Math.sin(a) * r, h * 0.131)
    }
  } else if (slot === 3) {
    const centres = [
      [0.386, 0.18],
      [0.463, 0.26],
      [0.519, 0.32],
      [0.558, 0.36],
      [0.59, 0.405],
      [0.617, 0.435]
    ]
    centres.forEach(([u, v], i) => {
      const f = Math.max(0, Math.cos(t * 3 - i * 0.85)) ** 5
      flare(c, u * w, v * h, f * h * 0.26)
      glint(c, u * w, v * h, 12 * f, pearl)
    })
  } else if (slot === 4) {
    c.translate(0.47 * w, 0.791 * h)
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.49 + i / 3) % 1
      c.save()
      c.globalAlpha *= 1 - u
      c.beginPath()
      c.ellipse(0, 0, w * 0.167 * u, h * 0.064 * u, 0, 0, tau)
      stroke(c, i === 0 ? coral : pearl, 1.6)
      c.restore()
    }
    flare(c, 0, 0, h * 0.156, azure)
  } else {
    for (let i = 0; i < 2; i++) {
      const a = t * 2 + i * Math.PI
      const px = 0.476 * w + h * 0.143 * Math.cos(a)
      const py = (0.35 + 0.11 * Math.sin(a * 2)) * h
      butterfly(c, px, py, 0.049 * h, a * 4, Math.cos(a), i === 1)
    }
  }
  c.restore()
}

export function atmosphere() {
  const background = api.layer === 'background'
  const root = document.createElement('div')
  root.className = 'theme-motion-scene'
  root.style.cssText = 'position:fixed;inset:0;pointer-events:none'
  if (background) {
    const mist = document.createElement('div')
    mist.style.cssText =
      'position:absolute;inset:0;background-position:center bottom;background-size:cover;opacity:.65;mask-image:linear-gradient(90deg,#000,transparent 26% 74%,#000)'
    mist.style.backgroundImage = 'url("' + api.media['pond.webp'] + '")'
    root.append(mist)
  }
  document.body.append(root)
  const c = surface(root, background ? 'am-air' : 'am-title-fx')
  const gentle = api.settings.themeMotion === 'gentle'
  let headings: Heading[] = []
  let active = true
  let pending = 0
  let previous = -Infinity

  function draw(now: number) {
    pending = 0
    if (!active || document.hidden || (api.settings.themeMotionReduce && reduced.matches)) return
    if (now - previous >= (gentle ? 58 : 38)) {
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) sky(c, now / 1000)
      else for (const heading of headings) title(c, heading, now / 1000, gentle)
      previous = now
    }
    if (background || headings.length) pending = requestAnimationFrame(draw)
  }
  function refresh() {
    cancelAnimationFrame(pending)
    c.clearRect(0, 0, innerWidth, innerHeight)
    previous = -Infinity
    pending = requestAnimationFrame(draw)
  }
  function fit() {
    resize(c, innerWidth, innerHeight)
    refresh()
  }
  fit()
  addEventListener('resize', fit)
  document.addEventListener('visibilitychange', refresh)
  reduced.addEventListener('change', refresh)
  api.listen(({ type, value }) => {
    if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      if (!background) {
        headings = value.headings
        refresh()
      }
    }
    if (type === 'active') {
      active = value === true
      refresh()
    }
  })
}
