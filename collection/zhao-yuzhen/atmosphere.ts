import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { blossom, disc, gold, jade, lilac, petal, star } from './brush'
import { snow } from './spring'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number, gentle: boolean) {
  if (w < 48 || h < 26 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  const size = Math.min(w / 810, h / 265, 1.7)
  const clock = t * (gentle ? .56 : 1)
  const phase = clock * .18 % 1
  const cold = slot === 2 || slot === 4
  const flame = slot === 5 || slot === 7
  const tone = slot === 6 ? lilac : flame ? gold : jade
  star(c, w * (.099 + phase * .296), h * .757, 10 * size * Math.sin(phase * Math.PI))
  for (let i = 0; i < (gentle ? 11 : 26); i++) {
    const u = (noise(i) + clock * (.068 + .113 * noise(i + 32))) % 1
    const left = w * (.33 + .32 * noise(i + 8)) + Math.sin(i + u * 6) * 16
    const top = h * (flame ? 1 - u : u)
    const r = Math.sin(u * Math.PI) * (4 + noise(i + 47) * 7) * size
    if (cold && i % 2) snow(c, left, top, r, i + 2 * u)
    else if ((flame || slot === 6) && i % 3) star(c, left, top, r * .77, tone)
    else if (i % 3) petal(c, left, top, r, i + u * tau)
    else disc(c, left, top, r * .2, gold)
  }
  c.restore()
}

function margins(c: Pen, t: number, gentle: boolean) {
  for (let i = 0; i < (gentle ? 9 : 21); i++) {
    const u = (noise(i) + t * (.025 + .034 * noise(i + 17))) % 1
    const inset = (.007 + noise(i + 19) * .058) * innerWidth
    const x = (i % 2 ? inset : innerWidth - inset) + Math.sin(i + u * 8) * 12
    const y = u * innerHeight
    c.globalAlpha = (gentle ? .25 : .43) * Math.sin(u * Math.PI)
    if (i % 6 === 0) blossom(c, x, y, 7.8, t * .59 + i)
    else if (i % 4 === 0) star(c, x, y, 5.7)
    else petal(c, x, y, 7 + noise(i + 7) * 8, t + i)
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
