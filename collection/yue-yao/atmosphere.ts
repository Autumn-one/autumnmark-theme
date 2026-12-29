import { api, noise, reduced, type Heading, type Pen } from './api'
import { flash, frostStar, gold, pearl, petal } from './ink'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number) {
  if (w < 40 || h < 24 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 8)
  c.clip()
  const t = time + slot * 3
  const warm = slot === 2 || slot === 6
  const alpha = c.globalAlpha
  for (let i = 0; i < 32; i++) {
    const u = (noise(i + slot) + t * (.087 + .16 * noise(i + 6))) % 1
    const px = w * (.36 + noise(i + 17) * .66) + 18 * Math.sin(6 * u + i)
    const py = h * (slot === 5 ? 1 - u : u)
    if (px > (slot === 6 ? .54 : .612) * w && px < .89 * w && py < h * .82) continue
    c.globalAlpha = alpha * Math.sin(u * Math.PI)
    if (i % (warm ? 3 : 7) === 0) petal(c, px, py, 5 + noise(i) * 6, t * .64 + i, slot === 4)
    else if (i % 5 === 0 && slot === 1) frostStar(c, px, py, 7, .31 * t + i)
    else flash(c, px, py, 1.7 + noise(i + 12) * 4, slot === 5 ? gold : pearl)
  }
  c.restore()
}

function margins(c: Pen, t: number) {
  c.save()
  for (let i = 0; i < 36; i++) {
    const u = (noise(i + 19) + t * (.052 + noise(i) * .082)) % 1
    const edge = innerWidth * (.013 + .058 * noise(i + 1))
    const x = (i % 2 ? edge : innerWidth - edge) + 18 * Math.sin(u * 7 + i)
    const y = u * innerHeight
    c.globalAlpha = .38 * Math.sin(u * Math.PI)
    if (i % 4 === 0) frostStar(c, x, y, 5 + noise(i) * 5, u * 4)
    else if (i % 3 === 0) petal(c, x, y, 9, t * .53 + i)
    else flash(c, x, y, 3.8, i % 2 ? '#4883a4' : gold)
  }
  c.restore()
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
      c.globalAlpha = gentle ? .53 : .92
      for (const heading of headings) cover(c, heading, time)
    }
  }
  function update() {
    const paused = !active || document.hidden || (api.settings.themeMotionReduce && reduced.matches)
    if (paused || (!behind && !headings.length)) {
      cancelAnimationFrame(frame)
      frame = 0
      c.clearRect(0, 0, innerWidth, innerHeight)
    } else if (!frame) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.6, Math.sqrt(1700000 / Math.max(1, innerWidth * innerHeight)))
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
