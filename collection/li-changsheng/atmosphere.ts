import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { blossom, gold, jade, leaf, ripples, star } from './brush'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number, gentle: boolean) {
  if (w < 48 || h < 26 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [5, 17])
  c.clip()
  const scale = Math.min(w / 800, h / 260, 1.7)
  const time = t * (gentle ? .57 : 1)
  const p = (time * .23 + slot * .19) % 1
  const edge = slot === 8 ? .81 : .48
  const rise = slot === 3 || slot === 7
  const count = gentle ? 9 : 20
  if (slot === 4 || slot === 6 || slot === 8) ripples(c, w * edge, h * .88, time * .28, 61 * scale)
  star(c, w * (.055 + .32 * p), h * .816, 13 * scale * Math.sin(Math.PI * p))
  for (let i = 0; i < count; i++) {
    const u = (noise(i) + time * (.064 + .08 * noise(i + 25))) % 1
    const left = (i % 4 === 0 ? .953 : edge) * w + w * .046 * Math.sin(tau * u + i * .74)
    const top = h * (rise ? 1 - u : u)
    const size = (5 + noise(i + 43) * 8) * scale * Math.sin(u * Math.PI)
    if (rise || i % 3 === 0) star(c, left, top, size, i % 2 ? gold : jade)
    else if (slot === 1 || slot === 5 || i % 5 === 0) leaf(c, left, top, size * .9, u * 4 + i)
    else blossom(c, left, top, size * 1.2, u * 6 + i, true)
  }
  c.restore()
}

function margins(c: Pen, t: number, gentle: boolean) {
  for (let i = 0; i < (gentle ? 10 : 23); i++) {
    const p = (noise(i) + t * (.022 + .038 * noise(i + 19))) % 1
    const inset = (6 + noise(i + 24) * 47) * Math.min(1, innerWidth / 800)
    const x = (i % 2 ? inset : innerWidth - inset) + Math.sin(i + p * 9) * 14
    const y = p * innerHeight
    c.globalAlpha = (gentle ? .19 : .42) * Math.sin(p * Math.PI)
    if (i % 3 === 0) leaf(c, x, y, 6 + 7 * noise(i + 17), i + p * 6)
    else if (i % 3 === 1) star(c, x, y, 7, gold)
    else blossom(c, x, y, 13, p * 5 + i, true)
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
    else if (message.type === 'layout') {
      headings = message.value.headings
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
    } else return
    update()
  })
}
