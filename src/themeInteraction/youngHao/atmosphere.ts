import { amber, flare, frost, jade, leaf, tau, wave } from './ink'
import { peaks } from './village'

export interface Layout {
  editorWidth: string
  headings: { art: [number, number, number, number]; slot: number }[]
}

export function atmosphere(background: boolean, full: boolean) {
  const canvas = document.createElement('canvas')
  canvas.className = background ? 'am-air' : 'theme-motion-scene'
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%' })
  document.body.append(canvas)
  const pen = canvas.getContext('2d')
  const colors = [jade, frost, amber, '#ffcb83', '#cc9bff']
  let active = true
  let timer = 0
  let layout: Layout = { editorWidth: '0px', headings: [] }
  function refresh() {
    if (!pen) return
    window.clearTimeout(timer)
    const width = innerWidth
    const height = innerHeight
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    } else pen.clearRect(0, 0, width, height)
    if (!active || document.hidden || !width || !height) return
    const time = performance.now() / 1000
    if (background) {
      pen.save()
      pen.globalAlpha = 0.16
      pen.translate(0, height * 0.53)
      peaks(pen, width, height * 0.47, 0)
      pen.restore()
      for (let i = 0; i < 28; i++) {
        const y = height * ((wave(i) + time / (17 + i)) % 1)
        const x = width * (i % 2 ? 0.91 : 0.09) + width * Math.sin(time / 4 + i * 7) * 0.082
        pen.globalAlpha = 0.36 + Math.sin(time * 1.6 + i) * 0.18
        if (i % 4 === 0) leaf(pen, x, y, 16, Math.sin(time + i), jade)
        else flare(pen, x, y, 6, amber, i)
      }
    } else {
      for (const { art: [x, y, w, h], slot } of layout.headings) {
        if (w <= 0 || h <= 0 || y + h < 0 || y >= height) continue
        pen.save()
        pen.beginPath()
        pen.rect(x, y, w, h)
        pen.clip()
        for (let i = 0; i < (full ? 24 : 9); i++) {
          const phase = (i * 0.27 + time / (4 + i % 5)) % 1
          const u = wave(i * 0.73) + 0.046 * Math.sin(time + i)
          const v = slot === 1 || slot === 4 ? phase : 1 - phase
          pen.globalAlpha = Math.sin(phase * Math.PI) * 0.83
          const light = colors[slot - 1] ?? jade
          if ((slot === 1 || slot === 4) && i % 4 === 0) leaf(pen, x + w * u, y + h * v, 11, tau * phase, light)
          else flare(pen, x + w * u, y + h * v, 3 + wave(i) * 6, light, slot === 3 ? -0.88 : 0)
        }
        pen.restore()
      }
    }
    if (background || layout.headings.length) timer = window.setTimeout(refresh, full ? 50 : 80)
  }
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('resize', refresh)
  return {
    layout(next: Layout) {
      layout = next
      document.documentElement.style.setProperty('--editor-area-width', next.editorWidth)
      if (!background) refresh()
    },
    active(value: boolean) {
      active = value
      refresh()
    }
  }
}
