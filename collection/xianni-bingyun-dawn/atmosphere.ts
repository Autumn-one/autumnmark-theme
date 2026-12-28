import { api, type Heading, type Pen, reduced, resize, surface } from './api'
import { gold, halo, ice, line, noise, plume, prism, red, star, tau } from './crystal'

function snowfall(c: Pen, clock: number) {
  const w = innerWidth
  const h = innerHeight
  for (let i = 0; i < 52; i++) {
    const phase = (clock * (.023 + .036 * noise(i)) + noise(i + 10)) % 1
    const distance = 14 + noise(i + 52) * w * .13
    const x = (i % 2 ? distance : w - distance) + Math.sin(phase * 8 + i) * 26
    const y = phase * (h + 100) - 50
    c.save()
    c.globalAlpha = .46 * Math.sin(phase * Math.PI) ** .5
    if (i % 12 === 0) plume(c, x, y, clock * .32 + i, 25 + noise(i) * 18, i === 12)
    else if (i % 3 === 0) prism(c, x, y, phase * 6 + i, 11, 1.55)
    else star(c, x, y, 3 + noise(i + 71) * 4, i % 7 ? '#499dbb' : gold)
    c.restore()
  }
}

function title(c: Pen, { art: [x, y, w, h], slot }: Heading, clock: number, gentle: boolean) {
  if (h < 1 || w < 1 || y + h < 0 || y > innerHeight || x > innerWidth) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 3)
  c.clip()
  c.globalAlpha = gentle ? .53 : .92
  const t = clock * (gentle ? .56 : 1)
  const count = gentle ? 12 : 27
  for (let i = 0; i < count; i++) {
    const p = (noise(i) + t * (.04 + .05 * noise(i + 40))) % 1
    const a = i + t * .5
    const px = w * (i % 2 ? .35 + .15 * noise(i + 8) : .83 + .17 * noise(i + 8)) + 12 * Math.sin(a)
    const py = (p * 1.2 - .1) * h
    const size = 3.2 + 2.1 * Math.sin(a * 4.3)
    if (i % 6 !== 0) {
      star(c, px, py, size)
      continue
    }
    if (slot === 1) plume(c, px, py, Math.sin(a) * 1.5 + .7, h * .105)
    if (slot === 2) prism(c, px, py, a, h * .078, 1.6)
    if (slot === 4) prism(c, px, h - py, i % 2 ? -.8 : .9, h * .16, .61)
    if (slot === 5) {
      c.save()
      c.translate(px, py)
      c.rotate(a)
      c.beginPath()
      c.ellipse(0, 0, 3.2, 5 * Math.cos(a) ** 2 + 1, 0, 0, tau)
      c.fillStyle = '#ffd2d7'
      c.fill()
      c.restore()
    }
  }
  if (slot === 3 || slot === 5) {
    const centre = slot === 3 ? .34 : .485
    const d = slot === 3 ? .175 : .046
    const a = t * (slot === 3 ? .6 : .98)
    const orbit = (f: number) => {
      const r = a + f
      return { x: (centre + d * Math.cos(r)) * w, y: (.71 + Math.sin(r) * .094 - .061 * Math.cos(r)) * h }
    }
    const first = orbit(0)
    const last = orbit(Math.PI)
    c.beginPath()
    if (slot === 3) {
      c.ellipse(w * centre, h * .71, w * d, h * .094, -.115, a - 2.8, a)
      line(c, '#ffdf92cc', 1.3)
    } else {
      c.moveTo(first.x, first.y)
      c.quadraticCurveTo(centre * w, h * .88, last.x, last.y)
      line(c, '#d7505abc', 1)
      halo(c, last.x, last.y, 15, red)
      star(c, last.x, last.y, 9)
    }
    halo(c, first.x, first.y, 18, gold)
    star(c, first.x, first.y, 10)
  }
  const light = (.5 + .49 * Math.sin(t * .45)) * w
  halo(c, light, h, 36, slot === 4 ? ice : '#ffd489', .55)
  star(c, light, h - 1, 9)
  c.restore()
}

export function atmosphere() {
  const background = api.layer === 'background'
  const root = document.createElement('div')
  root.className = 'theme-motion-scene'
  root.style.cssText = 'position:fixed;inset:0;pointer-events:none'
  if (background) {
    const mist = document.createElement('div')
    mist.style.cssText = 'position:absolute;inset:0;background-position:center bottom;background-size:cover;opacity:.24;mask-image:linear-gradient(90deg,#000,transparent 23% 77%,#000)'
    mist.style.backgroundImage = 'url("' + api.media['lake.webp'] + '")'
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
      if (background) snowfall(c, now / 1000)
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
