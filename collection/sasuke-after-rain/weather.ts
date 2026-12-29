import { api, resize, surface, type Heading, type Pen } from './api'
import { bolt, leaf, noise, oval, star, stroke } from './brush'

function drizzle(c: Pen, time: number) {
  const w = innerWidth
  const h = innerHeight
  const edge = Math.min(137, w * .135)
  for (const right of [false, true]) {
    c.save()
    if (right) {
      c.translate(w, 0)
      c.scale(-1, 1)
    }
    const wash = c.createLinearGradient(0, 0, edge * 1.6, 0)
    wash.addColorStop(0, right ? '#c7c8fe42' : '#afdaf942')
    wash.addColorStop(1, '#d7ebff00')
    c.fillStyle = wash
    c.fillRect(0, 0, edge * 1.6, h)
    for (let i = 1; i <= 34; i++) {
      const seed = i + (right ? 51 : 0)
      const speed = .11 + noise(seed) * .13
      const p = (time * speed + noise(seed * 7)) % 1
      const x = edge * noise(seed * 3) + Math.sin(4 * p) * 14
      const y = p * (h + 44) - 22
      c.globalAlpha = .4 * (1 - x / (edge + 36))
      if (i % 9 === 0) {
        leaf(c, x, y, 9 + 4 * Math.sin(i), seed + time, '#c73645')
      } else if (i % 5 === 0) {
        stroke(c, oval(x, h * noise(seed * 8), 5 + p * 34, 1 + 7 * p), 1.2, '#819dea')
      } else {
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + (right ? -3 : 3), y - 20)
        c.strokeStyle = '#75abea'
        c.lineWidth = .84
        c.stroke()
      }
    }
    c.restore()
  }
}

function chapter(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number) {
  if (w < 1 || h < 1 || y + h < 0 || y >= innerHeight) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(1, 1, w - 2, h - 2)
  c.clip()
  const scale = Math.min(1.3, w / 720)
  const seed = Math.floor(t * 9)
  const gentle = api.settings.themeMotion === 'gentle'
  const flash = Math.max(0, Math.cos(t * 1.06)) ** 18
  c.globalAlpha = gentle ? .28 : .66
  for (let i = 0; i < (gentle ? 9 : 21); i++) {
    const p = (noise(i + 7) + t * (.085 + noise(i) * .12)) % 1
    const a = i % 2 === 0 ? .33 + .21 * noise(i + 4) : .86 + .15 * noise(i + 4)
    const u = w * (a - .045 * Math.sin(4 * p))
    const v = (1 - p) * h
    c.save()
    c.globalAlpha *= Math.sin(p * Math.PI)
    if (slot === 5) {
      leaf(c, u, h - v, (7 + noise(i) * 8) * scale, t * 1.35 + i, i % 2 ? '#ed9628' : '#df3925')
    } else if (slot === 3) {
      const rainY = (p * 4 % 1) * h
      c.beginPath()
      c.moveTo(u, rainY)
      c.lineTo(u - 6 * scale, rainY + 28 * scale)
      c.lineWidth = 1.2
      c.strokeStyle = '#e8ffff'
      c.stroke()
    } else {
      const hue = slot === 2 ? '#ff9a2e' : slot === 4 ? '#ffefaa' : '#b3fcff'
      c.translate(u, v)
      c.rotate(slot === 2 ? 1.9 : -.38)
      const r = scale * (4 + noise(i * 3) * 16)
      star(c, 0, 0, r, hue)
      star(c, 0, 0, r * .5)
    }
    c.restore()
  }
  if (flash > .02 && (slot === 1 || slot === 3 || slot === 4)) {
    c.globalAlpha *= flash
    if (slot === 3) bolt(c, .41 * w, 0, -.13 * w, .8 * h, seed, 1.36, '#0092ba')
    else bolt(c, w, h * .49, -.23 * w, .52 * h, seed, 1.52, slot === 1 ? '#0b9afe' : '#953cff')
  }
  c.restore()
}

export function weather() {
  const backdrop = api.layer === 'background'
  const c = surface(backdrop ? 'rain' : 'am-title-fx')
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = -Infinity
  function refresh() {
    cancelAnimationFrame(frame)
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (active && !document.hidden && (backdrop || headings.length)) {
      last = -Infinity
      frame = requestAnimationFrame(paint)
    }
  }
  function paint(now: number) {
    if (now - last > (backdrop ? 60 : 40)) {
      last = now
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (backdrop) drizzle(c, now / 1000)
      else for (const heading of headings) chapter(c, heading, now / 1000)
    }
    frame = requestAnimationFrame(paint)
  }
  function fit() {
    resize(c, innerWidth, innerHeight, backdrop ? 910000 : 1450000)
    refresh()
  }
  api.listen(message => {
    if (message.type === 'active') {
      active = message.value === true
      refresh()
    } else if (!backdrop && message.type === 'layout') {
      headings = message.value.headings
      refresh()
    }
  })
  addEventListener('resize', fit)
  document.addEventListener('visibilitychange', refresh)
  fit()
}
