import { api, context, reduced, type Heading, type Pen } from './api'
import { crescent, glow, place, ring, seed, star, tint } from './jade'
import { blossom } from './water'

function sky(c: Pen, seconds: number) {
  const edge = Math.min(155, innerWidth * .13)
  c.globalAlpha = .24
  for (const side of [-1, 1]) {
    place(c, side === 1 ? 0 : innerWidth, innerHeight, 0, side, 1)
    for (let band = 0; band < 3; band++) {
      const wash = c.createLinearGradient(0, 0, edge * 1.45, 0)
      c.fillStyle = tint(wash, band === 1 ? '#58c0dc' : '#7adbd0', '#86cdef00')
      c.beginPath()
      c.moveTo(0, 0)
      for (let i = 0; i <= 28; i++) {
        const x = edge * i / 19
        const y = edge * (.36 + .11 * Math.cos(i * .54 + band) + .34 * band + .22 * seed(i + 63 * band))
        c.lineTo(x, -y * (1 - i / 32))
      }
      c.lineTo(edge * 1.5, 0)
      c.fill()
    }
    for (let i = 0; i < 21; i++) {
      const u = (seconds * (.014 + .024 * seed(i)) + seed(i + 1)) % 1
      const x = edge * (.54 + .42 * Math.sin(u * 5 + i * 35))
      const y = -u * innerHeight
      if (i % 7 === 0) blossom(c, x, y, .6, u * 9 + i)
      else star(c, x, y, (2 + seed(i + 45) * 6) * Math.sin(u * Math.PI), i % 3 ? '#229fbd' : '#d88a33')
    }
    c.restore()
  }
  place(c, innerWidth - edge * .45, innerHeight - edge * .7)
  crescent(c, edge * .29, -1.84 + .13 * Math.cos(seconds * .37))
  c.restore()
  c.globalAlpha = 1
}

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number, full: boolean) {
  if (w < 4 || h < 4 || y + h < 0 || y > innerHeight) return
  place(c, x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [4, 22, 4, 22])
  c.clip()
  c.globalAlpha = full ? .88 : .52
  for (let i = 0; i < (full ? 24 : 12); i++) {
    const phase = (seed(i + 41) + time * (.039 + seed(i) * .11)) % 1
    const px = w * (.426 + .59 * seed(i + 13)) + Math.sin(phase * 6 + i) * w * .041
    const py = h * (slot === 2 ? phase : 1 - phase)
    if (px > w * .625 && px < w * .849 && py < h * .7) continue
    const size = (h * .009 + seed(i + 83) * h * .021) * Math.sin(Math.PI * phase)
    if (slot === 2) blossom(c, px, py, size / 11, Math.PI * phase * 2 + i)
    else star(c, px, py, size, slot === 5 ? '#ffd147' : '#f2ffff', slot === 3 ? .78 : 0)
  }
  place(c, w * .532, h * .397)
  if (slot === 1 || slot === 4) {
    const angle = time * .8
    const r = Math.min(w * .071, h * .213)
    if (slot === 4) c.translate(-w * .017, -h * .087)
    glow(c, r * Math.cos(angle), r * Math.sin(angle), 18, '#68ffffb8')
    ring(c, r, '#faffff8a', 1, 1, 0, angle - 1.1, angle)
  } else if (slot === 3) {
    c.rotate(-.78)
    for (let i = 0; i < 4; i++) {
      const travel = (seed(i) + time * .24) % 1
      star(c, h * (travel - .5), h * (seed(i + 23) - .42), 16 * Math.sin(Math.PI * travel), '#c6feff')
    }
  } else if (slot === 5) {
    c.translate(0, -h * .26)
    for (let j = 0; j < 3; j++) {
      const u = (time * .12 + j / 3) % 1
      ring(c, h * (.42 + u * .32), '#ffffcf6c', 1.5, .28, -.25)
    }
  }
  c.restore()
  c.restore()
}

export function atmosphere() {
  const background = api.layer === 'background'
  const s = api.settings
  const canvas = document.createElement('canvas')
  canvas.className = 'theme-motion-scene ' + (background ? 'am-air' : 'am-title-fx')
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none'
  const c = context(canvas)
  document.body.append(canvas)
  let active = true
  let headings: Heading[] = []
  let timer = 0
  let frame = 0

  function draw() {
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (!active || document.hidden || s.themeMotion === 'off' || (s.themeMotionReduce && reduced.matches)) return
    if (!background && !headings.length) return
    const seconds = performance.now() / 1000
    if (background) sky(c, seconds)
    else for (const heading of headings) cover(c, heading, seconds, s.themeMotion === 'full')
    timer = window.setTimeout(refresh, background || s.themeMotion === 'gentle' ? 54 : 29)
  }

  function refresh() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(draw)
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.6, Math.sqrt(1680000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = innerWidth * ratio
    canvas.height = innerHeight * ratio
    c.scale(ratio, ratio)
    refresh()
  }

  api.listen(({ type, value }) => {
    if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      headings = value.headings
      refresh()
    } else if (type === 'active') {
      active = value === true
      refresh()
    }
  })
  reduced.addEventListener('change', refresh)
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', refresh)
  resize()
}
