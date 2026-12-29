import { api, type Heading, type Pen, reduced, size, surface } from './api'
import { fleck, glint, gold, gradient, halo, iris, jade, noise, rose, stroke, turn } from './ink'

const palette = [rose, '#fca4bc', '#ffc351', '#c2aaff', '#88cd81']

function margin(c: Pen, clock: number) {
  const w = innerWidth
  const h = innerHeight
  const band = Math.min(w * .085, 123)
  for (const side of [-1, 1]) {
    c.save()
    if (side === -1) {
      c.translate(w, h)
      c.rotate(Math.PI)
    }
    const phase = clock * .36 + side
    c.globalAlpha = .14
    const sway = (1.04 + .25 * Math.sin(phase)) * band
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.moveTo(-6, h * .04)
      c.bezierCurveTo(sway, h * .41, -sway * .47, h * .64, sway * .98, h + 14)
      c.bezierCurveTo(-sway * .55, h * .63, sway * (.66 + i * .071), h * .42, -6, h * .04)
      c.fillStyle = gradient(c, 0, 0, 0, h, '#ff82b100', '#ef87a5', '#ffedde', '#ca9cfa00')
      c.fill()
      stroke(c, i === 0 ? '#c48932' : '#e17aa3', .65)
    }
    c.restore()
  }
  for (let i = 1; i <= 46; i++) {
    const k = (noise(i) + clock * (.035 + noise(i + 3) * .062)) % 1
    const d = band * noise(i + 54) + Math.sin(clock * .54 + i) * 21
    const x = i % 2 ? w - d : d
    const y = k * (h + 36) - 18
    c.save()
    c.globalAlpha = Math.sin(Math.PI * k) * .43
    if (i % 3 === 0) fleck(c, x, y, 6 + noise(i + 4) * 7, k * 8 + i, '#e8879d', true)
    else glint(c, x, y, 2 + 5 * Math.cos(clock + i) ** 2, '#ce853c')
    c.restore()
  }
}

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number, gentle: boolean) {
  if (w <= 0 || h <= 0 || y + h < 0 || y > innerHeight) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [4, 24, 4, 24])
  c.clip()
  // Keep the portrait and title clear, even when cover-fit crops the landscape.
  c.beginPath()
  c.rect(0, 0, w * .55, h)
  c.rect(.89 * w, 0, .11 * w, h)
  c.rect(.55 * w, h * .79, w * .34, h * .21)
  c.clip()
  const color = palette[slot - 1]
  const phase = time * (gentle ? .49 : 1)
  const brightness = gentle ? .57 : .93
  c.globalAlpha = brightness
  if (slot === 1 || slot === 2) {
    c.beginPath()
    c.moveTo(0, .86 * h)
    const y1 = h * (.62 + .084 * Math.sin(phase))
    const y2 = h * (.96 + .08 * Math.sin(phase - .74))
    c.bezierCurveTo(w * .22, y1, w * .29, y2, w * .49, .78 * h)
    stroke(c, gradient(c, 0, 0, w * .49, 0, '#fff3bb00', slot === 1 ? '#ff95b5' : '#6ab8f9', '#fff4bb00'), 1.5)
    c.bezierCurveTo(w * .29, y2 - 12, w * .22, y1 + 18, 0, .86 * h)
    c.fillStyle = '#fff8cf7a'
    c.fill()
  }
  if (slot === 3) {
    const k = (phase * .39) % 1
    const px = w * (.24 + .19 * k)
    const py = h * (.06 + .26 * k)
    c.globalAlpha *= Math.sin(k * Math.PI)
    halo(c, px, py, 24, gold)
    glint(c, px, py, 16)
  }
  if (slot === 4) {
    c.save()
    c.translate(w * .42, h * .49)
    c.rotate(-.53)
    for (let i = 0; i < 3; i++) {
      const a = phase * .67 + i * turn / 3
      const r = h * .43
      c.beginPath()
      c.ellipse(0, 0, r, r * .41, 0, a - 1.44, a)
      stroke(c, '#ffdd8b', 1.3)
      halo(c, Math.cos(a) * r, Math.sin(a) * r * .41, 14, iris)
      glint(c, Math.cos(a) * r, Math.sin(a) * r * .41, 8)
    }
    c.restore()
  }
  const count = gentle ? 15 : 34
  for (let i = 0; i < count; i++) {
    const k = (phase * (.06 + .12 * noise(70 + i)) + noise(i + 7)) % 1
    const x = w * (i % 3 ? .36 + noise(i) * .18 : .88 + noise(i) * .12) + 11 * Math.sin(5 * k + i)
    const y = (slot === 1 ? 1 - k : k) * h
    c.globalAlpha = brightness * Math.sin(k * Math.PI)
    if (i % 4 === 1) fleck(c, x, y, h * .029, k * turn + i, color, slot === 2 || slot === 5)
    else glint(c, x, y, 2 + Math.cos(i + 2 * phase) ** 4 * 6, '#fff7ce')
  }
  const xx = (.04 + .93 * (.5 + .5 * Math.cos(.57 * phase))) * w
  c.globalAlpha = brightness
  halo(c, xx, h - 6, 23, slot === 5 ? jade : gold)
  glint(c, xx, h - 6, 8)
  c.restore()
}

export function atmosphere() {
  const background = api.layer === 'background'
  const gentle = api.settings.themeMotion === 'gentle'
  const c = surface(document.body, background ? 'am-air' : 'am-title-fx')
  c.canvas.classList.add('theme-motion-scene')
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = -Infinity

  function draw(now: number) {
    frame = 0
    if (now - last >= (gentle ? 62 : 39)) {
      last = now
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) margin(c, now / 1000)
      else for (const item of headings) cover(c, item, now / 1000, gentle)
    }
    frame = requestAnimationFrame(draw)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    c.clearRect(0, 0, innerWidth, innerHeight)
    last = -Infinity
    if (!active || document.hidden || (api.settings.themeMotionReduce && reduced.matches)) return
    if (background || headings.length) frame = requestAnimationFrame(draw)
  }

  function fit() {
    size(c)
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
