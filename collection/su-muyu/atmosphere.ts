import { api, noise, reduced, type Heading, type Pen } from './api'
import { bamboo, gold, line, ripple, silver, star } from './ink'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number) {
  if (w < 40 || h < 24 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 7)
  c.clip()
  const r = Math.min(w / 8, h * .45)
  const t = time + slot
  for (let i = 0; i < 47; i++) {
    const u = (noise(i) + t * (.28 + .24 * noise(i + 6))) % 1
    const px = w * (.38 + noise(i + 17) * .66) - u * r * .33
    const py = h * u
    if ([1, 3, 4].includes(slot) && px > .61 * w && px < .92 * w && py < h * .8) continue
    if (slot === 6) {
      if (i % 4 === 0) star(c, px, h - py, 2.8 * Math.sin(u * Math.PI), gold)
    } else {
      line(c, px, py, px - 1.5, py + h * .055, i % 3 ? '#edffff92' : '#09839146', .8)
    }
  }
  if (slot === 2 || slot === 6) {
    for (let i = 0; i < 6; i++) {
      ripple(c, w * (.34 + noise(i + 1) * .59), h * (.83 + noise(i + 8) * .17), r * .56, (noise(i) + t * .51) % 1)
    }
  }
  if (slot === 5) {
    const phase = t * .38 % 1
    star(c, .77 * w, phase * h * .84, 6 * Math.sin(phase * Math.PI), silver)
  }
  const k = t * .16 % 1
  star(c, w * (.205 + .19 * k), h * .19, 3.6 * Math.sin(k * Math.PI))
  c.restore()
}

function margins(c: Pen, t: number) {
  c.save()
  for (let i = 0; i < 49; i++) {
    const u = (noise(i + 19) + t * (.09 + noise(i) * .14)) % 1
    const edge = innerWidth * (.01 + .087 * noise(i + 1))
    const x = (i % 2 ? edge : innerWidth - edge) - u * 16
    const y = u * innerHeight
    c.globalAlpha = .3 * Math.sin(u * Math.PI)
    if (i % 9 === 0) bamboo(c, x + 17 * Math.sin(7 * u), y, 12, t * .61 + i)
    else line(c, x, y, x - .7, y + 12, '#337278', .86)
    if (u > .89) ripple(c, x, innerHeight * .9, 33, (u - .89) * 9)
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
