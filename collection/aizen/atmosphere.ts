import { api, noise, reduced, type Heading, type Pen, tau } from './api'
import { glint, gold, ice, ring, ripples, shard, teal, white } from './optics'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number) {
  if (w < 42 || h < 28 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  const t = time + slot
  const r = Math.min(h, w * .34)
  if (slot === 2) {
    c.save()
    c.translate(.55 * w, .867 * h)
    ripples(c, t * .41 % 1, w * .145, 0, white)
    glint(c, 0, 0, 7 + 2.2 * Math.sin(t * 4))
    c.restore()
  } else if (slot === 6) {
    const a = t * 1.4
    const x = w * .754
    const y = h * .51
    ring(c, x, y, .33 * r, .33 * r, '#9364ffba', 1.45, a, 2.65)
    glint(c, x + r * .33 * Math.cos(a), y + r * .33 * Math.sin(a), 8, white)
  }
  const landscape = slot === 2 || slot === 4 || slot === 6
  for (let i = 0; i < (landscape ? 32 : 13); i++) {
    const phase = (noise(i + 5) + t * (.08 + .09 * noise(i))) % 1
    const px = w * (.395 + noise(i + 11) * (landscape ? .6 : .134)) + 6 * Math.sin(phase * tau)
    const py = h * (1 - phase)
    const size = Math.sin(phase * Math.PI) * Math.min(6, r * .034)
    if (i % 3 || slot === 4) glint(c, px, py, size * .73, i % 2 ? white : gold)
    else shard(c, px, py, size, phase * 4 + i, slot === 6)
  }
  c.restore()
}

function margins(c: Pen, t: number) {
  c.save()
  const edge = Math.min(76, innerWidth * .047)
  for (let i = 0; i < 36; i++) {
    const phase = (noise(i) + t * (.048 + .052 * noise(i + 8))) % 1
    const x = (i % 2 ? innerWidth : 0) + (i % 2 ? -1 : 1) * edge * noise(i + 1) + Math.sin(i + phase * 5) * 5
    const y = innerHeight * (1 - phase)
    c.globalAlpha = (api.settings.themeMotion === 'full' ? .43 : .24) * Math.sin(phase * Math.PI)
    if (i % 3) shard(c, x, y, 3 + noise(i + 9) * 9, i + phase * 4)
    else glint(c, x, y, 6, i % 2 ? teal : ice)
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
}
