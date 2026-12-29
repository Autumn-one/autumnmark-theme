import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { blades, gold, maple, star, sword } from './forge'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number, gentle: boolean) {
  if (w < 48 || h < 26 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [4, 20, 4, 20])
  c.clip()
  const clock = t * (gentle ? .49 : 1)
  const size = Math.min(w / 800, h / 260, 1.48)
  const count = [1, 2, 5, 3, 1, 6, 10, 3][slot - 1] ?? 1
  for (let i = 0; i < count; i++) {
    const u = (clock * .173 + 1 - i * .061) % 1
    const left = (.025 + .535 * u) * w
    const top = (.89 - u * .24 + .065 * Math.sin(i * 2 + u * 6)) * h
    const id = slot === 8 ? 12 : (slot + i - 1) % 12
    c.save()
    c.globalAlpha *= Math.sin(u * Math.PI)
    sword(c, left, top, -.15 + .22 * Math.cos(i * 2 + u * 6), (56 - count * 1.8) * size, id, 58 * size)
    star(c, left + 22 * size, top - 3 * size, 7 * size, gold)
    c.restore()
  }
  for (let i = 0; i < (gentle ? 9 : 21); i++) {
    const u = (noise(i) + clock * (.046 + noise(i + 93) * .137)) % 1
    const left = w * (i % 2 ? .407 + .145 * noise(i + 27) : .926 + .07 * noise(i))
    const r = (2 + noise(i + 36) * 7) * size * Math.sin(Math.PI * u)
    if ((i + slot) % 5 === 0) maple(c, left, h * u, r * 2, u * 8 + i)
    else star(c, left, h * (1 - u), r, slot === 8 ? '#ff5006' : blades[(slot + i) % 12][1])
  }
  c.restore()
}

function margins(c: Pen, t: number, gentle: boolean) {
  for (let i = 0; i < (gentle ? 11 : 21); i++) {
    const u = (noise(i) + t * (.027 + .041 * noise(i + 17))) % 1
    const inset = (.009 + noise(i + 19) * .063) * innerWidth
    const x = (i % 2 ? inset : innerWidth - inset) + Math.sin(i + u * 8) * 14
    c.globalAlpha = (gentle ? .21 : .42) * Math.sin(u * Math.PI)
    if (i % 3 === 0) maple(c, x, u * innerHeight, 14 + noise(i + 12) * 9, u * 7 + i)
    else if (i % 5 === 0) sword(c, x, (1 - u) * innerHeight, -tau / 4 + Math.sin(i + u * 8) * .14, 47, i, 49)
    else star(c, x, u * innerHeight, 7)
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
