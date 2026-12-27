import { api, reduced, size, surface } from './api'
import { star, gold, noise } from './art'
import { effects, type Kind, paint } from './effects'

const style = `
  * { box-sizing: border-box }
  dialog { padding: 0; width: min(1150px, 96vw); height: min(795px, 94vh); border: 1px solid #805065;
    color: #ffe8db; background: #20131f; border-radius: 14px; font: 14px "Segoe UI", "Microsoft YaHei", sans-serif;
    overflow: hidden; box-shadow: 0 20px 52px #10040f9c; }
  dialog[open] { display: grid; grid-template: auto minmax(0,1fr) auto / clamp(210px,26%,290px) 1fr }
  dialog::backdrop { background: #11071791 }
  button { cursor: pointer; color: inherit; font: inherit; border: 0; background: transparent;
    border-radius: 7px; padding: 8px 13px; }
  button:hover { background: #42233a }
  :focus-visible { outline: 2px solid #ffc787; outline-offset: -2px }
  header, footer { display: flex; align-items: center; gap: 12px; padding: 12px clamp(12px,2vw,23px) }
  header { grid-column: 1/-1; border-bottom: 1px solid #593046 }
  img { width: 30px }
  header strong { font: 600 23px Georgia, KaiTi, serif; letter-spacing: .05em }
  header span { color: #e6b678; font-size: 13px; letter-spacing: .13em; padding-left: 15px; border-left: 1px solid #805366 }
  header button { margin-left: auto; padding: 2px 10px; font-size: 24px }
  nav { grid-row: 2 / 4; overflow: auto; border-right: 1px solid #593046; padding: 9px;
    scrollbar-width: thin; scrollbar-color: #68455b transparent }
  nav button { display: grid; grid-template-columns: 28px 1fr; text-align: left; align-items: center;
    width: 100%; gap: 3px; margin-bottom: 2px; padding-block: 10px }
  nav button[aria-pressed=true] { background: linear-gradient(103deg,#793349,#442038); box-shadow: inset 2px 0 #ffbf7b }
  small { color: #d4aebd; font-size: 12px; grid-column: 2 }
  b { grid-row: 1/3; font: 14px Georgia,serif; color: #f0b780 }
  main { min-height: 0; position: relative; isolation: isolate; overflow: hidden;
    background: radial-gradient(ellipse at 50% 50%, #50223b, #1d1222 70%, #150d1a) }
  h2 { font: 600 clamp(17px, 2.5vw, 30px) Georgia, KaiTi, serif; margin: 20px 24px 5px; color: #ffdda2 }
  main span { color: #ecbccb; margin-left: 24px }
  footer { border-top: 1px solid #593046; gap: 6px }
  footer button { font-size: 13px; background: #422538 }
  footer button:first-child { color: #301222; background: #ffaabe; font-weight: 600 }
  input { accent-color: #ff9eb7; flex: 1; min-width: 25px; margin: 0 10px }
  output { min-width: 42px; font-variant-numeric: tabular-nums; color: #e3bfac; font-size: 12px }
  @media (max-width: 680px) {
    dialog[open] { grid-template: auto 1fr auto auto / minmax(0, 1fr) }
    nav { display: flex; grid-row: 3; border-right: 0; border-top: 1px solid #593046; padding: 5px }
    nav button { width: auto; white-space: nowrap; padding: 6px 9px }
    nav b, header span { display: none }
    nav small, nav button { grid-template-columns: auto; grid-column: 1 }
    footer { padding: 7px }
    header { padding-block: 6px }
    h2 { margin: 8px 12px 2px }
    main span { margin-left: 12px; font-size: 12px }
  }
`

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const label = (chinese: string, english: string) => zh ? chinese : english
  const sheet = document.createElement('style')
  sheet.textContent = style
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  dialog.setAttribute('aria-labelledby', 'title')
  dialog.innerHTML = `
    <header><img alt=""><strong id="title">${label('九蛇绮梦', 'Kuja Reverie')}</strong>
      <span>${label('招式图鉴', 'Techniques')}</span>
      <button aria-label="${label('关闭', 'Close')}">×</button></header>
    <nav aria-label="${label('特效', 'Effects')}"></nav>
    <main><h2></h2><span></span></main>
    <footer>
      <button>${label('重播', 'Replay')}</button><button></button>
      <input type="range" min="0" max="1000" value="0" aria-label="${label('进度', 'Seek')}">
      <output></output>
    </footer>`
  document.body.append(dialog)
  const find = <T extends Element>(selector: string) => {
    const el = dialog.querySelector<T>(selector)
    if (!el) throw new Error('Missing gallery control ' + selector)
    return el
  }
  find<HTMLImageElement>('img').src = api.media['earring.svg']
  const nav = find('nav')
  const host = find<HTMLElement>('main')
  const title = find('h2')
  const hint = find('main span')
  const [replay, pause] = dialog.querySelectorAll('footer button')
  const scrub = find<HTMLInputElement>('input')
  const clock = find('output')
  const pen = surface(host)
  let kind: Kind = 'clockwise'
  let frame = 0
  let elapsed = 0
  let start = 0
  let playing = false

  function draw() {
    const width = host.clientWidth
    const height = host.clientHeight
    const ratio = Math.min(width / 560, height / 497)
    pen.clearRect(0, 0, width, height)
    pen.save()
    for (let i = 0; i < 72; i++) {
      star(pen, noise(i) * width, noise(i + 11) * height, noise(i + 101) * 2.6, gold + '66')
    }
    pen.translate(width * .5, height * .54)
    pen.scale(ratio, ratio)
    if (kind === 'release') pen.translate(-142, 0)
    const progress = elapsed / effects[kind][0]
    paint(pen, kind, progress)
    pen.restore()
    scrub.value = String(Math.round(progress * 1000))
    clock.textContent = (elapsed / 1000).toFixed(2) + ' s'
  }

  function tick(now: number) {
    elapsed = Math.max(0, Math.min(effects[kind][0], now - start))
    draw()
    if (elapsed >= effects[kind][0]) playback(false)
    else frame = requestAnimationFrame(tick)
  }

  function playback(play: boolean) {
    cancelAnimationFrame(frame)
    playing = play
    pause.textContent = play ? label('暂停', 'Pause') : label('播放', 'Play')
    if (play) {
      if (elapsed >= effects[kind][0]) elapsed = 0
      start = performance.now() - elapsed
      frame = requestAnimationFrame(tick)
    }
  }

  function select(key: Kind) {
    kind = key
    pen.canvas.dataset.response = kind
    title.textContent = effects[key][zh ? 1 : 3]
    hint.textContent = effects[key][zh ? 2 : 4]
    for (const button of nav.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.effect === kind))
    }
    const quiet = reduced.matches
    elapsed = quiet ? effects[key][0] * .42 : 0
    draw()
    playback(!quiet)
  }

  for (const [i, key] of (Object.keys(effects) as Kind[]).entries()) {
    const item = document.createElement('button')
    item.dataset.effect = key
    item.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b>' + effects[key][zh ? 1 : 3] +
      '<small>' + effects[key][zh ? 2 : 4] + '</small>'
    item.onclick = () => select(key)
    nav.append(item)
  }
  const observer = new ResizeObserver(() => {
    size(pen, host.clientWidth, host.clientHeight)
    draw()
  })
  observer.observe(host)
  replay.addEventListener('click', () => {
    elapsed = 0
    playback(true)
  })
  pause.addEventListener('click', () => playback(!playing))
  scrub.oninput = () => {
    playback(false)
    elapsed = scrub.valueAsNumber / 1000 * effects[kind][0]
    draw()
  }
  find('header button').addEventListener('click', () => dialog.close())
  dialog.onclose = () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    api.send('close')
  }
  dialog.showModal()
  select(kind)
}
