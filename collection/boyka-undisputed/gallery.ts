import { api, clamp, reduced } from './api'
import { type Art, arts, covers, draw } from './arts'

const css = `
  * { box-sizing: border-box }
  dialog {
    --type: Bahnschrift, "Arial Narrow", "Microsoft YaHei", system-ui, sans-serif;
    position: absolute; inset: 0; margin: auto; padding: 0;
    width: 100vw; height: 100vh; max-width: none; max-height: none;
    display: grid; grid-template: clamp(86px,19vh,164px) minmax(0,1fr) / minmax(0,1fr) clamp(248px,30vw,352px);
    overflow: hidden; border: 1px solid #7e5341; border-radius: 9px;
    background: #15161a; color: #f8eee1; font: 14px/1.5 var(--type);
  }
  header {
    grid-column: 1 / -1; display: flex; flex-direction: column; justify-content: center; padding: 0 5%;
    border-bottom: 2px solid #c64229;
    background: linear-gradient(90deg,#130f0f max(33%, 100% - 316px),transparent max(69%, 100% - 168px)),
      var(--sky) right center / auto 100% no-repeat #130f0f;
  }
  header span { font-weight: 700; font-size: clamp(11px,1.42vw,16px); letter-spacing: .2em; color: #ff916f }
  h1 { margin: .2em 0 0; font: 900 clamp(23px,3.65vw,46px)/1.16 var(--type); letter-spacing: .12em }
  main {
    display: grid; min-width: 0; min-height: 0; grid-template-rows: auto minmax(0, 1fr) auto;
    background:
      radial-gradient(ellipse, #191a1f 0, #0e0f13c9 60%, transparent),
      repeating-linear-gradient(55deg, #3631359e 0 1px, transparent 1px 23px),
      repeating-linear-gradient(-55deg, #3631359e 0 1px, transparent 1px 23px), #121419;
  }
  h2 {
    text-align: center; font: 800 clamp(17px,2.35vw,30px)/1.24 var(--type);
    margin: 21px 0 0; letter-spacing: .054em; color: #ffdcab; pointer-events: none;
  }
  .stage { position: relative; min-height: 0; min-width: 0 }
  canvas { position: absolute; width: 100%; height: 100%; display: block }
  button, select { cursor: pointer; border: 0; color: inherit; background: transparent; font: inherit }
  :focus-visible { outline: 2px solid #ffb670; outline-offset: -2px }
  footer { display: flex; align-items: center; padding: 8px 6% 22px; gap: 15px }
  footer button { padding: 7px 14px; border-radius: 3px; background: #b73826; color: white; font-weight: 700; min-width: 5.5em }
  footer button:hover { background: #df4833 }
  select { border: 1px solid #665449; background:#181619; border-radius: 3px; padding: 6px }
  input { accent-color:#ff7252; flex: 1; min-width: 26px; cursor: pointer }
  .effects { overflow: auto; padding: 9px; scrollbar-width: thin; border-left: 1px solid #453836; scrollbar-color: #785348 transparent }
  .effects button {
    display: block; width: 100%; padding: 13px 12px; text-align: left;
    font-size: clamp(12px,1.45vw,15px); border-bottom: 1px solid #312b2b; color: #e6ddd4;
  }
  .effects button:hover { background: #302427 }
  .effects button[data-effect=scene] { color: #ffca85 }
  .effects button[aria-pressed=true] {
    background: linear-gradient(98deg,#a12c1d,#56201a); color: #fff6eb; box-shadow: inset 3px 0 #ffc584;
  }
  @media (max-width: 645px) {
    dialog { grid-template: 76px minmax(0,1fr) minmax(100px,30vh) / 100%; }
    header { background-size: 100% 100%, auto 100% }
    .effects { border: 0; border-top: 1px solid #7b4934; padding: 6px }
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
  const cover = covers[api.slot - 1] ?? 'guard'
  dialog.style.setProperty('--sky', 'url("' + api.media[cover + '.webp'] + '")')
  dialog.innerHTML = `
    <header>
      <span>${zh ? '终极斗士 · 博伊卡' : 'YURI BOYKA'}</span>
      <h1>${zh ? '擂台回放' : 'RINGSIDE REPLAY'}</h1>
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
    const scale = .41
    draw(c, key, { x: w / 2, y: h / 2 }, Math.min(w * .34, h * scale), progress)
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
      progress = .42
    } else frame = requestAnimationFrame(tick)
    paint()
  }

  function start(from: number) {
    progress = from
    last = performance.now()
    play.dataset.replay = 'false'
    play.textContent = zh ? '暂停' : 'Pause'
    tick(last)
  }

  function select(next: Art) {
    pause(true)
    key = next
    title.textContent = zh ? arts[key].zh : arts[key].en
    for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(id === key))
    progress = .42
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
