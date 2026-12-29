import { api, drawingSurface, resize, type Heading } from './api'
import { disk, glint, ring, seed, stroke, type Pen } from './ink'

function air(c: Pen, sec: number, width: number, height: number) {
  for (let i = 0; i < 86; ++i) {
    const u = (seed(i) + sec * (.09 + seed(i + 84) * .13)) % 1
    const side = seed(i + 50) ** 1.6 * .26
    const x = width * (i % 2 ? side : 1 - side) + 19 - u * 38
    const y = height * u
    const len = 10 + seed(i + 1) * 24
    stroke(c, i % 3 ? '#45659d22' : '#9073ae35', 1, x, y, x + len * .16, y - len)
    if (i % 4 === 0) {
      const t = (u * 3) % 1
      const r = 32 * t
      c.save()
      c.globalAlpha = Math.sin(t * Math.PI) * .34
      ring(c, width * (i % 2 ? side : 1 - side), seed(i + 61) * height, r, '#a884c1', .9, r * .27)
      c.restore()
    }
  }
}

function weather(c: Pen, sec: number, heading: Heading, gentle: boolean) {
  const { art: [x, y, w, h], slot } = heading
  if (w < 1 || h < 1 || y + h < 0 || y > innerHeight) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  c.globalAlpha = gentle ? .56 : .85
  for (let i = 0; i < (gentle ? 20 : 42); ++i) {
    const speed = .5 + seed(i) * .5
    const u = (seed(i + 8) + sec * speed * (slot === 1 ? .8 : .18)) % 1
    const px = seed(i + 91) * w
    const py = seed(i + 28) * h
    if (slot === 1) {
      const sy = h * u
      stroke(c, '#fff9', .6 + seed(i), px - sy * .18, sy, px - sy * .18 + 4, sy - 21)
    } else if (slot === 3) {
      const a = i + sec * .37 * speed
      const d = w * (.046 + seed(i + 17) * .2)
      const left = w * .565 + Math.cos(a) * d
      const top = h * .2 + Math.sin(a) * d * .29 - Math.cos(a) * d * .28
      if (i % 7) disk(c, left, top, 1 + speed, '#ebe1ffcf')
      else glint(c, left, top, 4 * speed, '#c195ff')
    } else if (slot === 4) {
      const r = 12 + u * w * .48
      const a = i * .58
      const left = w * .53 + Math.cos(a) * r
      const top = h * .43 + Math.sin(a) * r
      stroke(c, '#fff9', speed * 1.7, left, top, left + Math.cos(a) * 11, top + Math.sin(a) * 11)
      disk(c, left, top, 2.4 * speed, '#fffe')
    } else {
      const left = .63 * px + 12 * Math.sin(u * 5 + i)
      const top = slot === 2 ? py + 5 * Math.sin(u * 6.28) : (1 - u) * h
      const r = Math.sin(u * Math.PI) * speed
      if (i % 4) disk(c, left, top, r * 2.8, '#fffce2')
      else glint(c, left, top, r * 9 + .1, slot === 2 ? '#ffab68' : '#85e7ac')
    }
  }
  c.restore()
}

export function atmosphere() {
  const background = api.layer === 'background'
  const pen = drawingSurface(document.body, background ? 'am-air' : 'theme-motion-scene')
  const gentle = api.settings.themeMotion === 'gentle'
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = 0

  function tick(now: number) {
    frame = 0
    if (!active || (!background && !headings.length)) return
    if (now - last >= (gentle ? 60 : 38)) {
      last = now
      pen.clearRect(0, 0, innerWidth, innerHeight)
      if (background) air(pen, now / 1000, innerWidth, innerHeight)
      else for (const heading of headings) weather(pen, now / 1000, heading, gentle)
    }
    frame = requestAnimationFrame(tick)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    pen.clearRect(0, 0, innerWidth, innerHeight)
    last = 0
    if (active) frame = requestAnimationFrame(tick)
  }

  function fit() {
    resize(pen, innerWidth, innerHeight, background ? 850000 : 1350000)
    refresh()
  }

  fit()
  window.addEventListener('resize', fit)
  api.listen(message => {
    if (message.type === 'active') {
      active = message.value === true
      refresh()
    }
    if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      if (!background) {
        headings = message.value.headings
        refresh()
      }
    }
  })
}
