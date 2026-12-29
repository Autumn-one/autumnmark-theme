import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { foam, gold, line, oval, pearl, petal, pink, ripples, star } from './ink'

function cover(c: Pen, { art: [x, y, w, h], slot, text }: Heading, time: number) {
  if (w < 40 || h < 24 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [5, 22])
  c.clip()
  const t = time + slot * .32
  const unit = Math.min(1.65, w / 715, h / 216)
  const alpha = c.globalAlpha
  for (let i = 0; i < 32; i++) {
    const u = (noise(i + 3) + t * (.09 + .09 * noise(i + 7))) % 1
    const speed = .6 + noise(i + 11) * .8
    const dx = Math.sin(u * 7 + i) * 13 * unit
    const px = w * (.09 + .96 * noise(i + 20) - .09 * u) + dx
    const py = h * (slot === 2 || slot === 6 ? 1 - u : u)
    if (px > w * .59 && px < w * .9 && py < h * .81) continue
    if (x + px > text[0] - 8 && x + px < text[0] + text[2] + 9 && y + py > text[1] - 8 && y + py < text[1] + text[3] + 9) continue
    c.globalAlpha = alpha * Math.sin(u * Math.PI)
    if (slot === 3 || (slot === 5 && i % 2 === 0)) {
      petal(c, px, py, 6.8 * unit * speed, i + u * 5)
    } else if (slot === 2) {
      oval(c, px, py, unit * 2 * speed, unit * 2.65 * speed, '#fba53f8c', '#dda254', .65)
    } else if (slot === 1 && i % 3 === 0) {
      line(c, px, py, px + 29 * unit, py - 6 * unit, '#ffdf91b5', unit * speed)
    } else {
      star(c, px, py, unit * (2.8 + 1.9 * Math.sin(t * 3 + i)), [gold, gold, pink, pink, foam, pearl][slot - 1])
    }
  }
  c.globalAlpha = alpha
  if (slot === 4) {
    const u = t * .33 % 1
    star(c, w * (.5 + .35 * u), h * .58, unit * 10 * Math.sin(u * Math.PI), pearl)
  } else if (slot === 5 || slot === 2) {
    ripples(c, w * .48, h * .9, unit * 87, t * .39 % 1, slot === 2)
  }
  c.restore()
}

function margins(c: Pen, t: number) {
  c.save()
  for (let i = 0; i < 24; i++) {
    const u = (noise(i + 16) + t * (.039 + .05 * noise(i))) % 1
    const edge = innerWidth * (.009 + .07 * noise(i + 22))
    const x = (i % 2 ? edge : innerWidth - edge) + 19 * Math.sin(10 * u + i)
    const y = innerHeight * u
    c.globalAlpha = Math.sin(u * Math.PI) * .54
    if (i % 3) petal(c, x, y, 3.5 + noise(i) * 4, tau * u + t * .42 + i)
    else star(c, x, innerHeight - y, 3 + 2 * Math.sin(15 * u), gold)
    if (u > .81) ripples(c, x, innerHeight * .88, 46, (u - .81) / .19)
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
    else if (message.type === 'layout') headings = message.value.headings
    else return
    update()
  })
  update()
}
