import { api, clamp, reduced } from './api'
import { type Art, arts, covers, draw } from './arts'

const css = `
* { box-sizing: border-box }
dialog {
  --ink: #153f4f;
  --brush: Georgia, "STZhongsong", "Songti SC", SimSun, serif;
  position: absolute;
  inset: 0;
  display: grid;
  grid-template: clamp(72px, 18vh, 146px) minmax(0, 1fr) / minmax(0, 1fr) clamp(255px, 30vw, 360px);
  margin: auto;
  padding: 0;
  width: 100vw;
  height: 100vh;
  max-height: none;
  max-width: none;
  background: #fcfcf7;
  border-radius: 12px;
  border: 1px solid #becec5;
  color: var(--ink);
  overflow: hidden;
  font: 14px/1.5 system-ui, sans-serif;
}
button { background: transparent; border: 0; cursor: pointer; font: inherit; color: inherit }
button:focus-visible, input:focus-visible { outline: 2px solid #105e69; outline-offset: -3px }
header {
  display: flex;
  flex-direction: column;
  grid-column: 1 / -1;
  justify-content: center;
  padding-left: 5%;
  background: linear-gradient(90deg, #eff4e9 26%, #fcf8e9a6 38%, transparent 68%),
    var(--art) right 37% / auto max(100%, 21vw) no-repeat #eff4e9;
  border-bottom: 1px solid #bc873c;
}
header span { font: 600 clamp(12px, 1.34vw, 16px)/1.7 var(--brush); letter-spacing: .12em; color: #895120 }
h1 { margin: 0; font: bold clamp(21px, 3.5vw, 39px)/1.2 var(--brush); letter-spacing: .08em }
main {
  display: grid; min-width: 0; min-height: 0;
  grid-template-rows: auto minmax(0, 1fr) auto;
  background: radial-gradient(ellipse at center, #fffef8 26%, #eef5f399 65%, #d1e4e1),
    linear-gradient(135deg,#c3d9d6,#fffcf3 45%,#d5e7ec);
}
h2 { text-align: center; font: bold clamp(19px, 3vw, 29px)/1.3 var(--brush); margin: 16px 0 0; letter-spacing: .08em }
.stage { min-height: 0; position: relative }
canvas { display: block; position: absolute; width: 100%; height: 100% }
footer { display: flex; align-items: center; gap: 12px; padding: 8px 5% 17px }
footer button { padding: 7px 15px; border-radius: 6px; color: #fff8e2; background: var(--ink); min-width: 64px }
footer button:hover { background: #21636b }
footer button.speed { background: #fffbed; color: var(--ink); border: 1px solid #bb9358; min-width: 67px }
input { accent-color: #11616c; flex: 1; min-width: 32px }
.effects { overflow: auto; padding: 10px; scrollbar-width: thin; border-left: 1px solid #b8d2ca }
.effects button { display: block; text-align: left; padding: 11px 12px; width: 100%; border-radius: 3px;
  line-height: 1.34; color: #335460 }
.effects button:hover { background: #dfefe9 }
.effects button[aria-pressed=true] {
  background: linear-gradient(105deg, #10394b, #196369); color: #fffef2;
  box-shadow: inset 3px 0 #e7b755;
}
.effects button[data-effect=scene]:not([aria-pressed=true]) { color: #8b481e }
@media (max-width: 680px) {
  dialog { grid-template: 69px minmax(0, 1fr) minmax(93px, 28vh) / 100% }
  footer { padding: 5px 4% 10px; gap: 7px }
  .effects { border-left: none; border-top: 1px solid #becec5; padding: 4px }
  .effects button { display: inline-block; width: 50%; font-size: 12px; padding: 9px }
  h2 { margin: 7px 0 0 }
}
@media (max-width: 408px) { .effects button { width: 100% } }
`

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const dialog = document.createElement('dialog')
  const scene = covers[api.slot - 1] ?? 'freedom'
  dialog.style.setProperty('--art', 'url("' + api.media[scene + '.webp'] + '")')
  dialog.setAttribute('aria-labelledby', 'title')
  dialog.innerHTML = `
    <header>
      <span>${zh ? '艾伦·耶格尔 · 自由之海' : 'EREN YEAGER  /  SEA OF FREEDOM'}</span>
      <h1 id="title">${zh ? '调查兵团 · 特效档案' : 'Scout Field Notes'}</h1>
    </header>
    <main>
      <h2 aria-live="polite"></h2>
      <div class="stage"><canvas></canvas></div>
      <footer>
        <button class="replay"></button>
        <input type="range" min="0" max="1" step=".001" value=".42" aria-label="${zh ? '播放进度' : 'Progress'}">
        <button class="speed" aria-label="${zh ? '切换播放速度' : 'Playback speed'}">1×</button>
      </footer>
    </main>
    <div class="effects"></div>`
  document.body.append(dialog)
  function part<T extends HTMLElement>(selector: string) {
    const el = dialog.querySelector<T>(selector)
    if (!el) throw new Error('Gallery is missing ' + selector)
    return el
  }
  const canvas = part<HTMLCanvasElement>('canvas')
  const pen = canvas.getContext('2d')
  if (!pen) return
  const slider = part<HTMLInputElement>('input')
  const title = part('h2')
  const list = part('.effects')
  const replay = part<HTMLButtonElement>('.replay')
  const speed = part<HTMLButtonElement>('.speed')
  const buttons = new Map<Art, HTMLButtonElement>()
  let key: Art = 'clockwise'
  let frame = 0
  let rate = 1
  let last = 0
  let finished = true

  const paint = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const y = key === 'release' || key === 'breach' ? .61 : .5
    pen.clearRect(0, 0, w, h)
    const scale = Math.min(w * .385, h * (y > .5 ? .365 : .42))
    draw(pen, key, { x: w / 2, y: h * y }, scale, slider.valueAsNumber)
  }

  function stop(end: boolean) {
    cancelAnimationFrame(frame)
    frame = 0
    finished = end
    replay.textContent = end ? (zh ? '重播' : 'Replay') : (zh ? '继续' : 'Play')
  }
  function tick(now: number) {
    const t = clamp(slider.valueAsNumber + Math.max(0, now - last) * rate / arts[key].ms)
    last = now
    if (t >= 1) {
      stop(true)
      slider.valueAsNumber = .42
    } else {
      slider.valueAsNumber = t
      frame = requestAnimationFrame(tick)
    }
    paint()
  }
  function play() {
    if (finished || slider.valueAsNumber === 1) slider.valueAsNumber = 0
    replay.textContent = zh ? '暂停' : 'Pause'
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
  function select(next: Art) {
    stop(true)
    key = next
    canvas.dataset.response = key
    title.textContent = zh ? arts[key].zh : arts[key].en
    for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(id === key))
    slider.valueAsNumber = .42
    paint()
    if (!reduced.matches) play()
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
    if (frame) stop(false)
    else play()
  }
  speed.onclick = () => {
    rate = rate === 1 ? .5 : rate === .5 ? .25 : 1
    speed.textContent = rate + '×'
  }
  slider.oninput = () => {
    stop(false)
    paint()
  }
  const resize = new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio, Math.sqrt(1900000 / Math.max(1, canvas.clientWidth * canvas.clientHeight)))
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
    pen.setTransform(dpr, 0, 0, dpr, 0, 0)
    paint()
  })
  dialog.onclose = () => {
    stop(true)
    resize.disconnect()
    api.send('close')
  }
  dialog.showModal()
  resize.observe(canvas)
  select(key)
}
