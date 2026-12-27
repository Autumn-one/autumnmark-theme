import type { Heading, Plugin } from './api'
import { noise } from './ink'

function weather(slot: number, full: boolean, background = false) {
  const layer = document.createElement('div')
  const rain = slot === 1 || slot === 4
  const color = ['#a1dfff', '#ff5c49', '#d296ff', '#67f2ff', '#ffcb88'][slot - 1]
  layer.style.cssText = 'position:absolute;overflow:hidden;inset:0;pointer-events:none'
  if (background) {
    layer.style.background = 'radial-gradient(ellipse at 0 23%, #283e733c, transparent 49%), radial-gradient(ellipse at 100% 92%, #41164530, transparent 43%)'
    layer.style.maskImage = 'linear-gradient(90deg, black, #0002 22% 78%, black)'
  } else {
    layer.style.maskImage = 'linear-gradient(transparent 8%, #0009 60%, black)'
    layer.style.boxShadow = 'inset 0 -1px ' + color + '77'
  }
  const count = background ? 46 : full ? 31 : 14
  for (let i = 0; i < count; i++) {
    const mote = document.createElement('i')
    const speed = noise(i)
    const ms = (rain ? 760 : 2900) * (1 + speed)
    const size = rain ? 1 : 1.3 + noise(i + 74) * 2.3
    const alpha = (0.24 + 0.56 * noise(i * 12)) * (background ? 0.39 : 0.88)
    mote.style.cssText = 'position:absolute;background:linear-gradient(transparent, ' + color + ');' +
      'width:' + size + 'px;height:' + (rain ? 16 + 14 * speed : size * 2) + 'px;' +
      'left:' + (noise(83 * i) * 111) + '%;box-shadow:0 0 7px ' + color + '66'
    layer.append(mote)
    mote.animate([
      { top: rain ? '-8%' : '107%', transform: 'translateX(0) rotate(20deg)', opacity: 0 },
      { opacity: alpha, offset: 0.55 },
      { top: rain ? '107%' : '6%', transform: rain ? 'translateX(-92px) rotate(20deg)' : 'translateX(48px) rotate(190deg)', opacity: 0 }
    ], { duration: ms, delay: -ms * noise(i * 9), iterations: Infinity })
  }
  return layer
}

export function atmosphere(api: Plugin, host: HTMLElement) {
  const background = api.layer === 'background'
  const full = api.settings.themeMotion === 'full'
  const layers: HTMLElement[] = []
  let active = true
  host.className = 'theme-motion-scene'
  if (background) host.append(weather(1, full, true))

  function layout(visible: Heading[]) {
    const items = visible.filter(({ art: [, y, , h] }) => y + h >= 0 && y < innerHeight).slice(0, 6)
    while (layers.length > items.length) layers.pop()?.remove()
    items.forEach(({ slot, art: [x, y, w, h] }, i) => {
      let layer = layers[i]
      if (layer?.dataset.slot !== String(slot)) {
        layer?.remove()
        layer = weather(slot, full)
        layers[i] = layer
        layer.dataset.slot = String(slot)
        host.append(layer)
        if (!active) {
          for (const animation of layer.getAnimations({ subtree: true })) animation.pause()
        }
      }
      Object.assign(layer.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' })
    })
  }

  api.listen(message => {
    if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      if (!background) layout(message.value.headings)
    } else if (message.type === 'active') {
      active = message.value === true
      for (const animation of host.getAnimations({ subtree: true })) {
        if (active) animation.play()
        else animation.pause()
      }
    }
  })
}
