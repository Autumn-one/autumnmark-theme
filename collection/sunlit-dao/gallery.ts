import { api, clamp, reduced } from './api'
import { type Art, arts, covers, draw, pickArt } from './arts'
import { images } from './reversalInk'

const css = `
  * { box-sizing: border-box }
  dialog {
    --ink: #183f3f;
    --serif: STKaiti, KaiTi, "Noto Serif CJK SC", Georgia, serif;
    display: grid;
    position: absolute;
    inset: 0;
    margin: auto;
    padding: 0;
    grid-template: clamp(76px, 18vh, 144px) minmax(0, 1fr) / minmax(0, 1fr) clamp(250px, 30vw, 340px);
    width: 100vw;
    height: 100vh;
    max-width: none;
    max-height: none;
    overflow: hidden;
    background: #fffdf7;
    color: var(--ink);
    border: 1px solid #c9ac71;
    border-radius: 12px;
    font: 14px/1.4 system-ui, sans-serif;
  }
  button { border: none; font: inherit; color: inherit; background: none; cursor: pointer }
  button:focus-visible, input:focus-visible { outline: 2px solid #a76119; outline-offset: -3px }
  header {
    grid-column: 1 / -1; display: flex; flex-direction: column; justify-content: center;
    gap: 4px; padding-left: 4%; border-bottom: 1px solid #dab56a;
    background: linear-gradient(90deg,#fffaf1 22%,#fffdf1ab 43%,transparent 65%),
      var(--sky) right 44% / auto max(100%, 24vw) no-repeat #fffaf1;
  }
  header span { letter-spacing: .18em; font: bold clamp(12px, 1.7vw, 17px) var(--serif); color: #99551c }
  header h1 { margin: 0; font: bold clamp(24px, 4vw, 40px)/1.1 var(--serif); letter-spacing: .08em }
  main { display: grid; min-width: 0; min-height: 0; grid-template-rows: auto minmax(0,1fr) auto;
    background: radial-gradient(ellipse at 50% 48%, #fffdf8 5%,#fffdf759 50%,transparent),
    linear-gradient(152deg,#fbf3dc,#fffdf6 52%,#d5ebe3) }
  h2 { position: relative; z-index: 1; margin: 18px 0 0; font: bold clamp(19px, 3vw, 32px)/1.3 var(--serif);
    text-align: center; letter-spacing: .07em; pointer-events: none }
  .stage { position:relative; min-height:0 }
  canvas { position:absolute; width:100%; height:100%; display:block }
  footer { display: flex; align-items: center; padding: 10px 6% 20px; gap: 14px }
  footer button { padding: 7px 19px; border-radius: 4px; background: #154f4c; color: #fff9d4 }
  footer button:hover { background:#0b746a }
  input { accent-color: #18635a; flex: 1; min-width: 32px; }
  .effects { overflow: auto; padding: 10px; scrollbar-width: thin; border-left: 1px solid #e6d7af }
  .effects button { display:block; width:100%; text-align:left; padding:11px 12px; border-radius: 4px; font-size: 14px }
  .effects button:hover { background: #f4ecda }
  .effects button[aria-pressed=true] { color: #fff5cb; background: linear-gradient(95deg,#103e3f,#216860);
    box-shadow: inset 3px 0 #dba13c }
  .effects button[data-effect=scene] { color: #854617 }
  .effects button[data-effect=scene][aria-pressed=true] { color: #fff4cb }
  @media (max-width: 650px) {
    dialog { grid-template: 74px minmax(0, 1fr) minmax(95px, 29vh) / 100%; }
    .effects { border:0; border-top:1px solid #dfc791; padding:5px }
    .effects button { display: inline-block; width: 50%; font-size: 12px; padding: 8px; }
    h2 { margin-top: 8px; }
    footer { padding: 5px 15px 9px; }
  }
  @media (max-width: 410px) { .effects button { width:100% } }
`

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const dialog = document.createElement('dialog')
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const chosen = Math.max(0, (api.slot || 1) - 1)
  const scenes = ['dawn', 'willow', 'thunder', 'grass', 'kunpeng']
  dialog.style.setProperty('--sky', 'url("' + api.media[(scenes[chosen] ?? 'dawn') + '.webp'] + '")')
  dialog.innerHTML = `
    <header>
      <span>${zh ? '荒天帝 · 以身为种' : 'Shi Hao'}</span>
      <h1>${zh ? '宝术图录' : 'Heavenly Arts'}</h1>
    </header>
    <main>
      <h2 aria-live="polite"></h2>
      <div class="stage"><canvas></canvas></div>
      <footer>
        <button class="replay"></button>
        <input type="range" min="0" max="1" step=".001" aria-label="${zh ? '播放进度' : 'Progress'}">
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
  const pen = canvas.getContext('2d')
  if (!pen) return
  const slider = part<HTMLInputElement>('input')
  const title = part('h2')
  const list = part('.effects')
  const replay = part<HTMLButtonElement>('.replay')
  let key: Art = 'clockwise'
  let current = pickArt(key)
  let frame = 0
  let startTime = 0
  const buttons = new Map<Art, HTMLButtonElement>()

  const paint = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    pen.clearRect(0, 0, w, h)
    const high = key === 'release' || key === 'context'
    const pos = { x: w / 2, y: h * (high ? .65 : .5) }
    const width = w * (current.variant ? .27 : .31)
    draw(pen, current, pos, Math.min(width, h * .392), slider.valueAsNumber)
  }

  for (const image of Object.values(images)) {
    image.addEventListener('load', () => {
      if (key === 'counterclockwise' && !frame) paint()
    }, { once: true })
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    replay.textContent = zh ? '重播' : 'Replay'
  }

  function tick(time: number) {
    const t = clamp((time - startTime) / current.ms)
    if (t >= 1) {
      pause()
      slider.value = '.42'
      paint()
      return
    }
    slider.valueAsNumber = t
    paint()
    frame = requestAnimationFrame(tick)
  }

  function start(autoplay: boolean) {
    pause()
    current = pickArt(key)
    title.textContent = zh ? current.zh : current.en
    if (current.variant) canvas.dataset.variant = current.variant
    else delete canvas.dataset.variant
    if (!autoplay) {
      slider.value = '.42'
      paint()
      return
    }
    startTime = performance.now()
    replay.textContent = zh ? '暂停' : 'Pause'
    tick(startTime)
  }

  function select(next: Art) {
    key = next
    for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(id === key))
    start(!reduced.matches)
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
  replay.onclick = () => {
    if (frame) pause()
    else start(true)
  }
  slider.oninput = () => {
    pause()
    paint()
  }
  const resize = new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio)
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
    pen.setTransform(dpr, 0, 0, dpr, 0, 0)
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
