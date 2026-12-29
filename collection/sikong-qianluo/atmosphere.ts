import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { bird, blue, dot, feather, gold, jade, silk, star } from './brush'
import { ripples } from './storm'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number, gentle: boolean) {
  if (w < 48 || h < 26 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [18, 4])
  c.clip()
  const size = Math.min(w / 810, h / 260, 1.6)
  const clock = t * (gentle ? .53 : 1)
  const phase = (clock * .246 + .12 * slot) % 1
  const warm = slot === 3 || slot === 5 || slot === 6
  star(c, w * (.068 + phase * .31), h * .815, size * 11 * Math.sin(phase * Math.PI), warm ? silk : gold)
  if (slot === 8 || slot === 4) {
    c.save()
    c.translate(w * .438, h * .886)
    ripples(c, clock * .19, 0, size * 72)
    c.restore()
  } else if (slot === 1 || slot === 5) {
    for (let i = 0; i < 3; i++) {
      const p = (phase + .12 * i) % 1
      bird(c, w * (.34 + .21 * p), h * (.34 - p * .26 + .049 * i),
        size * 17 * Math.sin(p * Math.PI), -.66, clock * 6 + i)
    }
  } else {
    for (let i = 0; i < (slot === 7 ? 7 : 4); i++) {
      const a = clock * .46 + i * tau / (slot === 7 ? 7 : 4)
      star(c, w * .459 + Math.cos(a) * h * .168, h * (.52 + .28 * Math.sin(a)), size * 7, warm ? silk : jade)
    }
  }
  for (let i = 0; i < (gentle ? 9 : 20); i++) {
    const u = (noise(i) + clock * (.045 + noise(i + 37) * .08)) % 1
    const left = w * (i % 3 ? .371 + .158 * noise(i + 21) : .943 + .049 * noise(i)) + 5 * Math.sin(tau * u + i)
    const top = h * (warm ? 1 - u : u)
    const r = (3 + noise(i + 89) * 5) * size * Math.sin(Math.PI * u)
    if (i % 5 === 0) feather(c, left, top, r * 2.9, clock * .84 + i, warm ? silk : jade)
    else star(c, left, top, r, i % 3 ? gold : blue)
  }
  c.restore()
}

function margins(c: Pen, t: number, gentle: boolean) {
  for (let i = 0; i < (gentle ? 12 : 27); i++) {
    const u = (noise(i) + t * (.022 + .035 * noise(i + 19))) % 1
    const inset = (.007 + noise(i + 24) * .066) * innerWidth
    const x = (i % 2 ? inset : innerWidth - inset) + Math.sin(i + u * 9) * 14
    const y = u * innerHeight
    c.globalAlpha = (gentle ? .19 : .39) * Math.sin(u * Math.PI)
    if (i % 3 === 0) feather(c, x, y, 16 + 13 * noise(i + 17), i + u * 6, i % 2 ? jade : blue)
    else if (i % 3 === 1) star(c, x, y, 7.3, gold)
    else dot(c, x, y, 1.3 + 2 * noise(i + 34), jade)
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
