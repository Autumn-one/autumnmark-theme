import { api, type Heading, type Pen, reduced, resize, surface } from './api'
import { glow, gold, leaf, noise, rose, spark, stroke, tau, violet } from './ornament'

function wind(c: Pen, time: number, gentle: boolean) {
  const width = Math.min(innerWidth * .13, 164)
  c.save()
  c.globalAlpha = gentle ? .24 : .42
  for (let i = 0; i < (gentle ? 23 : 42); i++) {
    const u = (noise(i) + time * (.018 + noise(i + 13) * .04)) % 1
    const drift = width * (.08 + .66 * noise(i + 3) + .17 * Math.sin(u * 8 + i))
    const x = i % 2 ? drift : innerWidth - drift
    const y = (1 - u) * (innerHeight + 60) - 30
    const size = Math.sin(u * Math.PI) * (5 + 12 * noise(i + 10))
    if (i % 4 === 0) leaf(c, x, y, i + time * .69, size, i % 8 ? violet : rose, .8)
    else spark(c, x, y, size * .38, i % 3 ? '#c28739' : '#a04d94')
  }
  c.restore()
}

const tints = [rose, '#e09d31', violet, '#58d5f7', '#ff6228']

function title(c: Pen, { art: [x, y, w, h], slot }: Heading, clock: number, gentle: boolean) {
  if (h < 1 || w < 1 || x > innerWidth) return
  const color = tints[slot - 1]
  const t = clock * (gentle ? .54 : 1)
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 3)
  c.clip()
  c.globalAlpha = gentle ? .52 : .88
  // Leave the central strip of the portrait clear, including at the narrow-pane crop.
  for (let i = 0; i < (gentle ? 14 : 31); i++) {
    const phase = (noise(i + 15) + t * (.04 + .052 * noise(i))) % 1
    const a = t * .7 + i
    const px = w * ((i % 2 ? .4 : .876) + .125 * noise(i + 4) + .017 * Math.sin(a))
    const py = (phase * 1.18 - .09) * h
    const size = (3 + 2.7 * Math.sin(a * 3.3)) * Math.min(1.35, h / 168)
    if (slot === 1 && i % 4 === 0) leaf(c, px, py, a, 11 + size, rose, .72)
    else if (slot === 2 && i % 5 === 0) leaf(c, px, h - py, .6 * a, size + 12, '#ec9e25')
    else if (slot === 3 && i % 3 === 0) {
      c.beginPath()
      c.moveTo(px, py - size * 2)
      c.lineTo(px + 6, py + size)
      c.lineTo(px - 4, py + 9)
      c.closePath()
      c.fillStyle = '#f3ccff91'
      c.fill()
      stroke(c, '#fff7db', .9)
    } else if (slot === 4 && i % 2) {
      c.beginPath()
      c.moveTo(px, py)
      c.lineTo(px - 12, py + size * 5)
      stroke(c, '#d2f8ffa8', 1.1)
    } else if (slot === 5) {
      glow(c, px, h - py, size * 2.5, color)
      spark(c, px, h - py, size)
    } else spark(c, px, py, size, i % 3 ? '#fff4dc' : color)
  }
  const phase = (t * .066) % 1
  for (const side of [phase, 1 - phase]) {
    const px = w * side
    const py = h - 1 + Math.sin(phase * tau)
    glow(c, px, py, 34, color)
    spark(c, px, py, 12, gold)
  }
  c.restore()
}

export function atmosphere() {
  const background = api.layer === 'background'
  const root = document.createElement('div')
  root.className = 'theme-motion-scene'
  root.style.cssText = 'position:fixed;inset:0;pointer-events:none'
  if (background) {
    root.style.background = 'radial-gradient(ellipse at 0 80%, #ebb7e330, transparent 30%), radial-gradient(ellipse at 100% 33%, #f2c17a2e, transparent 26%)'
  }
  document.body.append(root)
  const c = surface(root, background ? 'am-air' : 'am-title-fx')
  const gentle = api.settings.themeMotion === 'gentle'
  let headings: Heading[] = []
  let active = true
  let pending = 0
  let previous = -Infinity

  function draw(now: number) {
    pending = 0
    if (!active || api.settings.themeMotion === 'off' || document.hidden || (api.settings.themeMotionReduce && reduced.matches)) return
    if (now - previous >= (gentle ? 58 : 38)) {
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) wind(c, now / 1000, gentle)
      else for (const heading of headings) title(c, heading, now / 1000, gentle)
      previous = now
    }
    if (background || headings.length) pending = requestAnimationFrame(draw)
  }
  function refresh() {
    cancelAnimationFrame(pending)
    c.clearRect(0, 0, innerWidth, innerHeight)
    previous = -Infinity
    pending = requestAnimationFrame(draw)
  }
  function fit() {
    resize(c, innerWidth, innerHeight)
    refresh()
  }
  fit()
  addEventListener('resize', fit)
  document.addEventListener('visibilitychange', refresh)
  reduced.addEventListener('change', refresh)
  api.listen(({ type, value }) => {
    if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      if (!background) {
        headings = value.headings.filter(({ art: [, y, , h] }) => y + h > 0 && y < innerHeight)
        refresh()
      }
    }
    if (type === 'active') {
      active = value === true
      refresh()
    }
  })
}
