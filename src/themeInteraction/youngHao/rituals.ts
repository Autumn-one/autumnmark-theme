import { amber, arc, bolt, clamp, cream, fade, filament, flare, frost, halo, inscription, out, ramp, sparks, tau, type Pen } from './ink'

const relics: Partial<Record<'suanni' | 'ding', HTMLImageElement>> = {}

export function loadRelics(media: Record<string, string>) {
  const images = (['suanni', 'ding'] as const).map(kind => {
    const image = new Image()
    image.src = media['themeInteraction/youngHao/' + kind + '.webp']
    relics[kind] = image
    return image.decode()
  })
  return Promise.allSettled(images)
}

export function relic(c: Pen, kind: keyof typeof relics, x: number, y: number, size: number) {
  const image = relics[kind]
  if (!image?.naturalWidth || !image.complete) return
  const h = size * image.naturalHeight / image.naturalWidth
  c.save()
  c.globalCompositeOperation = 'source-over'
  c.drawImage(image, x - size / 2, y - h / 2, size, h)
  c.restore()
}

export function slash(c: Pen, r: number, angle: number, thin = false) {
  c.save()
  c.rotate(angle)
  c.scale(r / 100, r / 100)
  const edge = new Path2D('M-112 32 Q-3 -78 112 32')
  const blade = new Path2D('M-112 32 Q-3 -78 112 32 Q-4 -46 -112 32')
  const gradient = c.createLinearGradient(0, -24, 0, 16)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.32, '#80faff')
  gradient.addColorStop(1, '#1e80ff11')
  c.fillStyle = gradient
  c.fill(blade)
  filament(c, edge, thin ? 1.3 : 2.6, frost)
  filament(c, new Path2D('M-80 -6 Q-15 -56 98 9'), 0.9, '#79a7ff', 0.68)
  flare(c, -3, -22, 32, frost)
  c.restore()
}

const vane = new Path2D('M0 0 C17 -15 82 -13 105 -27 Q92 -10 66 -7 L79 -9 C58 -2 18 11 0 0Z')
const spine = new Path2D('M1 0 Q71 -9 105 -27')

export function feather(c: Pen, x: number, y: number, length: number, angle: number, row = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 106, length / 106)
  const sheen = c.createLinearGradient(0, 0, 104, -20)
  sheen.addColorStop(0, '#05334f')
  sheen.addColorStop(0.5, row ? '#0e9ba7' : '#228bd0')
  sheen.addColorStop(0.84, row ? '#66fff3' : '#9beaff')
  sheen.addColorStop(1, '#ffffff')
  c.fillStyle = sheen
  c.fill(vane)
  c.lineWidth = 0.8
  c.strokeStyle = '#c6ffff'
  c.stroke(vane)
  c.stroke(spine)
  c.restore()
}

function wings(c: Pen, t: number) {
  const spread = out(ramp(t, 0.07, 0.42))
  const flap = Math.sin(t * tau * 1.65) * 0.13 + out(ramp(t, 0.65, 0.91)) * 0.3
  c.save()
  c.globalCompositeOperation = 'source-over'
  c.globalAlpha *= fade(t, 0.22, 0.59)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.rotate((spread - 1) * 0.96 + flap)
    for (let row = 0; row < 3; row++) {
      for (let j = 0; j < 12; j++) {
        const u = j / 11
        const span = (185 - 39 * row) * (0.36 + 0.64 * spread) * (1 - u * 0.48)
        feather(c, (81 - 17 * row) * (1 - u), -36 * (1 - u) - 4 * row,
          span, -0.19 + u * (0.14 + spread * 1.2) + 0.06 * Math.sin(t * 9 + 5 * u), row)
      }
    }
    filament(c, new Path2D('M0 1 Q57 -73 138 -56 Q95 -46 79 -32 Q61 -4 4 18'), 1.6, frost)
    c.restore()
  }
  c.restore()
}

