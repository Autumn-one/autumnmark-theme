import type { Heading, Plugin } from './api'
import { glow, gold, line, turn, violet, type Pen } from './ink'

const pigments = [violet, '#a8d8ff', '#88efba', '#ff6b43', '#ffe2ff', gold]
function weather(c: Pen, { art: [left, top, width, height], slot }: Heading, time: number) {
  const color = pigments[slot - 1] ?? violet
  c.save()
  c.translate(left, top)
  c.beginPath()
  c.rect(0, 0, width, height)
  c.clip()
  const rain = slot === 2
  const drift = slot === 4 || slot === 5
  const count = rain ? 68 : 22
  for (let i = 0; i < count; i++) {
    const speed = 0.055 + i % 5 * 0.013
    const cycle = (i * 0.618 + time * (rain ? speed * 16 : speed)) % 1
    const x = (0.08 + (i * 0.379 % 0.9)) * width + (rain ? -cycle * 44 : Math.sin(time + i) * 13)
    const y = (rain || drift ? cycle : 1 - cycle) * height
    c.globalAlpha = Math.sin(cycle * Math.PI) * (x < width * 0.43 ? 0.43 : 0.79)
    if (rain) {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - 2.8, y + 12)
      line(c, '#d3eaff77', 0.75)
    } else if (drift) {
      c.save()
      c.translate(x, y)
      c.rotate(time * 1.7 + i)
      c.beginPath()
      c.ellipse(0, 0, 1 + Math.sin(time + i), 3.8, 0.7, 0, turn)
      c.fillStyle = color
      c.fill()
      c.restore()
    } else {
      glow(c, x, y, 5 + i % 5, color, 0.86)
      c.fillStyle = i % 3 ? '#fff0bb' : color
      c.fillRect(x, y, 1.8, 1.8)
    }
  }
  c.restore()
}

function margins(c: Pen, width: number, height: number, time: number) {
  for (const side of [0, 1]) {
    c.save()
    c.translate(side * width, 0)
    c.scale(side ? -1 : 1, 1)
    const y = height * (0.45 + Math.sin(time * 0.21 + side * 3.2) * 0.46)
    glow(c, 0, y, Math.min(242, width / 3), '#9355db', 0.12)
    for (let row = 0; row < 24; row++) {
      for (let col = 0; col < 4; col++) {
        c.beginPath()
        c.arc(col * 21 + row % 2 * 10.5, y + (row - 12) * 9, 11, 0.23, 2.91)
        c.globalAlpha = 0.11 * (1 - col / 4) * Math.sin(row / 24 * Math.PI)
        line(c, violet, 1)
      }
    }
    c.restore()
  }
}

export function motion(api: Plugin, host: HTMLElement) {
  const background = api.layer === 'background'
  const canvas = document.createElement('canvas')
  canvas.className = 'theme-motion-scene'
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  host.append(canvas)
  const c = canvas.getContext('2d')
  if (!c) return
  let active = true
  let headings: Heading[] = []
  let frame = 0
  let previous = -Infinity

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    if (now - previous < (background ? 65 : 34)) return
    previous = now
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (background) margins(c, innerWidth, innerHeight, now / 1000)
    else for (const item of headings) weather(c, item, now / 1000)
  }
  const refresh = () => {
    cancelAnimationFrame(frame)
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (!active || document.hidden || (!background && headings.length === 0)) return
    previous = -Infinity
    frame = requestAnimationFrame(draw)
  }
  const resize = () => {
    const ratio = Math.min(1.5, devicePixelRatio, Math.sqrt(1900000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = innerWidth * ratio
    canvas.height = innerHeight * ratio
    c.scale(ratio, ratio)
    refresh()
  }
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', refresh)
  resize()
  api.listen(message => {
    if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      if (!background) {
        headings = message.value.headings.filter(({ art: [, top, , height] }) => top < innerHeight && top + height > 0)
        refresh()
      }
    } else if (message.type === 'active') {
      active = message.value === true
      refresh()
    }
  })
}
