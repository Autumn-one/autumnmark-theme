import { api, noise, reduced, type Heading, type Pen } from './api'
import { blue, flame, gleam, gold, ice, leaf, line, ring, white } from './ink'

function cover(c: Pen, { art: [x, y, w, h], slot, text }: Heading, time: number) {
  if (w < 40 || h < 24 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [4, 19])
  c.clip()
  const alpha = c.globalAlpha
  const speed = time * (slot === 6 ? .28 : .14)
  const size = Math.min(w / 680, h / 210, 1.65)
  const hue = [gold, blue, white, gold, ice, flame, ice][slot - 1]
  for (let i = 0; i < 36; i++) {
    const u = (noise(i + 9) + speed * (.58 + noise(i + 12))) % 1
    const phase = slot === 1 || slot === 2 || slot === 7 ? u : 1 - u
    const dx = w * (.015 + .94 * noise(i + 22)) + 12 * Math.cos(i + phase * 8) * size
    const dy = h * phase
    if (dx > w * .54 && dx < w * .93 && dy < h * .82) continue
    if (x + dx > text[0] - 12 && x + dx < text[0] + text[2] + 12 && y + dy > text[1] - 10 && y + dy < text[1] + text[3] + 12) continue
    c.globalAlpha = alpha * Math.sin(Math.PI * u) * .86
    if ((slot === 1 || slot === 2) && i % 3 === 0) {
      leaf(c, dx, dy, size * (5 + 4 * noise(i)), u * 7 + i)
    } else if (slot === 3 || slot === 6) {
      line(c, dx, dy, dx + size * (slot === 6 ? -3 : -23), dy + 10 * size, hue, size * 1.4)
    } else {
      gleam(c, dx, dy, size * (4 + 2.3 * Math.sin(i + u * 9)), hue)
    }
  }
  c.globalAlpha = alpha
  if (slot === 4 || slot === 6) {
    const u = (speed * 1.9) % 1
    gleam(c, w * (.47 + .49 * u), h * (.58 + .39 * u), size * 14 * Math.sin(u * Math.PI), white)
  } else if (slot === 5 || slot === 7) {
    const u = (speed * 2.9) % 1
    c.globalAlpha *= 1 - u
    ring(c, .47 * w, .92 * h, 86 * u * size, white, 1.1, .15)
  }
  c.restore()
}

function margins(c: Pen, time: number, gentle: boolean) {
  c.save()
  const count = gentle ? 12 : 25
  for (let i = 0; i < count; i++) {
    const u = (noise(i + 5) + time * (.025 + noise(i + 8) * .042)) % 1
    const edge = innerWidth * (.013 + .056 * noise(i + 16)) + 14 * Math.cos(13 * u + i)
    const x = i % 2 ? edge : innerWidth - edge
    c.globalAlpha = Math.sin(u * Math.PI) * (gentle ? .25 : .5)
    if (i % 3 === 0) leaf(c, x, u * innerHeight, 5 + noise(i) * 6, 6 * u + i)
    else gleam(c, x, (1 - u) * innerHeight, 3 + 2.2 * Math.sin(u * 13), i % 2 ? blue : gold)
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
    if (behind) margins(c, time, gentle)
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
