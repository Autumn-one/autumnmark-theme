import type { API, Heading } from './main'

export function atmosphere(api: API, pane: HTMLElement) {
  const full = api.settings.themeMotion === 'full'
  const background = api.layer === 'background'
  const boxes: HTMLElement[] = []
  pane.className = 'theme-motion-scene'
  const colors = ['#ffb046', '#70eeff', '#ff6837', '#ffdf4c', '#ffddae']
  const sheet = document.createElement('style')
  sheet.textContent = `
    @keyframes drift {
      0% { transform:translate(-20px, 24px) rotate(-25deg); opacity:0 }
      22%,67% { opacity:var(--alpha) }
      100% { transform:translate(80px, -84px) rotate(220deg); opacity:0 }
    }
    @keyframes slip {
      0% { transform:translate(-46px, 18px) rotate(-17deg) scaleX(.1); opacity:0 }
      47% { opacity:var(--alpha) }
      100% { transform:translate(122px, -34px) rotate(-17deg) scaleX(1); opacity:0 }
    }
    section { position:absolute; overflow:hidden; contain:strict; inset:0 auto auto 0 }
    i { position:absolute; border-radius:90% 0; background:currentColor;
      width:9px; height:5px; animation:drift 6s linear infinite }
    i.spark { width:2px; height:2px; border-radius:50%; box-shadow:0 0 6px 1px currentColor }
    i.gust { width:62px; height:1.4px; animation-name:slip; box-shadow:0 0 5px currentColor }
    .paused i { animation-play-state:paused }
  `
  document.head.append(sheet)
  function make() {
    const box = document.createElement('section')
    const count = background ? 26 : full ? 16 : 7
    for (let i = 0; i < count; i++) {
      const bit = document.createElement('i')
      bit.className = i % 4 ? 'spark' : i % 8 || background ? 'leaf' : 'gust'
      const x = background ? (i % 2 ? 83 : -3) + i * 7 % 17 : 29 + i * 11 % 68
      const y = background ? 9 + i * 31 % 99 : 29 + i * 17 % 85
      const duration = (background ? 11 : 4) + i % 6
      bit.style.cssText = 'left:' + x + '%;top:' + y + '%;animation-duration:' + duration +
        's;animation-delay:-' + (0.74 * i % duration) + 's;--alpha:' + (background ? 0.32 : 0.78)
      box.append(bit)
    }
    boxes.push(box)
    pane.append(box)
    return box
  }
  if (background) {
    const box = make()
    box.style.cssText = 'position:fixed;width:100%;height:100%;color:#ffad51'
  }
  function position(headings: Heading[]) {
    const visible = headings.slice(0, 8)
    while (boxes.length > visible.length) boxes.pop()?.remove()
    visible.forEach(({ art: [x, y, w, h], slot }, i) => {
      const box = boxes[i] ?? make()
      box.style.cssText = 'transform:translate(' + x + 'px,' + y + 'px);width:' + w + 'px;height:' +
        h + 'px;color:' + colors[slot - 1]
    })
  }
  api.listen(({ type, value }) => {
    if (type === 'active') pane.classList.toggle('paused', value !== true)
    if (type !== 'layout') return
    document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
    if (!background) position(value.headings)
  })
}
