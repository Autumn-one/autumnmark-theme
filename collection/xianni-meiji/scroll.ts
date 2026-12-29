import { api, type Pen } from './api'
import { clamp, crest, curl, ease, glow, gold, noise, plum, radiance, ring, rose, shower, silk, spark, stroke, sun, tau, violet } from './ornament'

function illustration(file: string) {
  const img = new Image()
  img.src = api.media[file]
  return img
}

const beasts = api.layer === 'interaction' || api.layer === 'gallery'
  ? { dragon: illustration('jiao.webp'), tiger: illustration('hu.webp') }
  : undefined

export function scroll(c: Pen, progress: number, clock: number) {
  const w = 10 + 154 * ease(progress)
  const lift = 8 * Math.cos(clock * 4)
  c.save()
  c.beginPath()
  for (const edge of [-1, 1]) {
    c.lineTo(-edge * w, edge * 41)
    c.bezierCurveTo(-edge * w * .46, edge * 41 - lift, edge * w * .4, edge * 41 + lift, edge * w, edge * 41)
  }
  c.closePath()
  c.fillStyle = silk(c, w, '#cd935b', '#fff2c6', '#ffe4b9', '#fffbdf', '#c98344')
  c.fill()
  stroke(c, '#892955', 5)
  stroke(c, gold, 2)
  c.save()
  c.clip()
  c.globalAlpha *= .46
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.moveTo(-w, 49)
    for (let j = -80; j <= 80; j++) {
      const x = j * w / 80
      c.lineTo(x, 3 + 9 * i - Math.sin(x * .058 + i * 3) * 11 - noise(j + i) * 14)
    }
    c.lineTo(w, 49)
    c.fillStyle = ['#a387ac', '#814573', plum][i]
    c.fill()
  }
  for (const sign of [-1, 1]) {
    c.beginPath()
    c.moveTo(-w, 35 * sign)
    c.bezierCurveTo(-w * .45, sign * 35 + lift, w * .42, sign * 35 - lift, w, 35 * sign)
    stroke(c, '#ae542a', 2)
  }
  c.restore()
  crest(c, Math.min(w, 34), 0, plum)
  for (const side of [-w, w]) {
    c.save()
    c.translate(side, 0)
    c.fillStyle = silk(c, 11, '#561443', '#b93a58', '#ffb16a', '#8a2648', '#401335')
    c.fillRect(-10, -52, 20, 104)
    for (const y of [-54, -45, 45, 54]) {
      c.fillStyle = silk(c, 13, '#9f552a', gold, sun, '#b06430')
      c.fillRect(-13, y - 2.4, 26, 4.8)
    }
    for (const y of [-59, 59]) spark(c, 0, y, 10, gold)
    c.restore()
  }
  c.restore()
}

function spirit(c: Pen, t: number, dragon: boolean, solo: boolean) {
  const img = dragon ? beasts?.dragon : beasts?.tiger
  if (!img?.naturalWidth) return
  const side = dragon ? -1 : 1
  const color = dragon ? '#592cbc' : '#e84428'
  const rise = ease((t - .08) / .4)
  const flee = clamp((t - .71) / .29) ** 2
  const width = solo ? 332 : 245
  const x = side * ((solo ? 11 : 103) * rise + flee * 121)
  const y = 132 - 166 * rise - flee * 78 + 5 * Math.sin(t * 12)
  c.save()
  c.globalAlpha *= clamp((t - .06) * 8) * (1 - flee)
  c.translate(x, y)
  glow(c, 0, 0, width * .68, color, .7)
  for (let i = 0; i < 3; i++) {
    curl(c, width * .61, t * 4 + tau * i / 3, -2.7, 10, color)
  }
  c.save()
  // A moving brush edge uncovers each painting from the scroll to its highest crest.
  c.beginPath()
  c.moveTo(-width, -width)
  c.lineTo(width, -width)
  for (let j = 30; j >= -30; j--) {
    c.lineTo(j * width / 30, width * (rise * 1.33 - .71 + noise(j) * .07))
  }
  c.closePath()
  c.clip()
  c.drawImage(img, -width / 2, -width / 2, width, width)
  c.restore()
  const eyeX = width * (dragon ? -.28 : .316)
  const eyeY = width * (dragon ? -.37 : -.315)
  if (rise > .4) {
    glow(c, eyeX, eyeY, 24, gold, .86)
    c.save()
    c.translate(eyeX, eyeY)
    c.rotate(side * -.16)
    c.scale(1, .094)
    glow(c, 0, 0, 73 + 24 * Math.sin(t * 24), sun, .86)
    c.restore()
    spark(c, eyeX, eyeY, 9 + 4 * Math.cos(t * 28), '#fffce8')
  }
  c.restore()
}

export function bestiary(c: Pen, t: number, mode: 'both' | 'dragon' | 'tiger') {
  const sweep = ease(t * 4.8)
  glow(c, 0, 0, 259 * sweep, plum, .79)
  c.save()
  c.scale(sweep, sweep)
  radiance(c, t, 256, rose)
  c.rotate(t * 5)
  ring(c, 174, silk(c, 175, violet, gold, rose), 4)
  ring(c, 179, gold, 1)
  for (let i = 0; i < 9; i++) {
    curl(c, 210, i * tau / 9, -2.5, 10, i % 2 ? violet : rose, .56)
  }
  c.restore()
  const solo = mode !== 'both'
  if (mode !== 'tiger') spirit(c, t, true, solo)
  if (mode !== 'dragon') spirit(c, t - (solo ? 0 : .055), false, solo)
  c.save()
  c.translate(0, (solo ? 126 : 100) * sweep)
  c.rotate(-.055 + .04 * Math.sin(t * 5))
  c.scale(1, .94 - .21 * sweep)
  glow(c, 0, 0, 119, gold, .9)
  scroll(c, Math.min(t * 4, (1 - t) * 5), t)
  c.restore()
  shower(c, t, 258 * sweep, 88, rose)
  const wave = clamp((t - .18) / .55)
  if (wave > 0 && wave < 1) {
    c.save()
    c.translate(0, 86)
    c.scale(1, .25)
    c.globalAlpha *= (1 - wave) ** 1.4
    ring(c, ease(wave) * 289, '#f88068', 12)
    ring(c, ease(wave) * 289, sun, 5)
    ring(c, ease(wave) * 268, gold, 4)
    c.restore()
  }
  const flash = clamp(1 - Math.abs(t - .22) * 8)
  glow(c, 0, 0, 165, sun, flash)
  spark(c, 0, 0, 36 * flash, '#ffffff')
}
