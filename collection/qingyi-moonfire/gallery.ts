import { api, context, reduced } from './api'
import { arts, group, type Art } from './arts'
import { clamp, tau } from './jade'
import { render } from './stage'

const style = `
  * { box-sizing:border-box }
  dialog {
    --ink:#143f5d; --blue:#066b7b; --gold:#986021;
    position:fixed; inset:0; margin:0; width:100vw; height:100vh; max-width:none; max-height:none;
    border:1px solid #a7cbd5; border-radius:16px; padding:0; overflow:hidden; color:var(--ink);
    font:14px/1.5 'Microsoft YaHei UI',system-ui,sans-serif; background:#f8fdfd;
    display:grid;grid-template-columns:minmax(240px,26%) 1fr;grid-template-rows:70px minmax(0,1fr) 64px
  }
  header { grid-column:1/-1; display:flex;align-items:center;gap:13px;padding:0 20px;border-bottom:1px solid #b8dadd;
    background:linear-gradient(110deg,#daf4f2,#fff 58%,#f4eaf9) }
  img { width:43px }
  h1,h2 { font:700 25px/1.2 'STKaiti','KaiTi',Georgia,serif;margin:0;letter-spacing:.045em }
  header span { color:#3e6270; padding-left:16px;border-left:1px solid #a5c0c4; margin-left:6px;letter-spacing:.08em }
  button { cursor:pointer;border:0; font:inherit; color:inherit; background:none }
  button:focus-visible, input:focus-visible { outline:2px solid #af7118; outline-offset:-2px }
  nav { grid-row:2/4;padding:12px 9px;overflow:auto;scrollbar-width:thin;scrollbar-color:#a6cacf transparent;
    border-right:1px solid #b8dadd }
  .effects button { display:block; width:100%;text-align:left;padding:10px 10px 10px 13px;border-radius:4px 14px;font-size:13px }
  .effects button::before { content:attr(data-number); margin-right:12px;color:var(--gold);font:italic 14px Georgia,serif }
  .effects button:hover { background:#e2f4f5 }
  .effects button[aria-pressed=true] { color:white;background:linear-gradient(100deg,#113961,#067d85) }
  .effects button[aria-pressed=true]::before { color:#ffdc89 }
  section { position:relative; min-width:0;min-height:0;background-size:auto 115%;background-position:0 80%;overflow:hidden }
  section::before { content:'';position:absolute;inset:0;background:linear-gradient(#ffffffdb, #f4fdffd9 54%, #f8fdfc61) }
  canvas { position:absolute;inset:0;width:100%;height:100% }
  h2 { position:absolute;left:0;right:0;top:18px;text-align:center;pointer-events:none;font-size:clamp(17px,2.35vw,28px) }
  h2::after { display:block;margin:8px auto;content:'';width:116px;height:12px;background:var(--rule) center / 100% auto no-repeat }
  footer { display:flex;align-items:center;gap:14px;padding:0 19px;border-top:1px solid #c5e2e9;color:#1d5367 }
  footer button { background:#e1f2f2;padding:6px 14px;border-radius:24px;font-weight:600 }
  footer button:hover { background:#c9e7ea }
  footer .toggle { background:var(--blue);color:#fff;min-width:84px }
  footer .toggle:hover { background:#15476a }
  input { accent-color:var(--blue);flex:1; min-width:0 }
  output { font:15px Georgia,serif;font-variant-numeric:tabular-nums }
  @media(max-width:720px) {
    dialog { grid-template-columns:100%;grid-template-rows:54px minmax(0,1fr) 54px 104px }
    h1 { font-size:20px } header span { display:none }
    nav { grid-row:4;display:grid;grid-template-rows:1fr 1fr;grid-auto-flow:column;grid-auto-columns:max-content;
      padding:4px;overflow-x:auto;border-top:1px solid #c5e2e9 }
    .effects button { padding:6px 10px }
    footer { padding:0 8px;gap:5px } footer button { padding:6px 8px } footer .toggle { min-width:65px }
  }
`

function find<T extends Element>(parent: Element, selector: string) {
  const el = parent.querySelector<T>(selector)
  if (!el) throw new Error('Missing gallery element ' + selector)
  return el
}

