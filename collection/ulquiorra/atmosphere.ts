import { api, noise, reduced, type Heading, type Pen } from './api'
import { amber, glint, glow, ink, jade, line, mint, shard } from './ink'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number) {
  if (w < 40 || h < 24 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [2, 18, 2, 18])
  c.clip()
  const opacity = c.globalAlpha
  const rain = slot === 3
  const light = slot === 5 ? amber : mint
  for (let i = 0; i < (rain ? 56 : 26); i++) {
    const u = (noise(i + 71) + t * (.04 + noise(i + 26) * .046) * (rain ? 5 : 1)) % 1
    const px = (.02 + .96 * noise(i + 12)) * w
    if (px < .42 * w && i % 4 !== 0) continue
    if (px > (slot === 5 ? .47 : .605) * w && px < .9 * w) continue
    const py = (slot === 4 || slot === 5 ? 1 - u : u) * h
    c.globalAlpha = opacity * Math.sin(u * Math.PI) * .83
    if (rain) line(c, px, py, px - .9, py + h * .09, i % 3 ? '#eefef9' : ink, .85)
    else if (slot === 5 || i % 3 === 0) shard(c, px + 7 * u, py, 2.7, 1.1 - u * 3, i % 2 ? ink : jade)
    else glint(c, px, py, 3.1 + 2 * Math.sin(i + t * 2), light, -.2)
  }
  c.globalAlpha = opacity * .75
  const sweep = (t / 7 + slot * .28) % 1
  const place = w * (.04 + .36 * sweep)
  const base = h * .834
  c.globalAlpha *= Math.sin(sweep * Math.PI)
  glow(c, place, base, .055 * h, light)
  glint(c, place, base, h * .05, slot === 5 ? '#c17641' : jade, -.13)
  c.restore()
}

function margins(c: Pen, t: number) {
  for (let i = 0; i < 35; i++) {
    const u = (noise(i + 53) + t * (.016 + noise(i) * .042)) % 1
    const edge = (.008 + .102 * noise(i + 7)) * innerWidth
    const x = (i % 2 ? innerWidth - edge : edge) + 9 * Math.sin(i + 6 * u)
    const y = u * innerHeight
    c.globalAlpha = Math.sin(u * Math.PI) * .29
    if (i % 3 === 0) shard(c, x, y, 2 + noise(i) * 6, t * .7 + i)
    else if (i % 3 === 1) line(c, x, y, x - .64, y + 14, jade, 1)
    else glint(c, x, y, 4.6, jade, i)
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
