import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { dot, flare, frost, frostStar, gold, lilac, petal } from './light'
import { crescent } from './relics'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number, gentle: boolean) {
  if (w < 48 || h < 26 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [16, 3, 16, 3])
  c.clip()
  const scale = Math.min(w / 770, h / 245, 1.6)
  const clock = t * (gentle ? .55 : 1)
  const u = (clock * .22 + slot * .12) % 1
  const phase = Math.sin(u * Math.PI)
  const middle = w * .485
  const bottom = h * .76
  c.save()
  c.translate(middle, bottom)
  if (slot === 2 || slot === 6) {
    flare(c, (-.28 + .31 * u) * w, h * (-.56 + Math.sin(u * 3.5) * .01), phase * 15 * scale, frost)
  } else if (slot === 1 || slot === 5) {
    for (let i = 0; i < 3; i++) {
      const a = (clock * .18 + i / 3) % 1
      const r = 12 * Math.sin(a * Math.PI) * scale
      const left = w * .045 * Math.sin(i + a * 5)
      const top = h * (a * .88 - .68)
      if (slot === 1) petal(c, left, top, r, a * 4)
      else frostStar(c, left, top, r * .63, a * 2)
    }
  } else {
    for (let i = 0; i < (slot === 4 ? 3 : 1); i++) {
      const a = clock * .48 + i * tau / 3
      const r = (16 + Math.sin(a) * 3) * scale
      crescent(c, 7 * Math.sin(a), 5 * Math.cos(a), r, a, slot === 3)
    }
    flare(c, 0, 0, scale * (5 + phase * 4), slot >= 7 ? gold : lilac)
  }
  c.restore()
  for (let i = 0; i < (gentle ? 11 : 24); i++) {
    const v = (noise(i) + clock * (.056 + noise(i + 64) * .16)) % 1
    const left = w * noise(i + 142) + 11 * Math.sin(i + v * 5)
    if (left > w * .56 && left < w * .94) continue
    const top = h * v
    const r = (3 + noise(i + 31) * 4) * scale * Math.sin(Math.PI * v)
    if (i % 3 === 0) flare(c, left, top, r, slot % 2 ? gold : frost)
    else dot(c, left, top, r * .3, i % 2 ? lilac : '#fff')
  }
  c.restore()
}

function margins(c: Pen, t: number, gentle: boolean) {
  for (let i = 0; i < (gentle ? 10 : 26); i++) {
    const u = (noise(32 + i) + t * (.019 + .036 * noise(i + 7))) % 1
    const edge = (.012 + noise(i + 18) * .062) * innerWidth
    const x = (i % 2 ? edge : innerWidth - edge) + Math.sin(i + u * 7) * 13
    const y = u * innerHeight
    c.globalAlpha = (gentle ? .17 : .36) * Math.sin(u * Math.PI)
    if (i % 4 === 0) petal(c, x, y, 9 + 6 * noise(i), t * .83 + i)
    else if (i % 3 === 0) frostStar(c, x, y, 4.8, t * .46)
    else dot(c, x, y, 1 + 2 * noise(i), i % 2 ? lilac : gold)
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
    if (behind) margins(c, time, gentle)
    else {
      c.globalAlpha = gentle ? .52 : .89
      for (const heading of headings) cover(c, heading, time, gentle)
    }
  }
  function update() {
    const paused = api.settings.themeMotion === 'off' || !active || document.hidden || (api.settings.themeMotionReduce && reduced.matches)
    if (paused || (!behind && !headings.some(({ art: [, y, , h] }) => y < innerHeight && y + h > 0))) {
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