export function gallery() {
  const chinese = api.locale?.toLowerCase().startsWith('zh')
  const label = (zh: string, en: string) => chinese ? zh : en
  const sheet = document.createElement('style')
  sheet.textContent = style
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  dialog.innerHTML = `<header><img alt=""><h1></h1><span></span></header>
    <nav class="effects"></nav><section><canvas></canvas><h2></h2></section>
    <footer><button class="toggle"></button><input type="range" min="0" max="1" step=".001">
    <output></output><button class="restart"></button></footer>`
  find<HTMLImageElement>(dialog, 'img').src = api.media['sigil.svg']
  find<HTMLHeadingElement>(dialog, 'h1').textContent = label('清漪 · 青月流焰', 'Qing Yi · Azure Moonfire')
  find<HTMLSpanElement>(dialog, 'header span').textContent = label('宝术图鉴', 'Techniques')
  const nav = find<HTMLElement>(dialog, 'nav')
  const title = find<HTMLHeadingElement>(dialog, 'h2')
  const canvas = find<HTMLCanvasElement>(dialog, 'canvas')
  const ctx = context(canvas)
  const slider = find<HTMLInputElement>(dialog, 'input')
  const output = find<HTMLOutputElement>(dialog, 'output')
  const toggle = find<HTMLButtonElement>(dialog, '.toggle')
  const restart = find<HTMLButtonElement>(dialog, '.restart')
  slider.setAttribute('aria-label', label('特效进度', 'Playback position'))
  restart.textContent = label('重播', 'Replay')
  find<HTMLElement>(dialog, 'section').style.backgroundImage = 'url("' + api.media['kindling.webp'] + '")'
  dialog.style.setProperty('--rule', 'url("' + api.media['tide.svg'] + '")')
  document.body.append(dialog)
  dialog.showModal()

  let current: Art = 'clockwise'
  let progress = .42
  let frame = 0
  let origin = 0
  const keys = Object.keys(arts) as Art[]
  const buttons = keys.map((key, i) => {
    const button = document.createElement('button')
    button.dataset.effect = group(key)
    button.dataset.technique = key
    button.dataset.number = String(i + 1).padStart(2, '0')
    button.textContent = label(arts[key].zh, arts[key].en)
    button.onclick = () => select(key)
    nav.append(button)
    return button
  })

  function draw() {
    slider.value = String(progress)
    output.value = (progress * arts[current].duration / 1000).toFixed(2) + ' s'
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    ctx.clearRect(0, 0, w, h)
    const radius = Math.max(1, Math.min(w * .435, (h - 50) * .437, 338))
    const angle = current === 'charge' ? progress * tau : current === 'flick' ? -.38 : 0
    render(ctx, current, { x: w / 2, y: h / 2 + 25 }, radius, progress, angle, current === 'charge' ? progress : 1)
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = canvas.clientWidth * ratio
    canvas.height = canvas.clientHeight * ratio
    ctx.scale(ratio, ratio)
    draw()
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    toggle.textContent = label('播放', 'Play')
  }

  function tick(now: number) {
    progress = clamp((now - origin) / arts[current].duration)
    if (progress === 1) {
      pause()
      progress = .42
    } else frame = requestAnimationFrame(tick)
    draw()
  }

  function play(from: number) {
    pause()
    progress = from
    toggle.textContent = label('暂停', 'Pause')
    origin = performance.now() - progress * arts[current].duration
    frame = requestAnimationFrame(tick)
  }

  function select(key: Art) {
    pause()
    current = key
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.technique === key)))
    title.textContent = label(arts[key].zh, arts[key].en)
    progress = .42
    draw()
    if (!reduced.matches) play(0)
  }

  slider.oninput = () => {
    pause()
    progress = Number(slider.value)
    draw()
  }
  toggle.onclick = () => {
    if (frame) pause()
    else play(progress === 1 ? 0 : progress)
  }
  restart.onclick = () => play(0)
  dialog.oncancel = () => api.send('close')
  reduced.addEventListener('change', pause)
  new ResizeObserver(resize).observe(canvas)
  resize()
  select(current)
}
