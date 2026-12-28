import { api, reduced, resize, surface } from './api'
import { clamp } from './art'
import { effects, paint, type Kind } from './effects'

const css = `
  * { box-sizing: border-box }
  dialog {
    padding: 0; width: min(1130px, 96vw); height: min(790px, 94vh); overflow: hidden;
    font: 14px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    color: #432237; background: #fffcf6; border: 1px solid #e6bf8b; border-radius: 15px;
    box-shadow: 0 16px 64px #47152b40;
  }
  dialog[open] { display: grid; grid-template: auto minmax(0,1fr) auto / clamp(215px,26%,285px) minmax(0,1fr) }
  dialog::backdrop { background: #43233762 }
  button { border: none; border-radius: 7px; color: inherit; font: inherit; background: transparent;
    padding: 8px 14px; cursor: pointer }
  button:hover { background: #f9e7dc }
  :focus-visible { outline: 2px solid #a91f46; outline-offset: -2px }
  header,footer { display: flex; align-items: center; gap: 12px; padding: 12px clamp(10px,2vw,24px) }
  header { grid-column: 1/-1; border-bottom: 1px solid #e6ceae }
  header img { width: 38px }
  header strong { font: bold 25px Georgia, KaiTi, serif; color: #941638; letter-spacing: .05em }
  header span { color: #815429; font-size: 13px; border-left: 1px solid #dfbb91; letter-spacing: .08em; padding-left: 14px }
  header button { margin-left: auto; font-size: 25px; padding: 0 9px 4px }
  nav { grid-row: 2/4; overflow: auto; border-right: 1px solid #e6ceae; padding: 9px;
    scrollbar-width: thin; scrollbar-color: #dfb999 transparent }
  nav button { width: 100%; display: grid; grid-template-columns: 32px 1fr; gap: 4px; align-items: center;
    text-align: left; padding: 10px; margin-bottom: 2px; font-weight: 600 }
  nav button[aria-pressed=true] { color: #941638; background: linear-gradient(95deg,#f9d6cd,#fceede);
    box-shadow: inset 3px 0 #ad2248 }
  nav b { grid-row: 1/3; color: #96541c; font: 16px Georgia,serif; letter-spacing: .05em }
  nav small { color: #77535b; font-weight: 400; font-size: 12px }
  main { display: grid; grid-template-rows: auto auto minmax(0,1fr); text-align: center;
    background: radial-gradient(ellipse at 50% 50%, #fffdf6 16%, #fff4e4 66%, #fad9cd) }
  h2 { color: #811937; font: bold clamp(20px,2.5vw,30px) Georgia,KaiTi,serif; margin: 18px 0 5px; letter-spacing: .06em }
  main span { color: #765035; font-size: 13px }
  section { position: relative; overflow: hidden; isolation: isolate }
  section::before { content: ''; position: absolute; inset: 0; margin: auto; aspect-ratio: 1; height: 72%;
    border: 1px solid #be7e2833; border-radius: 50%; outline: 1px dashed #c9782b3b; outline-offset: 9px;
    background: repeating-conic-gradient(#e19a4110 0deg 1deg,transparent 1deg 5deg); mask-image: radial-gradient(transparent 36%,black 66%) }
  footer { border-top: 1px solid #e6ceae; gap: 6px }
  footer button { font-size: 13px; color: #811937; background: #fae9dc; font-weight: 600 }
  footer button:first-child { background: #a32346; color: #fffefa }
  input { min-width: 24px; flex: 1; accent-color: #a32346; margin-inline: 8px }
  output { font-variant-numeric: tabular-nums; min-width: 46px; color: #78514f; font-size: 12px }
  @media (max-width: 680px) {
    dialog[open] { grid-template: auto minmax(0,1fr) auto auto / minmax(0,1fr) }
    nav { display: flex; grid-row: 3; border: none; border-top: 1px solid #e6ceae; padding: 5px }
    nav button { font-size: 13px; white-space: nowrap; grid-template-columns: 1fr; padding: 6px 10px }
    nav b, header span { display: none }
    header,footer { padding-block: 6px }
    h2 { margin-top: 9px }
  }
`

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const label = (cn: string, en: string) => zh ? cn : en
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const dialog = document.createElement('dialog')
  dialog.setAttribute('aria-labelledby', 'title')
  dialog.innerHTML = `
    <header><img alt=""><strong id="title">${label('晴海芳心', 'Sunlit Heart')}</strong>
      <span>${label('九蛇招式图鉴', 'Kuja Techniques')}</span>
      <button aria-label="${label('关闭', 'Close')}">×</button></header>
    <nav aria-label="${label('选择特效', 'Choose effect')}"></nav>
    <main><h2 aria-live="polite"></h2><span></span><section></section></main>
    <footer>
      <button>${label('重播', 'Replay')}</button><button></button>
      <input type="range" min="0" max="1000" value="0" aria-label="${label('进度', 'Seek')}">
      <output></output>
    </footer>`
  document.body.append(dialog)
  const get = <T extends Element>(selector: string) => {
    const el = dialog.querySelector<T>(selector)
    if (!el) throw new Error('Missing gallery element ' + selector)
    return el
  }
  get<HTMLImageElement>('img').src = api.media['crest.svg']
  const nav = get('nav')
  const title = get('h2')
  const hint = get('main span')
  const area = get<HTMLElement>('section')
  const [replay, pause] = dialog.querySelectorAll<HTMLButtonElement>('footer button')
  const scrub = get<HTMLInputElement>('input')
  const clock = get('output')
  const c = surface(area)
  let key: Kind = 'clockwise'
  let playing = false
  let frame = 0
  let start = 0
  let progress = 0

  function draw() {
    const { clientWidth: w, clientHeight: h } = area
    const scale = Math.min(w / 545, h / 485)
    const zoom = key === 'writing' ? 5 : key === 'selection' || key === 'task' || key === 'click' ? 1.65 : 1
    const offset = key === 'release' ? -123 : key === 'click' ? -46 : key === 'flick' ? 70 : 0
    c.clearRect(0, 0, w, h)
    c.save()
    c.translate(w / 2, h / 2)
    c.scale(scale * zoom, scale * zoom)
    c.translate(offset, key === 'writing' ? 9 : 0)
    paint(c, key, progress, { span: key === 'selection' ? 210 : 480, time: effects[key][0] * progress / 1000 })
    c.restore()
    scrub.valueAsNumber = Math.round(progress * 1000)
    clock.textContent = (effects[key][0] * progress / 1000).toFixed(2) + ' s'
  }

  function tick(now: number) {
    progress = clamp((now - start) / effects[key][0])
    draw()
    if (progress < 1) frame = requestAnimationFrame(tick)
    else playback(false)
  }

  function playback(run: boolean) {
    cancelAnimationFrame(frame)
    playing = run
    pause.textContent = run ? label('暂停', 'Pause') : label('播放', 'Play')
    if (!run) return
    if (progress >= 1) progress = 0
    start = performance.now() - progress * effects[key][0]
    frame = requestAnimationFrame(tick)
  }

  function select(kind: Kind) {
    key = kind
    title.textContent = effects[key][zh ? 1 : 3]
    hint.textContent = effects[key][zh ? 2 : 4]
    c.canvas.dataset.response = key
    for (const item of nav.querySelectorAll('button')) {
      item.setAttribute('aria-pressed', String(item.dataset.effect === key))
    }
    progress = reduced.matches ? .47 : 0
    draw()
    playback(!reduced.matches)
  }

  for (const [i, kind] of (Object.keys(effects) as Kind[]).entries()) {
    const button = document.createElement('button')
    button.dataset.effect = kind
    button.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b>' + effects[kind][zh ? 1 : 3] +
      '<small>' + effects[kind][zh ? 2 : 4] + '</small>'
    button.addEventListener('click', () => select(kind))
    nav.append(button)
  }
  scrub.addEventListener('input', () => {
    playback(false)
    progress = scrub.valueAsNumber / 1000
    draw()
  })
  replay.addEventListener('click', () => {
    progress = 0
    playback(true)
  })
  pause.addEventListener('click', () => playback(!playing))
  get('header button').addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => {
    playback(false)
    api.send('close')
  })
  reduced.addEventListener('change', () => playback(false))
  dialog.showModal()
  new ResizeObserver(() => {
    resize(c, area.clientWidth, area.clientHeight)
    draw()
  }).observe(area)
  select('clockwise')
}
