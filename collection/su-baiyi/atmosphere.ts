import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { crystal, flake, flare, gold, line } from './brush'

function margin(c: Pen, time: number, count: number) {
  for (let i = 0; i < count; i++) {
    const u = (noise(i + 13) + time * (.055 + noise(i) * .1)) % 1
    const edge = 7 + noise(i + 12) * Math.min(86, innerWidth * .07)
    const x = (i % 2 ? edge : innerWidth - edge) + 9 * Math.sin(10 * u + i)
    const y = u * innerHeight
    c.globalAlpha = .41 * Math.sin(u * Math.PI)
    if (i % 6 === 0) flake(c, x, y, 4 + noise(i) * 5, u * tau)
    else if (i % 4 === 0) crystal(c, x, y, 3.7, i + time, true)
    else line(c, x, y, x + 1.5, y - 4, '#2b85be', 1.17)
  }
}

function trim(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number) {
  if (w < 40 || h < 24 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 7)
  c.clip()
  const warm = [2, 3, 4, 5].includes(slot)
  const landscape = [2, 4, 7].includes(slot)
  const t = time + slot * .71
  for (let i = 0; i < 38; i++) {
    const u = (noise(i) + t * (.14 + noise(i + 1) * .17)) % 1
    const a = Math.sin(u * Math.PI)
    const px = w * (.32 + noise(i + 26) * .69) + 9 * Math.sin(u * 8 + i)
    const py = h * (warm ? 1 - u : u)
    if (!landscape && px > w * .57 && px < w * .95) continue
    c.globalAlpha = a * .71
    if (warm) flare(c, px, py, 1.5 + 2.3 * noise(i + 6), gold)
    else if (i % 5 === 0) flake(c, px, py, 4 * a, t + i)
    else crystal(c, px, py, 3.6, u * tau)
  }
  const p = t * .19 % 1
  c.globalAlpha = .93 * Math.sin(p * Math.PI)
  const px = p * w
  line(c, px - 28, h - 3, px + 28, h - 3, '#ffecae', 1)
  flare(c, px, h - 3, 6, gold)
  c.restore()
}

export function atmosphere() {
  const behind = api.layer === 'background'
  const gentle = api.settings.themeMotion !== 'full'
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return
  const c: Pen = context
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
    if (now - last < (gentle || behind ? 49 : 32)) return
    time += Math.min(85, now - last) / 1000
    last = now
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (behind) margin(c, time, gentle ? 23 : 58)
    else for (const heading of headings) trim(c, heading, time)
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
  canvas.style.opacity = gentle ? '.58' : '1'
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