export function moonWings(c: Pen, t: number, r: number, origin: number) {
  c.save()
  c.scale(r / 160, r / 160)
  const spin = origin + out(ramp(t, 0, 0.64)) * tau
  const bloom = out(t * 3.9)
  halo(c, 0, 0, 226, '#198dff', 0.78 * bloom)
  for (let n = 0; n < 3; n++) {
    const a = spin + n * tau / 3
    arc(c, 128 + 19 * n, a, 1.65 * bloom, 2 - n * 0.5, frost)
    flare(c, Math.cos(a) * (128 + 19 * n), Math.sin(a) * (128 + 19 * n), 28, frost, a)
  }
  c.save()
  c.globalAlpha *= 0.6 * bloom
  inscription(c, 119, spin, frost)
  c.restore()
  wings(c, t)
  const moon = 64 * bloom
  c.save()
  c.globalCompositeOperation = 'source-over'
  const disk = c.createRadialGradient(-16, -19, 1, 0, 0, 70)
  disk.addColorStop(0, '#052445')
  disk.addColorStop(0.78, '#12629b')
  disk.addColorStop(1, '#edffff')
  c.fillStyle = disk
  c.beginPath()
  c.arc(0, 0, moon, 0, tau)
  c.fill()
  c.restore()
  arc(c, moon, 0, tau, 1.5, frost)
  c.save()
  c.rotate(spin * 0.25 + t * 2)
  c.scale(bloom, bloom)
  c.fillStyle = '#e5ffff'
  c.fill(new Path2D('M-47 -25A53 53 0 1 0 48 -23Q1 43 -47 -25'))
  flare(c, 0, 44, 40, frost)
  c.restore()
  const cut = ramp(t, 0.44, 0.84)
  c.save()
  c.globalAlpha *= fade(cut)
  c.translate(0, 60 - out(cut) * 45)
  slash(c, 80 + 300 * out(cut), -0.38 + cut * 0.28)
  c.restore()
  sparks(c, ramp(t, 0.45, 1), 330, 90, frost, 52)
  c.restore()
}

export function thunderSeal(c: Pen, t: number, r: number, origin: number) {
  c.save()
  c.scale(r / 160, r / 160)
  const converge = out(ramp(t, 0, 0.37))
  const strike = ramp(t, 0.47, 0.95)
  const crest = out(ramp(t, 0.18, 0.48)) * ramp(t, 0.84, 0.63)
  const angle = origin - converge * 4.3 - t * 1.55
  halo(c, 0, 0, 270, '#ff670c', 0.91)
  inscription(c, 198 - converge * 58, angle, amber)
  for (let i = 0; i < 7; i++) {
    const a = angle + i * tau / 7
    const d = 265 - 99 * converge
    const from = { x: Math.cos(a) * d, y: Math.sin(a) * d }
    const end = { x: 84 * Math.cos(a - 1.4), y: 84 * Math.sin(a - 1.4) }
    bolt(c, from, end, i + Math.floor(t * 32), 1.5)
    flare(c, from.x, from.y, 30, amber, a)
  }
  c.save()
  c.globalAlpha *= crest
  relic(c, 'suanni', 0, 0, 219)
  for (const side of [-1, 1]) flare(c, side * 29, -23, 22, amber, -side * 0.4)
  c.restore()
  if (strike > 0) {
    const power = fade(strike, 0.08, 0.29)
    c.save()
    c.globalAlpha *= power
    bolt(c, { x: -49, y: -620 }, { x: 0, y: 48 }, Math.floor(t * 42), 5)
    flare(c, 0, 40, 157, cream)
    c.restore()
    c.scale(1, 0.43)
    arc(c, 62 + 405 * out(strike), -0.2, tau, 5 * (1 - strike), amber, power)
  }
  c.restore()
  sparks(c, strike, r * 1.94, 98, amber, r * 0.57)
}

export function charge(c: Pen, t: number, r: number, clock: number) {
  const radius = r * (0.35 + 0.65 * t)
  inscription(c, radius, -clock * 2.6, amber)
  for (let i = 0; i < 5; i++) {
    const a = clock * 4.2 + i * tau / 5
    const p = { x: radius * Math.cos(a), y: radius * Math.sin(a) }
    bolt(c, p, { x: 0, y: 0 }, i + Math.floor(clock * 15), 0.8 + 1.4 * t)
  }
  halo(c, 0, 0, radius, '#ff7715')
  flare(c, 0, 0, radius * (0.38 + 0.07 * Math.sin(clock * 13)), cream)
  arc(c, radius * 1.25, -Math.PI / 2, t * tau, 3.3, amber)
}

export function strike(c: Pen, t: number, r: number, power: number) {
  const size = r * (0.53 + 0.47 * power)
  const reach = size * (0.8 + 1.9 * power)
  const impact = out(t * 3)
  c.save()
  c.globalAlpha *= ramp(t, 0.71, 0.27)
  for (let i = -1; i <= 1; i++) {
    bolt(c, { x: reach * i * 0.34, y: -reach }, { x: 0, y: 0 }, Math.floor(t * 23) + i, i ? 1.4 : 4.4)
  }
  flare(c, 0, 0, size, amber)
  c.restore()
  sparks(c, t, size * 1.43, 62, amber, size * 0.52)
  c.scale(1, 0.39)
  arc(c, size * impact, 0, tau, 4, amber, clamp(1 - t))
}
