import { api, art, drawingSurface, reduced, resize } from './api'
import { arts, cueFor, kinds, type Kind } from './arts'
import { paint, type Cast } from './paint'

const styles = `
  * { box-sizing: border-box }
  dialog {
    width: min(1024px, 96vw); height: min(718px, 93vh); max-width: none; max-height: none;
    padding: 0; border: 1px solid #e2deee; border-radius: 16px; box-shadow: 0 26px 90px #1e133b33;
    background: #fbfbff; color: #2e2848; font: 14px/1.5 system-ui, sans-serif;
  }
  dialog[open] { display: grid; grid-template-rows: auto minmax(0, 1fr) }
  dialog::backdrop { background: #31294940 }
  header, footer { display: flex; align-items: center; justify-content: space-between; gap: 10px }
  header { border-bottom: 1px solid #d7d3e8; padding: 15px 22px; background: linear-gradient(110deg, #fbfaff, #e8eafb) }
  h1, h2, p { margin: 0 }
  h1, h2 { font-family: Georgia, 'Noto Serif SC', SimSun, serif; letter-spacing: .05em; font-size: 22px }
  h2 { font-size: clamp(14px, 2.3vw, 22px) }
  small, h3 { color: #91354f; font: 700 11px/1.6 Georgia, serif; letter-spacing: .22em }
  h3 { margin: 15px 10px 5px }
  h3:first-child { margin-top: 0 }
  button { border: none; background: none; cursor: pointer; color: inherit; font: inherit }
  button:focus-visible { outline: 2px solid #834d85; outline-offset: -2px }
  header button { font-size: 25px; width: 40px; border-radius: 50% }
  main { display: grid; grid-template-columns: clamp(190px, 28vw, 276px) 1fr; min-height: 0 }
  nav { padding: 15px 11px; overflow-y: auto; border-right: 1px solid #dcdbea; scrollbar-width: thin; scrollbar-color: #c2b6d9 transparent }
  nav button { padding: 9px 10px; text-align: left; border-radius: 6px; display: flex; gap: 11px; align-items: baseline; width: 100% }
  nav button::before { content: attr(data-number); font: italic 13px Georgia, serif; opacity: .7 }
  button:hover { background: #eae5f7 }
  nav button[aria-pressed=true], footer button { color: #fff; background: linear-gradient(112deg,#833751,#594783) }
  section { display: grid; grid-template-rows: auto 1fr auto; min-height: 0 }
  .banner { width: 100%; height: clamp(75px, 23vh, 192px); object-fit: cover; object-position: 76% 36% }
  .field { position: relative; overflow: hidden; background: radial-gradient(ellipse, #fff, #eef2fc) }
  .field::before { content: ''; position: absolute; inset: 0; background: repeating-radial-gradient(circle, transparent 0 31px, #806db015 32px, transparent 33px) }
  footer { padding: 16px 22px; border-top: 1px solid #dfdbee }
  footer button { border-radius: 6px; padding: .6em 1.35em; white-space: nowrap }
  footer button:hover { filter: brightness(1.17) }
  @media (max-width: 640px) {
    main { grid-template-columns: 1fr; grid-template-rows: 108px 1fr }
    nav { padding: 6px; border-bottom: 1px solid #ddd9ec; display: grid; grid-template-columns: repeat(2,1fr); gap: 3px; font-size: 12px }
    nav button { padding: 5px; gap: 4px }
    h3 { display: none }
    header, footer { padding: 8px 12px }
    .banner { height: 17vh }
    h1 { font-size: 17px }
  }
`

