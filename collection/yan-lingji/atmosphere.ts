import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { disc, flame, gold, ice, jade, orange, spark, stroke } from './brush'
import { ripples } from './water'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number, gentle: boolean) {
  if (w < 48 || h < 26 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [3, 24, 3, 24])
  c.clip()
  const size = Math.min(w / 810, h / 260, 1.5)
  const clock = t * (gentle ? .52 : 1)
  const phase = clock * .21 % 1
  const water = slot === 2 || slot === 5 || slot === 8
  if (water) {
    c.save()
    c.translate(w * .39, h * .82)
    ripples(c, phase, 0, size * 97, slot === 2 ? 4 : 2)
    c.restore()
  } else if (slot === 4 || slot === 6) {
    for (let j = 0; j < 6; j++) {
      const a = clock * .49 + j * tau / 6
      spark(c, w * .439 + Math.cos(a) * h * .187, h * (.461 + .187 * Math.sin(a)), size * 8)
    }
  } else if (slot === 3) {
    for (let j = 0; j < 33; j++) {
      const a = tau * j / 33
      const k = size * (47 + 4 * Math.sin(clock * 3))
      disc(c, .48 * w + k * Math.sin(a) ** 3, .44 * h - k * (.81 * Math.cos(a) - .35 * Math.cos(2 * a) - .12 * Math.cos(3 * a)), 1.44 * size, j % 2 ? gold : orange)
    }
  } else {
    spark(c, w * (.12 + phase * .21), h * .185, size * Math.sin(phase * Math.PI) * 12)
  }
  for (let i = 0; i < (gentle ? 13 : 28); i++) {
    const u = (noise(i) + clock * (.058 + noise(i + 93) * .117)) % 1
    const left = w * (.33 + .7 * noise(i + 21)) + Math.sin(u * 6 + i) * 11
    if (left > w * .55 && left < w * .92) continue
    const top = h * (1 - u)
    const r = (2 + noise(i + 36) * 5) * size * Math.sin(Math.PI * u)
    if (water && i % 2) {
      c.beginPath()
      c.arc(left, top, r, 0, tau)
      stroke(c, ice, .88)
    } else if (i % 4 === 0) flame(c, left, top, r * 2.1, clock + i)
    else spark(c, left, top, r, water)
  }
  c.restore()
}

function margins(c: Pen, t: number, gentle: boolean) {
  for (let i = 0; i < (gentle ? 11 : 24); i++) {
    const u = (noise(i) + t * (.021 + .04 * noise(i + 17))) % 1
    const inset = (.009 + noise(i + 19) * .074) * innerWidth
    const x = (i % 2 ? inset : innerWidth - inset) + Math.sin(i + u * 8) * 14
    const y = (1 - u) * innerHeight
    c.globalAlpha = (gentle ? .18 : .38) * Math.sin(u * Math.PI)
    if (i % 4 === 0) flame(c, x, y, 10 + noise(i + 12) * 9, t * .65 + i)
    else if (i % 3 === 0) spark(c, x, y, 5.7)
    else disc(c, x, y, 1.3 + noise(i + 7) * 1.7, i % 2 ? jade : orange)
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
