import { moves, paint, type Move, type Cast } from './effects'
import { clamp, seed, turn } from './drawing'
import { relics } from './ritual'
import type { Plugin } from './host'

const style = `
* { box-sizing: border-box }
dialog {
  color-scheme: dark;
  margin: auto;
  padding: 0;
  width: min(1100px,96vw);
  height: min(735px,94vh);
  max-width: none;
  max-height: none;
  border-radius: 14px;
  border: 1px solid #7596a478;
  box-shadow: 0 20px 64px #0008;
  font: 14px/1.5 'Microsoft Yahei', system-ui, sans-serif;
  background: #081725;
  color: #d7efef;
  overflow: hidden;
}
dialog[open] { display:grid; grid-template: auto 1fr / min(27vw,254px) 1fr }
dialog::backdrop { background: #020d1dab }
header {
  grid-column: span 2;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 22px;
  border-bottom: 1px solid #233b49;
}
img { width: 37px }
h1, h2 { margin: 0; font: 500 22px/1.5 'Kaiti SC', KaiTi, Georgia, serif; letter-spacing: .1em; color: #ffe3af }
nav { overflow: auto; padding: 10px; border-right: 1px solid #233b49; scrollbar-color: #355769 transparent; scrollbar-width: thin }
button { border: 0; border-radius: 6px; color: inherit; background: none; font: inherit; cursor: pointer }
header button, footer button { padding: 6px 14px; color: #bce6dc; border: 1px solid #385869 }
header button { margin-left: auto }
button:is(:hover,:focus-visible) { background: #142e40 }
nav button {
  display:flex;
  align-items:center;
  justify-content:space-between;
  text-align: left;
  padding: 12px 13px;
  width: 100%;
  gap: 6px;
  border-left: 2px solid transparent;
}
button[aria-pressed=true] { background: #163645; border-color: #86e7dc; color:#9df4e7 }
small { font-size: 12px; color: #a1bacb; text-align:right }
main {
  position: relative;
  min-height:0;
  overflow:hidden;
  background: radial-gradient(ellipse at center, #143445, #081523 75%);
}
canvas { display:block; width:100%; height:100% }
footer {
  position:absolute;
  inset: auto 0 0;
  display:flex;
  align-items:center;
  gap:16px;
  padding: 16px 24px;
  background:linear-gradient(transparent,#071521 58%)
}
h2 { font-size: 24px }
span { color:#99dbd6 }
footer button { margin-left:auto }
progress { position:absolute; inset:auto 0 0; width:100%; height:2px; appearance:none; border:none }
progress::-webkit-progress-value { background:linear-gradient(90deg,#6fe7de,#ffd28d) }
progress::-webkit-progress-bar { background:transparent }
@media (max-width:740px) {
  dialog[open] { grid-template-columns: min(36vw,178px) 1fr }
  header,footer { padding:9px; gap:8px }
  nav { padding:4px }
  nav button { flex-direction:column; align-items:flex-start; gap:2px; padding:8px }
  h1,h2 { font-size:17px }
  footer { flex-wrap:wrap }
}
`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const art = relics(api.media)
  const sheet = document.createElement('style')
  sheet.textContent = style
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  dialog.innerHTML = `<header><img alt=""><h1></h1><button type="button"></button></header>
    <nav></nav><main><canvas></canvas><footer><h2></h2><span></span><button type="button"></button></footer><progress max="1"></progress></main>`
  document.body.append(dialog)
  const find = <T extends keyof HTMLElementTagNameMap>(tag: T) => dialog.querySelector(tag)!
  find('img').src = api.media['assets/themes/li-muwan-lotus.svg']
  find('h1').textContent = zh ? '李慕婉 · 术法图鉴' : 'Li Muwan · Arts'
  find('button').textContent = zh ? '关闭' : 'Close'
  find('button').onclick = () => dialog.close()
  const nav = find('nav')
  const canvas = find('canvas')
  const p = canvas.getContext('2d')!
  const bar = find('progress')
  const pause = find('footer').querySelector('button')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let current: Move = api.slot === 1 ? 'reverseCircle' : 'circle'
  let start = performance.now()
  let elapsed = 0
  let playing = !reduced
  let frame = 0
  const buttons = new Map<Move, HTMLButtonElement>()

  function render() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const t = clamp(elapsed / moves[current][0])
    const x = w / 2
    const y = h * 0.46
    const slot = api.slot ?? 1
    const shot: Cast = { kind: current, x, y, slot, radius: Math.min(w, h) * 0.22, angle: 1 }
    if (current === 'stroke' || current === 'hover') {
      shot.points = Array.from({ length: 34 }, (_, i) => {
        const u = 0.85 * t + i / 76
        return { x: w * (0.11 + u * 0.6), y: y + 54 * Math.sin(u * turn) }
      })
    }
    if (current === 'selection')
      shot.rows = [
        [w * 0.25, y - 24, w * 0.5, 16],
        [w * 0.25, y + 8, w * 0.34, 16]
      ]
    p.clearRect(0, 0, w, h)
    for (let i = 0; i < 110; i++) {
      p.fillStyle = i % 4 ? '#b7fbff41' : '#ffc67066'
      p.fillRect(seed(i) * w, seed(i + 74) * h, 1.2, 1.2)
    }
    const circle = current === 'circle' || current === 'reverseCircle'
    paint(p, shot, t, elapsed / 1000, w, h, art, circle ? 0.97 : Math.min(1.32, w / 415, h / 429))
    bar.value = t
  }

  function tick(now: number) {
    const duration = moves[current][0]
    elapsed = Math.max(0, now - start) % (duration + 330)
    render()
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    cancelAnimationFrame(frame)
    pause.textContent = playing ? (zh ? '暂停' : 'Pause') : zh ? '播放' : 'Play'
    if (playing) {
      start = performance.now() - elapsed
      frame = requestAnimationFrame(tick)
    } else render()
  }

  function choose(key: Move) {
    current = key
    elapsed = playing ? 0 : moves[current][0] * 0.61
    canvas.dataset.effect = key
    for (const [name, button] of buttons) button.setAttribute('aria-pressed', String(name === key))
    find('h2').textContent = moves[key][zh ? 2 : 4]
    find('span').textContent = moves[key][zh ? 1 : 3]
    sync()
  }

  for (const name of Object.keys(moves) as Move[]) {
    const button = document.createElement('button')
    const action = document.createElement('small')
    action.textContent = moves[name][zh ? 1 : 3]
    button.append(moves[name][zh ? 2 : 4], action)
    button.onclick = () => choose(name)
    buttons.set(name, button)
    nav.append(button)
  }
  pause.onclick = () => {
    playing = !playing
    sync()
  }
  const size = new ResizeObserver(() => {
    const ratio = Math.min(1.75, devicePixelRatio)
    canvas.width = canvas.clientWidth * ratio
    canvas.height = canvas.clientHeight * ratio
    p.setTransform(ratio, 0, 0, ratio, 0, 0)
    render()
  })
  dialog.onclose = () => {
    cancelAnimationFrame(frame)
    size.disconnect()
    api.send('close')
  }
  for (const image of Object.values(art)) image.onload = render
  dialog.showModal()
  size.observe(canvas)
  choose(current)
}
