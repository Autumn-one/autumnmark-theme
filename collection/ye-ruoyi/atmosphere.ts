import { api, noise, reduced, type Heading, type Pen } from './api'
import { arc, gold, leaf, mint, petal, place, silk, star, stroke } from './brush'
import { dipper } from './scores'
import { lantern } from './scenes'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number) {
  if (w < 40 || h < 24 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [20, 4])
  c.clip()
  const s = Math.min(w / 780, h / 242)
  const pulse = Math.sin(t * 1.5)
  if (slot === 1) {
    place(c, w * .42, h * .86, 0, s, () => {
      c.scale(1, .18)
      for (let j = 0; j < 3; j++) arc(c, 8 + 42 * ((t * .47 + j / 3) % 1), silk, 2.2)
    })
  } else if (slot === 2) {
    for (let i = 0; i < 4; i++) star(c, (.49 + .024 * i) * w, (.17 + i * .048) * h, (4 + 3 * Math.sin(i + t)) * s)
  } else if (slot === 3) {
    lantern(c, .549 * w, (.21 + pulse * .017) * h, s * .52, .09 * pulse)
    lantern(c, .594 * w, (.34 - pulse * .024) * h, s * .34, -.13 * pulse)
  } else if (slot === 4) {
    place(c, .62 * w, .73 * h, -.24, s, () => {
      c.scale(1, .26)
      arc(c, 96 + 9 * pulse, mint, 4, .2 + pulse * .33, 2.3)
      arc(c, 101 + 9 * pulse, silk, 2, .25 + pulse * .33, 2.3)
    })
  } else if (slot === 5) {
    place(c, w * .54, h * .28, .04 * pulse, s, () => dipper(c, .74 + pulse * .21, .76))
  } else {
    place(c, .95 * w, -.18 * h, .04 * pulse, s, () => {
      arc(c, 96 + 9 * pulse, gold, 1.3, 1.34, 1.3)
      arc(c, 106 + 9 * pulse, silk, 1, 1.53, 1.16)
    })
  }
  for (let i = 0; i < 28; i++) {
    const u = (noise(i + 53) + t * (.043 + .061 * noise(i))) % 1
    const px = ((i % 3 ? .48 : 0) + noise(i + 17) * (i % 3 ? .54 : .17)) * w - .055 * u * w
    const py = (slot === 3 || slot === 5 ? 1 - u : u) * h
    if ((px > .625 * w && px < .92 * w && py < .82 * h) || (px < .45 * w && py > .24 * h && py < .75 * h)) continue
    if (slot === 1 && i % 2 === 0) {
      c.beginPath()
      c.moveTo(px, py)
      c.lineTo(px - 3 * s, py + 13 * s)
      stroke(c, '#ffffffb0', 1)
    } else if (i % 3 === 0) petal(c, px, py, t + i, 12 * s, Math.cos(t * 1.3 + i))
    else star(c, px, py, s * (3 + Math.cos(2 * t + i) * 2), i % 2 ? mint : gold)
  }
  star(c, (.15 + (t * .048 % .27)) * w, h * (.694 + pulse * .026), 6 * s)
  c.restore()
}

function margins(c: Pen, time: number, count: number) {
  for (let i = 0; i < count; i++) {
    const u = (time * (.025 + .028 * noise(i)) + noise(i + 14)) % 1
    const inset = (.01 + .08 * noise(i + 6)) * innerWidth
    const x = (i % 2 ? innerWidth - inset : inset) + 14 * Math.sin(i + u * 9)
    const y = innerHeight * u
    c.globalAlpha = Math.sin(u * Math.PI) * .38
    if (i % 4 === 0) leaf(c, x, y, i + time * .47, 7.5)
    else if (i % 3 === 0) star(c, x, y, 4.5 + 1.7 * Math.cos(time + i))
    else petal(c, x, y, i + time * .63, 8 + 8 * noise(i + 17), Math.cos(time + i))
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
    if (behind) margins(c, time, gentle ? 13 : 28)
    else {
      c.globalAlpha = gentle ? .51 : .84
      for (const heading of headings) cover(c, heading, time)
    }
  }

  function update() {
    const paused = !active || api.settings.themeMotion === 'off' || document.hidden ||
      (api.settings.themeMotionReduce && reduced.matches)
    if (paused || (!behind && !headings.length)) {
      cancelAnimationFrame(frame)
      frame = 0
      c.clearRect(0, 0, innerWidth, innerHeight)
    } else if (!frame) frame = requestAnimationFrame(draw)
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.65, Math.sqrt(1750000 / Math.max(1, innerWidth * innerHeight)))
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
