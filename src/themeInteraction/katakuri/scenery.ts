import { noise } from './art'
import type { Layout, Plugin } from './main'

export function scenery(api: Plugin, pane: HTMLElement) {
  const background = api.layer === 'background'
  const full = api.settings.themeMotion === 'full'
  pane.className = 'theme-motion-scene'
  const sheet = document.createElement('style')
  sheet.textContent = `
    .theme-motion-scene { position: absolute; inset: 0; overflow: hidden }
    .am-air { position: absolute; inset: 0; background: radial-gradient(ellipse at 0 75%, #911a381c, transparent 42%),
      radial-gradient(ellipse at 100% 30%, #7427621c, transparent 44%) }
    .am-air i { position: absolute; display: block; width: var(--w); height: calc(var(--w) * 2.6);
      clip-path: polygon(0 58%, 38% 0, 100% 37%, 64% 100%);
      background: linear-gradient(63deg, #ff567799, #ffbfad 46%, #9e2747 47%, #fa537c);
      animation: kat-glass var(--time) ease-in-out var(--delay) infinite alternate }
    .kat-flare { position: absolute; width: 5.4%; max-width: 60px; height: 12px;
      background: radial-gradient(ellipse, #fff2d1, #ff345a88 24%, transparent 70%);
      clip-path: polygon(0 45%, 42% 35%, 50% 0, 58% 35%, 100% 45%, 60% 60%, 50% 100%, 40% 60%, 0 48%);
      animation: kat-flare 5.3s ease-in-out infinite; pointer-events: none }
    @keyframes kat-flare {
      0%, 60%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(.25) }
      75% { opacity: .88; transform: translate(-50%, -50%) scale(1.2) }
    }
    @keyframes kat-glass {
      from { transform: translateY(-38px) rotate(-33deg); opacity: .05 }
      to { transform: translateY(52px) rotate(46deg); opacity: .37 }
    }
    .paused * { animation-play-state: paused !important }
  `
  document.head.append(sheet)
  if (background) {
    const air = document.createElement('div')
    air.className = 'am-air'
    for (let i = 0; i < (full ? 26 : 12); i++) {
      const shape = document.createElement('i')
      const side = i % 2 ? 'right' : 'left'
      shape.style.cssText = side + ':' + (noise(i) * 9) + '%;top:' + noise(i + 12) * 100 +
        '%;--w:' + (2 + 8 * noise(i + 2)) + 'px;--time:' + (5 + noise(i) * 9) + 's;--delay:-' + (i * 3.2) + 's'
      air.append(shape)
    }
    pane.append(air)
  }

  function layout({ headings, editorWidth }: Layout) {
    document.documentElement.style.setProperty('--editor-area-width', editorWidth)
    if (background) return
    const visible = headings.filter(item => item.box[2] >= 330)
    while (pane.childElementCount > visible.length) pane.lastElementChild?.remove()
    visible.forEach(({ box: [x, y, width, height] }, i) => {
      const spot = (pane.children[i] ?? document.createElement('i')) as HTMLElement
      if (!spot.parentElement) {
        spot.className = 'kat-flare'
        spot.style.animationDelay = -i * .51 + 's'
        pane.append(spot)
      }
      spot.style.left = x + width * .24 + 'px'
      spot.style.top = y + height - width * .0615 + 'px'
    })
  }

  api.listen(message => {
    if (message.type === 'layout') layout(message.value)
    if (message.type === 'active') pane.classList.toggle('paused', message.value !== true)
  })
}
