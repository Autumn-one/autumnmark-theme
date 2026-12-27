import type { API } from './api'
import { seed } from './ice'

const colors = ['#a5eaff', '#f9aadd', '#82eaff', '#ffcf87', '#ffa48c']

export function atmosphere(api: API) {
  const background = api.layer === 'background'
  const scene = document.createElement('div')
  scene.className = 'theme-motion-scene'
  const sheet = document.createElement('style')
  sheet.textContent = `
    .theme-motion-scene { position: absolute; inset: 0; overflow: hidden }
    .theme-motion-scene[hidden] * { animation-play-state: paused }
    .frost-edge { position: absolute; overflow: hidden; border-radius: 6px; color: #abeaff }
    .frost-edge::after {
      content: ''; position: absolute; inset: auto 0 0; height: 2px;
      background: linear-gradient(90deg,transparent,currentColor,white,currentColor,transparent);
      animation: cross 7.2s ease-in-out infinite;
    }
    i { position:absolute; border-radius:50%; background:currentColor; box-shadow:0 0 7px currentColor }
    .snow { top:-20px; animation: drift linear infinite; color:#abdcff }
    .snow.quill { border-radius:100% 0; background:linear-gradient(20deg,#69c6ff42,white,#eeaaba70); box-shadow:none }
    .frost-edge i { animation: glint ease-in-out infinite }
    @keyframes glint {
      0%,100% { opacity:0; transform:translate(0,10px) scale(.25) }
      50% { opacity:.92; transform:translate(4px,0) scale(1.3) }
      85% { opacity:0; transform:translate(11px,-14px) scale(.6) }
    }
    @keyframes cross {
      from { transform:translateX(-100%) scaleX(.42) }
      65%,to { transform:translateX(100%) scaleX(.42) }
    }
    @keyframes drift {
      0% { opacity:0; transform:translate3d(0,0,0) rotate(-24deg) }
      20%,78% { opacity:var(--alpha) }
      50% { transform:translate3d(-42px,50vh,0) rotate(60deg) }
      100% { opacity:0; transform:translate3d(28px,calc(100vh + 40px),0) rotate(158deg) }
    }
  `
  document.head.append(sheet)
  document.body.append(scene)

  function dust(parent: HTMLElement, count: number) {
    for (let i = 0; i < count; i++) {
      const mote = document.createElement('i')
      const feather = background && i % 6 === 0
      const size = (feather ? 13 : 1) + 2.4 * seed(i)
      if (background) mote.className = feather ? 'snow quill' : 'snow'
      const x = seed(i + 23) * (background ? 22 : 51)
      const seconds = background ? 14 + 10 * seed(i + 5) : 2.5 + seed(i) * 4
      Object.assign(mote.style, {
        left: (i % 2 ? x : 100 - x * (background ? 1 : 0.26)) + '%',
        top: background ? '-20px' : (53 + seed(i + 4) * 44) + '%',
        width: size + 'px', height: (feather ? size * 0.3 : size) + 'px',
        animationDuration: seconds + 's', animationDelay: -seconds * seed(i + 49) + 's'
      })
      mote.style.setProperty('--alpha', feather ? '0.32' : '0.54')
      parent.append(mote)
    }
  }

  if (background) dust(scene, 36)
  api.listen(({ type, value }) => {
    if (type === 'active') scene.hidden = value !== true
    if (type !== 'layout') return
    document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
    if (background) return
    const visible = value.headings.filter(({ art: [, y, , h] }) => y + h >= 0 && y <= innerHeight)
    while (scene.childElementCount > visible.length) scene.lastElementChild?.remove()
    visible.forEach(({ slot, art: [left, top, width, height] }, i) => {
      let edge = scene.children[i] as HTMLElement | undefined
      if (!edge) {
        edge = document.createElement('div')
        edge.className = 'frost-edge'
        dust(edge, api.settings.themeMotion === 'full' ? 21 : 10)
        scene.append(edge)
      }
      Object.assign(edge.style, { left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px',
        color: colors[slot - 1] })
    })
  })
}
