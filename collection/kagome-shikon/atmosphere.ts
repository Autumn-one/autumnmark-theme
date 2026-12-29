import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { arc, at, glow, gold, petal, rose, shard, shine } from './ink'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, seconds: number) {
  if (w < 45 || h < 30 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [5, 26, 5, 26])
  c.clip()
  const t = seconds + slot
  const size = Math.min(w * .086, h * .27)
  if (slot === 2) {
    const u = t * .28 % 1
    const px = w * (.56 + u * .43)
    const py = h * (.94 - .14 * u)
    glow(c, px, py, size * .33, '#ff9ede')
    shine(c, px, py, 10)
  } else if (slot === 4 || slot === 6) {
    at(c, w * (slot === 4 ? .93 : .57), h * .95, 1, -.04, () => {
      c.scale(1, .19)
      for (let i = 0; i < 5; i++) arc(c, size * (.57 + i * .5), '#c7fffccc', 2.7, t * .62 + i * 2.4, 2)
    })
  } else if (slot === 5) {
    const r = h * .31
    at(c, w * .55, h * .42, 1, 0, () => {
      for (let i = 0; i < 3; i++) {
        const a = t * .55 + i * tau / 3
        arc(c, r, '#fff1cc99', .9, a - .88, .88)
        shine(c, r * Math.cos(a), r * Math.sin(a), 8)
      }
    })
  }
  for (let i = 0; i < 22; i++) {
    const u = (noise(i + 41) + t * (.03 + noise(i) * .053)) % 1
    const px = w * (.41 + .59 * noise(i + 5)) + Math.sin(u * 8 + i) * size * .22
    const py = (slot === 4 || slot === 5 ? 1 - u : u) * h
    if (px > w * .58 && px < w * .89 && py < .78 * h) continue
    if (i % 3 === 1 && (slot === 3 || slot === 6)) petal(c, px, py, size * .14, u * 6 + i)
    else if (i % 5 === 2 && slot === 5) shard(c, px, py, size * .15, u * 4 + i)
    else if (slot === 1 && i % 3 === 0) {
      at(c, px, py, size * .11, 5 * u + i, () => {
        c.beginPath()
        c.ellipse(0, 0, 1.1, .42, 0, 0, tau)
        c.fillStyle = '#90c975'
        c.fill()
      })
    } else {
      const r = 2.4 + 1.9 * Math.cos(2 * t + i)
      glow(c, px, py, r * 1.7, gold)
      shine(c, px, py, r)
    }
  }
  c.restore()
}

function margins(c: Pen, t: number) {
  for (let i = 0; i < 28; i++) {
    const u = (noise(i + 19) + t * (.019 + noise(i) * .037)) % 1
    const edge = (.01 + .102 * noise(i + 3)) * innerWidth
    const x = (i % 2 ? innerWidth - edge : edge) + 14 * Math.sin(i + 7 * u)
    const y = u * innerHeight
    c.globalAlpha = Math.sin(u * Math.PI) * .33
    if (i % 3 === 0) petal(c, x, y, 6 + noise(i) * 5, t + i)
    else shine(c, x, y, 3 + Math.cos(t + i) * 2, i % 2 ? gold : rose)
  }
}

export function atmosphere() {
  const behind = api.layer === 'background'
  const gentle = api.settings.themeMotion !== 'full'
  const canvas = document.createElement('canvas')
  const pen = canvas.getContext('2d')
  if (!pen) return
  const c: Pen = pen
  canvas.className = behind ? 'am-air' : 'theme-motion-scene'
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  document.body.append(canvas)
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = 0
  let time = 0

  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (now - last < (gentle || behind ? 50 : 33) - 1) return
    time += Math.min(85, now - last) / 1000
    last = now
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (behind) margins(c, time)
    else {
      c.globalAlpha = gentle ? .52 : .89
      for (const heading of headings) cover(c, heading, time)
    }
  }
  function update() {
    const paused = api.settings.themeMotion === 'off' || !active || document.hidden || (api.settings.themeMotionReduce && reduced.matches)
    if (paused || (!behind && !headings.length)) {
      cancelAnimationFrame(frame)
      frame = 0
      c.clearRect(0, 0, innerWidth, innerHeight)
    } else if (!frame) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.6, Math.sqrt(1750000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = Math.round(innerWidth * ratio)
    canvas.height = Math.round(innerHeight * ratio)
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  resize()
  window.addEventListener('resize', resize)
  reduced.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
  api.listen(message => {
    if (message.type === 'active') active = message.value === true
    else if (message.type === 'layout') headings = message.value.headings
    else return
    update()
  })
}
