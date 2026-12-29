import { api, reduced, resize, surface, type Heading, type Pen } from './api'
import { feather, gold, noise, star, stroke } from './drawing'
import { gull, leaf } from './wings'

function margins(c: Pen, t: number, gentle: boolean) {
  const width = Math.min(innerWidth * .105, 123)
  for (const right of [false, true]) {
    c.save()
    if (right) {
      c.translate(innerWidth, 0)
      c.scale(-1, 1)
    }
    const shade = c.createLinearGradient(0, 0, width * 1.6, 0)
    shade.addColorStop(0, right ? '#9acadc32' : '#f8d69430')
    shade.addColorStop(1, '#fffdf800')
    c.fillStyle = shade
    c.fillRect(0, 0, width * 1.6, innerHeight)
    for (let i = 0; i < (gentle ? 7 : 15); i++) {
      const seed = i + (right ? 53 : 0)
      const p = (t * (.026 + noise(seed) * .036) + noise(seed * 9)) % 1
      const x = width * (.09 + .79 * noise(seed * 3)) + 14 * Math.sin(10 * p)
      const y = p * (innerHeight + 85) - 42
      c.globalAlpha = (gentle ? .19 : .32) * Math.sin(p * Math.PI)
      if (i % 5 === 0) feather(c, x, y, seed + p * 5, 20 + 21 * noise(seed), i === 5)
      else if (i % 3 === 0) leaf(c, x, y, p * 11, 7)
      else star(c, x, y, 3 + noise(seed) * 6, '#b48446', i + t)
    }
    c.restore()
  }
}

function chapter(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number, gentle: boolean) {
  if (w < 3 || h < 3 || y + h < 0 || y >= innerHeight) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(1, 1, w - 2, h - 2)
  c.clip()
  const scale = Math.min(1.5, w / 720)
  c.globalAlpha = gentle ? .34 : .76
  if (slot === 1) {
    for (let i = 0; i < 4; i++) {
      const p = (t * .046 + i * .025) % 1
      c.save()
      c.globalAlpha *= Math.sin(Math.PI * p)
      gull(c, (.28 + .3 * p) * w, (.22 + .04 * Math.sin(t + i) - i * .036) * h, -.13,
        (11 + 2 * i) * scale, .34 * Math.sin(6 * t + i))
      c.restore()
    }
  }
  for (let i = 1; i <= (gentle ? 12 : 26); i++) {
    const p = (noise(i + 5) + t * (.065 + noise(i) * .12)) % 1
    const a = noise(9 * i)
    // Restrict moving highlights to scenery and leave the portrait and editable text clear.
    const u = w * (i % 2 ? .4 + .18 * a : .86 + .14 * a)
    const v = p * h
    const r = (4 + noise(4 * i) * 9) * scale
    c.save()
    c.globalAlpha *= Math.sin(p * Math.PI)
    if (slot === 2) {
      leaf(c, u + 18 * Math.sin(7 * p), v, t * 2 + i, r * .92)
    } else if (slot === 3) {
      c.translate(u, h - v)
      c.rotate(-1.04)
      stroke(c, 'M0 0h' + r, 1.8, '#ff7d26')
      star(c, r, 0, r * .74, '#fffad3')
    } else if (slot === 4) {
      c.translate(u + 13 * Math.cos(8 * p), v)
      c.beginPath()
      c.arc(0, 0, r * .23, 0, Math.PI * 2)
      c.fillStyle = '#fff'
      c.fill()
      star(c, 0, 0, r * .55, '#fff', i + t)
    } else if (slot === 5) {
      const wave = (.68 + .23 * noise(i * 6) + .035 * Math.sin(i + t * 3)) * h
      star(c, u, wave, r * (.79 + .48 * Math.sin(i + 6 * t)), '#fff')
    } else if (i % 9 === 0) {
      feather(c, u, v, t * .8 + i, r * 2.2)
    } else {
      star(c, u, h - v, .49 * r, i % 2 ? gold : '#fff', i + t)
    }
    c.restore()
  }
  c.restore()
}

export function breeze() {
  const background = api.layer === 'background'
  const c = surface(background ? 'breeze' : 'am-title-fx theme-motion-scene')
  if (background) {
    c.canvas.style.setProperty('--gutter', 'max(56px, (100% - var(--editor-area-width, 100%)) / 2)')
    c.canvas.style.maskImage = 'linear-gradient(90deg, black, transparent var(--gutter), transparent calc(100% - var(--gutter)), black)'
  }
  const gentle = api.settings.themeMotion === 'gentle'
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = -Infinity
  function paint(now: number) {
    if (now - last > (background ? 68 : 40)) {
      last = now
      c.clearRect(0, 0, innerWidth, innerHeight)
      const t = now / (gentle ? 1730 : 1000)
      if (background) margins(c, t, gentle)
      else for (const heading of headings) chapter(c, heading, t, gentle)
    }
    frame = requestAnimationFrame(paint)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (!active || document.hidden || api.settings.themeMotion === 'off') return
    if (api.settings.themeMotionReduce && reduced.matches) return
    if (!background && !headings.length) return
    last = -Infinity
    frame = requestAnimationFrame(paint)
  }
  function fit() {
    resize(c, innerWidth, innerHeight, background ? 920000 : 1450000)
    refresh()
  }
  api.listen(message => {
    if (message.type === 'active') {
      active = message.value === true
      refresh()
    } else if (message.type === 'layout') {
      if (background) {
        document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      } else {
        headings = message.value.headings
        refresh()
      }
    }
  })
  addEventListener('resize', fit)
  document.addEventListener('visibilitychange', refresh)
  reduced.addEventListener('change', refresh)
  fit()
}
