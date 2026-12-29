import { clamp } from '../../src/themeInteraction/ten-crowns/light'
import { api, reduced } from './api'
import { type Art, arts, covers, draw } from './arts'

const css = `
  * { box-sizing: border-box }
  dialog {
    --brush: STKaiti, KaiTi, "Noto Serif CJK SC", Georgia, serif;
    position: absolute; inset: 0; margin: auto; padding: 0;
    width: 100vw; height: 100vh; max-width: none; max-height: none;
    display: grid; grid-template: clamp(81px, 18vh, 150px) minmax(0, 1fr) / minmax(0, 1fr) clamp(252px, 29vw, 345px);
    overflow: hidden; border: 1px solid #dcba82; border-radius: 14px;
    background: #f6fbff; color: #163b5e; font: 14px/1.5 system-ui, sans-serif;
  }
  header {
    grid-column: 1 / -1; display: flex; flex-direction: column; justify-content: center; padding: 0 5%;
    border-bottom: 1px solid #d6aa65;
    background: linear-gradient(90deg, #f8fcff 24%, #f6fbffb0 40%,transparent 61%),
      var(--sky) right 34% / auto max(100%, 23vw) no-repeat #f6fbff;
  }
  header span { letter-spacing: .16em; font: 600 clamp(12px,1.55vw,18px) var(--brush); color: #875121 }
  h1 { margin: .18em 0 0; font: bold clamp(25px,3.6vw,44px)/1.1 var(--brush); letter-spacing: .13em }
  main {
    display: grid; min-width: 0; min-height: 0; grid-template-rows: auto minmax(0, 1fr) auto;
    background: var(--spray) right top / 24% auto no-repeat,
      radial-gradient(ellipse, #fffefa 19%, #f7fcfe73 56%, transparent), linear-gradient(140deg, #cde8fb, #f6fcff 65%, #d6f0ea);
  }
  h2 {
    text-align: center; font: bold clamp(19px,2.7vw,32px)/1.2 var(--brush);
    margin: 17px 0 0; letter-spacing: .075em; color: #174875; pointer-events: none;
  }
  .stage { position: relative; min-height: 0; min-width: 0 }
  canvas { position: absolute; width: 100%; height: 100%; display: block }
  button,select { cursor: pointer; border: 0; color: inherit; background: none; font: inherit }
  :focus-visible { outline: 2px solid #a65c1c; outline-offset: -2px }
  footer { display: flex; align-items: center; padding: 10px 6% 22px; gap: 13px }
  footer button { padding: 7px 14px; border-radius: 5px 12px; background: #154972; color: #fff7e2; min-width: 5.3em }
  footer button:hover { background: #0f627a }
  select { border: 1px solid #a5bdd6; background:#fffef9; border-radius: 6px; padding: 6px }
  input { accent-color:#165785; flex: 1; min-width: 27px }
  .effects { overflow: auto; padding: 10px; scrollbar-width: thin; border-left: 1px solid #c9deeb }
  .effects button {
    display: block; width: 100%; padding: 12px; text-align: left;
    font-size: 14px; border-radius: 3px 13px 3px 13px;
  }
  .effects button:hover { background: #e2f1fa }
  .effects button[data-effect=scene] { color: #86502c }
  .effects button[aria-pressed=true] {
    background: linear-gradient(95deg,#143458,#1d7188); color: #fff6db; box-shadow: inset 3px 0 #e6bc7b;
  }
  @media (max-width: 645px) {
    dialog { grid-template: 75px minmax(0,1fr) minmax(98px,30vh) / 100%; }
    header { background-size: 100% 100%, auto 100% }
    .effects { border: 0; border-top: 1px solid #dfc5a0; padding: 6px }
    .effects button { display: inline-block; width: 50%; font-size: 12px; padding: 8px }
    h2 { margin-top: 9px }
    footer { padding: 5px 12px 10px }
  }
  @media (max-width: 406px) { .effects button { width:100% } }
`

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const dialog = document.createElement('dialog')
  const cover = api.slot === 3 ? 'seed' : 'dragon'
  dialog.style.setProperty('--sky', 'url("' + api.media[cover + '.webp'] + '")')
  dialog.style.setProperty('--spray', 'url("' + api.media['sprig.svg'] + '")')
  dialog.innerHTML = `
    <header>
      <span>${zh ? '十冠王 · 龙临曙天' : 'Ten Crowns · Dawn'}</span>
      <h1>${zh ? '仙古宝术录' : 'Arts of Tianzi'}</h1>
    </header>
    <main>
      <h2 aria-live="polite"></h2>
      <div class="stage"><canvas></canvas></div>
      <footer>
        <button class="play"></button>
        <input type="range" min="0" max="1" step=".001" aria-label="${zh ? '播放进度' : 'Progress'}">
        <select aria-label="${zh ? '播放速度' : 'Speed'}">
          <option value=".25">0.25×</option><option value=".5">0.5×</option>
          <option value="1" selected>1×</option><option value="1.5">1.5×</option>
        </select>
      </footer>
    </main>
    <div class="effects"></div>`
  document.body.append(dialog)
  function part<T extends HTMLElement>(selector: string): T {
    const el = dialog.querySelector<T>(selector)
    if (!el) throw new Error('Missing gallery element ' + selector)
    return el
  }
  const canvas = part<HTMLCanvasElement>('canvas')
  const c = canvas.getContext('2d')
  if (!c) return
  const slider = part<HTMLInputElement>('input')
  const speed = part<HTMLSelectElement>('select')
  const title = part('h2')
  const list = part('.effects')
  const play = part<HTMLButtonElement>('.play')
  let key: Art = 'clockwise'
  let frame = 0
  let last = 0
  let progress = 0
  const buttons = new Map<Art, HTMLButtonElement>()
  const paint = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    c.clearRect(0, 0, w, h)
    const scale = key === 'release' || key === 'flick' ? .301 : .375
    draw(c, key, { x: w / 2, y: h / 2 }, Math.min(w * .36, h * scale), progress)
    slider.valueAsNumber = progress
  }

  function pause(replay = false) {
    cancelAnimationFrame(frame)
    frame = 0
    play.textContent = replay ? (zh ? '重播' : 'Replay') : (zh ? '继续' : 'Resume')
    play.dataset.replay = String(replay)
  }

  function tick(time: number) {
    progress = clamp(progress + Math.max(0, time - last) * Number(speed.value) / arts[key].ms)
    last = time
    if (progress >= 1) {
      pause(true)
      progress = key === 'counterclockwise' ? .73 : .46
    } else frame = requestAnimationFrame(tick)
    paint()
  }

  function start(from: number) {
    cancelAnimationFrame(frame)
    progress = from
    last = performance.now()
    play.textContent = zh ? '暂停' : 'Pause'
    tick(last)
  }

  function select(next: Art) {
    pause(true)
    key = next
    title.textContent = zh ? arts[key].zh : arts[key].en
    for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(id === key))
    progress = key === 'counterclockwise' ? .73 : .46
    if (reduced.matches) paint()
    else start(0)
  }

  for (const id of Object.keys(arts) as Art[]) {
    const item = arts[id]
    const button = document.createElement('button')
    button.textContent = zh ? item.gesture + ' · ' + item.zh : item.action + ' · ' + item.en
    button.dataset.effect = covers.some(cover => cover === id) ? 'scene' : id
    button.dataset.technique = id
    button.onclick = () => select(id)
    buttons.set(id, button)
    list.append(button)
  }
  play.onclick = () => {
    if (frame) pause()
    else start(play.dataset.replay === 'true' ? 0 : progress)
  }
  slider.oninput = () => {
    progress = slider.valueAsNumber
    pause(progress >= 1)
    paint()
  }
  const resize = new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio)
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    paint()
  })
  dialog.onclose = () => {
    pause()
    resize.disconnect()
    api.send('close')
  }
  dialog.showModal()
  resize.observe(canvas)
  select(key)
}
