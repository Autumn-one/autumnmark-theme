import { api, clamp, reduced } from './api'
import { type Art, arts, covers, draw } from './arts'

const css = `
  * { box-sizing: border-box }
  dialog {
    --ink: #11264c;
    --serif: Georgia, STKaiti, KaiTi, "Noto Serif CJK SC", serif;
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
    background: #fbfdff;
    color: var(--ink);
    border: 1px solid #afc7df;
    border-radius: 12px;
    font: 14px/1.4 system-ui, sans-serif;
  }
  button { border: none; font: inherit; color: inherit; background: none; cursor: pointer }
  button:focus-visible, input:focus-visible { outline: 2px solid #0b71c4; outline-offset: -3px }
  header {
    grid-column: 1 / -1; display: flex; flex-direction: column; justify-content: center;
    gap: 4px; padding-left: 4%; border-bottom: 1px solid #78afe8;
    background: linear-gradient(90deg,#ffffff 23%,#ffffffbb 41%,transparent 65%),
      var(--sky) right 40% / auto max(100%, 18vw) no-repeat white;
  }
  header span { letter-spacing: .18em; font: bold clamp(12px, 1.7vw, 17px) var(--serif); color: #185ca9 }
  header h1 { margin: 0; font: bold clamp(24px, 4vw, 40px)/1.1 var(--serif); letter-spacing: .08em }
  main { display: grid; min-width: 0; min-height: 0; grid-template-rows: auto minmax(0,1fr) auto;
    background: radial-gradient(ellipse at 50% 48%, #ffffff 5%,#ffffff59 50%,transparent),
    linear-gradient(152deg,#d7ebff,#ffffff 52%,#e3e2ff) }
  h2 { position: relative; z-index: 1; margin: 18px 0 0; font: bold clamp(19px, 3vw, 32px)/1.3 var(--serif);
    text-align: center; letter-spacing: .07em; pointer-events: none }
  .stage { position:relative; min-height:0 }
  canvas { position:absolute; width:100%; height:100%; display:block }
  footer { display: flex; align-items: center; padding: 10px 6% 20px; gap: 14px }
  footer button { padding: 7px 19px; border-radius: 4px; background: #153567; color: #fff }
  footer button:hover { background:#115abe }
  input { accent-color: #155bbf; flex: 1; min-width: 32px; }
  .effects { overflow: auto; padding: 10px; scrollbar-width: thin; border-left: 1px solid #d6deec }
  .effects button { display:block; width:100%; text-align:left; padding:11px 12px; border-radius: 4px; font-size: 14px }
  .effects button:hover { background: #e2f3ff }
  .effects button[aria-pressed=true] { color: #ffffff; background: linear-gradient(95deg,#142558,#14498e);
    box-shadow: inset 3px 0 #26dcff }
  .effects button[data-effect=scene] { color: #a62b48 }
  .effects button[data-effect=scene][aria-pressed=true] { color: #fff }
  @media (max-width: 650px) {
    dialog { grid-template: 74px minmax(0, 1fr) minmax(95px, 29vh) / 100%; }
    .effects { border:0; border-top:1px solid #c0d9ed; padding:5px }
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
  dialog.innerHTML = `
    <header>
      <span>${zh ? '咒术回战 · 晴空结界' : 'Jujutsu Kaisen'}</span>
      <h1>${zh ? '术式图鉴' : 'Cursed Techniques'}</h1>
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
  let frame = 0
  let start = 0
  let paused = false
  const buttons = new Map<Art, HTMLButtonElement>()

  const paint = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    pen.clearRect(0, 0, w, h)
    const pos = { x: w / 2, y: h / 2 }
    const ratio = key === 'release' ? .21 : .345
    draw(pen, key, pos, Math.min(w * ratio, h * .393), slider.valueAsNumber)
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    paused = slider.valueAsNumber > 0 && slider.valueAsNumber < 1
    replay.textContent = paused ? (zh ? '继续' : 'Resume') : (zh ? '重播' : 'Replay')
  }

  function tick(time: number) {
    const t = clamp((time - start) / arts[key].ms)
    if (t >= 1) {
      slider.value = '1'
      pause()
      slider.value = '.42'
      paint()
      return
    }
    slider.valueAsNumber = t
    paint()
    frame = requestAnimationFrame(tick)
  }

  function play() {
    const offset = paused ? slider.valueAsNumber * arts[key].ms : 0
    paused = false
    start = performance.now() - offset
    replay.textContent = zh ? '暂停' : 'Pause'
    tick(start + offset)
  }

  function select(next: Art) {
    pause()
    paused = false
    replay.textContent = zh ? '重播' : 'Replay'
    key = next
    const portrait = covers.find(name => name === next) ?? covers[chosen] ?? covers[0]
    dialog.style.setProperty('--sky', 'url("' + api.media[portrait + '.webp'] + '")')
    const technique = arts[key]
    title.textContent = zh ? technique.zh : technique.en
    for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(id === key))
    slider.value = '.42'
    if (reduced.matches) paint()
    else play()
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
    else play()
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
  reduced.addEventListener('change', () => {
    if (reduced.matches && frame) pause()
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