function demo(kind: Kind, width: number, height: number, t: number): Cast {
  const x = width / 2
  const y = height / 2
  if (kind === 'selection') return { x, y, rows: [[x * .5, y - 40, x, 20], [x * .5, y, x * .73, 20]] }
  if (kind === 'hover' || kind === 'stroke') {
    const path = Array.from({ length: 33 }, (_, i) => ({
      x: x * (.4 + .036 * i), y: y + Math.sin(i / 5 + t * 2) * y * .37
    }))
    return { x, y, path }
  }
  return { x, y, size: kind === 'input' ? 3 : 1 }
}

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const style = document.createElement('style')
  style.textContent = styles
  document.head.append(style)
  const panel = document.createElement('dialog')
  panel.setAttribute('aria-labelledby', 'title')
  panel.innerHTML = `<header><div><small>AME &nbsp; / &nbsp; NAGATO</small>
    <h1 id="title">${zh ? '雨尽天明 · 术式图鉴' : 'After the Rain · Techniques'}</h1></div>
    <button aria-label="${zh ? '关闭' : 'Close'}">×</button></header>
    <main><nav aria-label="${zh ? '特效' : 'Effects'}"></nav>
    <section><img class="banner" alt=""><div class="field"></div>
    <footer><h2 aria-live="polite"></h2><button>${zh ? '重放' : 'Replay'}</button></footer></section></main>`
  document.body.append(panel)
  function element<T extends HTMLElement>(selector: string) {
    const node = panel.querySelector<T>(selector)
    if (!node) throw new Error('Missing gallery element ' + selector)
    return node
  }
  const nav = element('nav')
  const field = element('.field')
  const image = element<HTMLImageElement>('img')
  const title = element('h2')
  const pen = drawingSurface(field, 'theme-response')
  let current: Kind = 'clockwise'
  let frame = 0

  function replay(automatic = false) {
    cancelAnimationFrame(frame)
    const w = field.clientWidth
    const h = field.clientHeight
    const start = performance.now()
    const staticPreview = automatic && reduced.matches

    function tick(now: number) {
      const elapsed = Math.max(0, now - start) / arts[current].ms
      const t = staticPreview || elapsed >= 1 ? (current === 'charge' ? 1 : .5) : elapsed
      pen.clearRect(0, 0, w, h)
      const major = ['counterclockwise', 'clockwise', 'release', 'repulsion', 'gravity', 'all'].includes(current)
      const scale = Math.min(w, h) / (major ? 525 : 343)
      paint(pen, current, t, demo(current, w, h, t), Math.min(1.38, scale), false)
      if (!staticPreview && elapsed < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  function select(kind: Kind, automatic = false) {
    current = kind
    title.textContent = zh ? arts[kind].zh : arts[kind].en
    for (const el of nav.querySelectorAll('button')) el.setAttribute('aria-pressed', String(el.dataset.effect === kind))
    pen.canvas.dataset.response = kind
    const banner = art.find(item => item === kind) ?? art[(api.slot || 1) - 1] ?? 'rain'
    image.src = api.media[banner + '.webp']
    const cue = cueFor(kind)
    if (!automatic && cue) api.send('cue', cue)
    replay(automatic)
  }

  const groups: Partial<Record<Kind, string>> = {
    click: zh ? '手势' : 'GESTURES',
    arrival: zh ? '文档' : 'DOCUMENT',
    rain: zh ? '五章题图' : 'CHAPTERS'
  }
  for (const [i, kind] of kinds.entries()) {
    const group = groups[kind]
    if (group) {
      const label = document.createElement('h3')
      label.textContent = group
      nav.append(label)
    }
    const button = document.createElement('button')
    button.dataset.effect = kind
    button.dataset.number = String(i + 1).padStart(2, '0')
    button.textContent = zh ? arts[kind].zh : arts[kind].en
    button.onclick = () => select(kind)
    nav.append(button)
  }
  element('header button').addEventListener('click', () => panel.close())
  element('footer button').addEventListener('click', () => select(current))
  const observer = new ResizeObserver(() => {
    resize(pen, field.clientWidth, field.clientHeight)
    replay(true)
  })
  panel.onclose = () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    api.send('close')
  }
  panel.showModal()
  observer.observe(field)
  select(current, true)
}
