import { api, noise, reduced, type Heading, type Pen } from './api'
import { butterfly, gold, iris, pulse, ripples, star, swallow } from './ink'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number) {
  if (w < 40 || h < 24 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 9)
  c.clip()
  const r = Math.min(w / 8, h * .45)
  const alpha = c.globalAlpha
  for (let i = 0; i < 27; i++) {
    const u = (noise(i) + t * (.1 + .17 * noise(i + 6))) % 1
    const px = w * (.37 + noise(i + 17) * .63) + .105 * r * Math.sin(u * 6 + i)
    const py = h * (1 - u)
    if (slot % 2 && px > .61 * w && px < .95 * w && py < h * .88) continue
    c.globalAlpha = alpha * pulse(u)
    if (slot === 2 && i % 7 === 0) swallow(c, (.29 + u * .53) * w, .33 * h - .24 * u * h, r * .18, -.23, t * 8)
    else if (slot === 6 && i % 8 === 0) butterfly(c, px, py, .22 * r, -.32, t * 4 + i)
    else star(c, px, py, 1.7 + noise(i + 2) * 3, i % 3 ? gold : iris, u * .72)
  }
  c.globalAlpha = alpha * .65
  if (slot === 4) {
    const u = t * .38 % 1
    star(c, w * (.73 - u * .39), h * (.31 + u * .57), .24 * r * pulse(u), '#ffffff')
    ripples(c, w * .39, h * .94, r * .78, t * .58 % 1)
  } else if (slot === 1 || slot === 3 || slot === 6) {
    const u = (t * .19 + slot * .13) % 1
    butterfly(c, (.38 + .21 * u) * w, (.78 - .18 * u + .09 * Math.sin(6 * u)) * h, r * .29 * pulse(u), .67, t * 4)
  }
  c.restore()
}

function margins(c: Pen, t: number, gentle: boolean) {
  c.save()
  const width = Math.min(innerWidth * .085, 98)
  for (let i = 0; i < (gentle ? 15 : 32); i++) {
    const u = (noise(i + 11) + t * (.039 + noise(i) * .039)) % 1
    const pad = width * (.55 + .27 * Math.sin(9 * u + i) + .3 * (noise(i) - .5))
    const x = i % 2 ? pad : innerWidth - pad
    const y = (1 - u) * innerHeight
    c.globalAlpha = (gentle ? .2 : .39) * pulse(u)
    if (i % 7 === 0) butterfly(c, x, y, 12 + 13 * noise(i + 1), .54 * Math.sin(i + t), t * 3.2 + i)
    else star(c, x, y, 2 + noise(i) * 4, i % 3 ? gold : iris)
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
    const paused = api.settings.themeMotion === 'off' || !active || document.hidden || (api.settings.themeMotionReduce && reduced.matches)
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
    else if (message.type === 'layout') {
      headings = message.value.headings
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
    } else return
    update()
  })
}
