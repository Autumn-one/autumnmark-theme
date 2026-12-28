import { api, fit, reduced, surface } from './api'
import { chapters, draw, moves, type Move } from './effects'

export function gallery() {
  const zh = api.locale.startsWith('zh')
  const label = (kind: Move) => (zh ? moves[kind].zh : moves[kind].en)
  const style = document.createElement('style')
  style.textContent = `
    * { box-sizing: border-box }
    dialog {
      --ink: #154f52;
      --jade: #147472;
      --line: #d3e2db;
      padding: 0;
      margin: auto;
      width: min(1060px, 94vw);
      height: min(754px, 91vh);
      max-width: none;
      max-height: none;
      background: #fcfdf9;
      color: var(--ink);
      border: 1px solid #c4d5c8;
      border-radius: 13px;
      box-shadow: 0 18px 64px #00282829;
      font: 14px/1.5 'Microsoft YaHei UI',system-ui,sans-serif;
      display: grid;
      grid-template-columns: minmax(205px, 25%) minmax(0, 1fr);
      grid-template-rows: auto 1fr auto;
      overflow: hidden;
    }
    dialog::backdrop { background: #16363436 }
    header,footer { display:flex; align-items:center; gap:12px; padding:14px 20px }
    header { grid-column:1/-1; border-bottom:1px solid var(--line); background:linear-gradient(90deg,#e4f3ed,#fffefa) }
    header strong { font: bold 24px 'KaiTi','Kaiti SC',Georgia,serif; letter-spacing:.05em; margin-right:auto }
    header small { font-size:13px; color:#627872 }
    nav { grid-row:2/4; min-height:0; overflow:auto; padding:8px; scrollbar-width:thin; scrollbar-color:#b5cfc1 transparent; border-right:1px solid var(--line) }
    button,select { cursor:pointer; font:inherit; border:1px solid #bfd7cf; color:var(--ink); background:transparent; border-radius:6px; padding:6px 12px; white-space:nowrap }
    button:hover,select:hover { background:#e8f5ee }
    button:focus-visible,select:focus-visible,input:focus-visible { outline:2px solid #af7534 }
    nav button { border:0; display:block; width:100%; text-align:left; padding:9px 13px; margin:2px 0; white-space:normal }
    nav button[aria-pressed=true],footer button:first-child { color:white; background:var(--jade) }
    h3 { font-size:12px; font-weight:500; color:#996327; letter-spacing:.1em; margin:14px 12px 6px }
    main { min-height:0; position:relative; isolation:isolate; background:radial-gradient(ellipse at 50% 43%,#fffefa 15%,#f5faf5 58%,#ddecdf) }
    main::before,main::after { content:''; position:absolute; width:37%; height:20%; bottom:0; background:linear-gradient(135deg,#cce4dc30,#b3d6d3a1); clip-path:polygon(0 0,9% 10%,17% 27%,19% 25%,37% 49%,49% 38%,79% 89%,90% 81%,100% 100%,0 100%); z-index:-1 }
    main::after { right:0; transform:scaleX(-1); height:27% }
    h2 { text-align:center; margin:14px; font:600 clamp(17px,2.2vw,25px) 'KaiTi','Kaiti SC',Georgia,serif; letter-spacing:.06em }
    footer { border-top:1px solid var(--line); gap:8px }
    input { accent-color:var(--jade); min-width:35px; width:100% }
    output { min-width:46px; text-align:right; font-variant-numeric:tabular-nums }
    @media(max-width:740px) {
      dialog { grid-template-columns:1fr; grid-template-rows:auto auto 1fr auto }
      header small,h3,output { display:none }
      header,footer { padding:8px 10px }
      nav { grid-row:2; display:flex; overflow:auto; padding:3px 6px; border-bottom:1px solid var(--line) }
      nav button { width:auto; white-space:nowrap; padding:6px 9px }
      button,select { padding:5px 7px }
    }`
  document.head.append(style)
  const dialog = document.createElement('dialog')
  dialog.setAttribute('aria-labelledby', 'title')
  dialog.innerHTML = `
    <header><strong id="title">${zh ? '李慕婉 · 丹成花开' : 'Li Muwan · Spring in Bloom'}</strong>
      <small>${zh ? '特效画廊' : 'Effect gallery'}</small>
      <button type="button" id="close">${zh ? '关闭' : 'Close'}</button></header>
    <nav aria-label="${zh ? '招式' : 'Effects'}"></nav>
    <main><h2></h2></main>
    <footer>
      <button type="button" id="play"></button>
      <button type="button" id="replay">${zh ? '重播' : 'Replay'}</button>
      <input type="range" min="0" max="1" step=".001" aria-label="${zh ? '播放进度' : 'Progress'}">
      <output></output>
      <select aria-label="${zh ? '播放速度' : 'Playback speed'}">
        <option value=".25">0.25×</option><option value=".5">0.5×</option>
        <option value="1" selected>1×</option><option value="1.5">1.5×</option>
      </select>
    </footer>`
  document.body.append(dialog)
  function control<K extends keyof HTMLElementTagNameMap>(tag: K, suffix = '') {
    const node = dialog.querySelector<HTMLElementTagNameMap[K]>(tag + suffix)
    if (!node) throw new Error('Missing gallery control ' + tag + suffix)
    return node
  }
  const stage = control('main')
  const c = surface(stage, 'showcase')
  const title = control('h2')
  const nav = control('nav')
  const play = control('button', '#play')
  const range = control('input')
  const speed = control('select')
  const output = control('output')
  const entries = new Map<Move, HTMLButtonElement>()
  let current: Move = 'clockwise'
  let progress = 0
  let frame = 0
  let last = 0
  let running = false
  const groups: Partial<Record<Move, string>> = {
    clockwise: zh ? '丹道与阵法' : 'Alchemy & wards',
    arrival: zh ? '行止' : 'Movement',
    selection: zh ? '笔墨' : 'Writing',
    grove: zh ? '五卷题图' : 'Chapters'
  }

  function paint() {
    const w = stage.clientWidth
    const h = stage.clientHeight
    c.clearRect(0, 0, w, h)
    c.save()
    c.translate(w / 2, h / 2 + 18)
    const scale = Math.min(w, h - 42) / 490
    c.scale(scale, scale)
    draw(c, current, progress, -0.46, progress)
    c.restore()
    range.value = String(progress)
    output.textContent = ((progress * moves[current].duration) / 1000).toFixed(2) + 's'
  }

  function advance(now: number) {
    progress += (Math.max(0, Math.min(90, now - last)) * Number(speed.value)) / moves[current].duration
    last = now
    if (progress >= 1) progress = 0
    paint()
    frame = requestAnimationFrame(advance)
  }

  function playback(on: boolean) {
    cancelAnimationFrame(frame)
    running = on
    play.textContent = on ? (zh ? '暂停' : 'Pause') : zh ? '播放' : 'Play'
    last = performance.now()
    paint()
    if (on) frame = requestAnimationFrame(advance)
  }

  function choose(kind: Move) {
    entries.get(current)?.setAttribute('aria-pressed', 'false')
    current = kind
    const button = entries.get(current)
    if (!button) return
    button.setAttribute('aria-pressed', 'true')
    button.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    title.textContent = label(kind).split(' · ')[1]
    c.canvas.dataset.response = kind
    progress = reduced.matches ? 0.48 : 0
    playback(!reduced.matches)
  }

  for (const kind of Object.keys(moves) as Move[]) {
    if (groups[kind]) {
      const h = document.createElement('h3')
      h.textContent = groups[kind]
      nav.append(h)
    }
    const button = document.createElement('button')
    button.textContent = label(kind)
    button.dataset.effect = kind
    button.setAttribute('aria-pressed', 'false')
    button.onclick = () => choose(kind)
    nav.append(button)
    entries.set(kind, button)
  }
  control('button', '#close').onclick = () => dialog.close()
  dialog.onclose = () => {
    cancelAnimationFrame(frame)
    api.send('close')
  }
  play.onclick = () => playback(!running)
  control('button', '#replay').addEventListener('click', () => {
    progress = 0
    playback(true)
  })
  range.oninput = () => {
    progress = Number(range.value)
    playback(false)
  }
  new ResizeObserver(() => {
    fit(c, stage.clientWidth, stage.clientHeight)
    paint()
  }).observe(stage)
  dialog.showModal()
  choose(chapters[api.slot - 1] ?? 'clockwise')
}
