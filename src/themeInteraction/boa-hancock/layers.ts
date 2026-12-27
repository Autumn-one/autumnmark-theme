import { seed } from './jewels'

type Rect = [number, number, number, number]
export interface Gesture {
  name: string
  x: number
  y: number
  buttons: number
  button: number
  active: boolean
  modified: boolean
  shift: boolean
  device: string
  dx: number
  dy: number
  kind?: string
  box?: Rect
}

type Message =
  | { type: 'layout'; value: { headings: { slot: number; art: Rect }[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'event'; value: Gesture }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'document'; value: { previous: boolean } }
  | { type: 'celebrate'; value: string }
  | { type: 'blur' | 'focus' | 'scroll' | 'progress'; value?: unknown }

export interface Plugin {
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  settings: Record<string, string | boolean>
  locale: string
  slot: number
  listen: (handler: (message: Message) => void) => void
  send: (type: string, value?: string) => void
}

function flakes(parent: HTMLElement, count: number, background: boolean) {
  for (let i = 0; i < count; i++) {
    const flower = i % 3 === 0
    const node = document.createElement('i')
    const size = (flower ? 6 : 2) + 5 * seed(i)
    const position = background ? 10 * seed(i + 5) + (i % 2 ? 88 : 0) : 96 * seed(i + 4)
    Object.assign(node.style, {
      position: 'absolute', left: position + '%', width: size + 'px', height: size * (flower ? 0.55 : 1) + 'px',
      borderRadius: flower ? '95% 12% 83% 10%' : '50%',
      background: flower ? 'linear-gradient(35deg,#bd1344,#ff7081)' : '#ffda99',
      boxShadow: flower ? 'none' : '0 0 6px #ff955a',
      opacity: background ? '0.38' : '0.83'
    })
    parent.append(node)
    const duration = (background ? 16000 : 8200) * (0.72 + seed(i + 6))
    node.animate([
      { top: '-5%', transform: 'translateX(10px) rotate(0)', opacity: 0 },
      { top: '35%', transform: 'translateX(-20px) rotate(127deg)', opacity: background ? 0.32 : 0.86 },
      { top: '68%', transform: 'translateX(12px) rotate(280deg)', opacity: background ? 0.25 : 0.65 },
      { top: '105%', transform: 'translateX(-40px) rotate(405deg)', opacity: 0 }
    ], { duration, delay: -seed(i + 1) * duration, iterations: Infinity })
  }
}

export function decorate(api: Plugin) {
  const background = api.layer === 'background'
  const scene = document.createElement('div')
  scene.className = 'theme-motion-scene'
  scene.style.cssText = 'position:fixed;inset:0;overflow:hidden'
  document.body.append(scene)
  const frames: HTMLElement[] = []
  if (background) {
    scene.style.background = 'radial-gradient(ellipse at 95% 95%,#9f143a26,transparent 44%),radial-gradient(ellipse at top left,#a4334222,transparent 53%)'
    flakes(scene, 24, true)
  }
  let active = true
  api.listen(({ type, value }) => {
    if (type === 'active') {
      active = value === true
      for (const a of document.getAnimations()) {
        if (active) a.play()
        else a.pause()
      }
    }
    if (type !== 'layout') return
    document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
    if (background) return
    while (frames.length > value.headings.length) frames.pop()?.remove()
    value.headings.forEach(({ art: [x, y, w, h], slot }, index) => {
      let frame = frames[index]
      if (!frame) {
        frame = document.createElement('div')
        frame.style.cssText = 'position:absolute;overflow:hidden;mask-image:linear-gradient(90deg,#000,transparent 13% 40%,#000 51%,transparent 64% 82%,#000 96%)'
        frames.push(frame)
        scene.append(frame)
        flakes(frame, api.settings.themeMotion === 'full' ? 26 : 12, false)
        if (!active) {
          for (const a of frame.getAnimations({ subtree: true })) a.pause()
        }
      }
      Object.assign(frame.style, {
        transform: 'translate(' + x + 'px,' + y + 'px)', width: w + 'px', height: h + 'px',
        filter: slot === 4 || slot === 5 ? 'hue-rotate(185deg)' : 'none'
      })
    })
  })
}
