import { api, clamp, reduced } from './api'
import { render } from './stage'
import { chapters, effects, type Action } from './techniques'

const styles = `
* { box-sizing: border-box; }
#gallery { color: #122949; background: #f9fcff; width:100vw; height:100vh; display:grid;
  grid-template-columns: minmax(0,1fr) clamp(274px,30vw,405px); font:14px/1.5 system-ui,sans-serif; }
button, input { cursor:pointer; font:inherit; color:inherit; background:none; padding:0; border:0; }
button:focus-visible, input:focus-visible { outline:2px solid #4c3691; outline-offset:2px; }
main { position:relative; display:flex; flex-direction:column; justify-content:space-between; isolation:isolate; overflow:hidden; }
.land, canvas { position:absolute; inset:0; width:100%; height:100%; z-index:-2; background-size:cover; background-position:64% 54%; }
canvas { pointer-events:none; z-index:-1; }
header { padding:clamp(13px,3vh,32px) 5%; pointer-events:none; background:linear-gradient(#f9fcffbb,transparent); }
header span { font-size:12px; font-weight:600; letter-spacing:.22em; color:#4c3691; }
h1,h2 { font:bold clamp(22px,3vw,37px)/1.2 Georgia,STSong,SimSun,serif; letter-spacing:.06em; margin:5px 0; }
header small { color:#3b5474; }
aside { display:flex; flex-direction:column; min-height:0; border-left:1px solid #c9d9ea; }
h2 { margin:20px 38px 16px 22px; font-size:22px; padding-left:36px; background: var(--crest) left center / 29px auto no-repeat; }
.effects button::before { content:''; flex:none; width:6px; height:10px; clip-path:polygon(80% 0,100% 60%,20% 100%,0 40%); background:#4c3691; }
.effects button[aria-pressed=true]::before { background:#8effff; }
.effects { flex:1; padding:0 12px 18px; overflow:auto; scrollbar-width:thin; scrollbar-color:#a9bada transparent; }
.effects button { width:100%; padding:11px 12px; text-align:left; display:flex; justify-content:flex-start;
  align-items:center; line-height:1.4; gap:9px; border-radius:4px; color:#122949; font-weight:600; }
.effects small { margin-left:auto; text-align:right; font-weight:400; color:#4b5b7b; }
.effects button:hover { background:#e9f2ff; }
.effects button[aria-pressed=true] { background:linear-gradient(108deg,#122949,#146e93); color:#ffffff; }
.effects button[aria-pressed=true] small { color:#c4f7ff; }
footer { padding:8px 5% clamp(10px,3vh,30px); background:linear-gradient(transparent,#f9fcffda 50%,#f9fcff); }
.controls { display:flex; gap:15px; align-items:center; }
input { flex:1; min-width:20px; accent-color:#4c3691; }
.controls button { font-weight:600; }
.play { color:#ffffff; background:#4c3691; padding:6px 17px; border-radius:2px 12px; min-width:5em; }
.speed { min-width:3em; }
nav { display:grid; gap:10px; grid-template-columns:repeat(7,minmax(0,1fr)); margin-top:15px; }
nav button { overflow-wrap:anywhere; display:grid; gap:4px; place-items:center; font-size:12px; font-weight:600; }
nav i { width:100%; height:clamp(32px,7.2vh,72px); border-radius:5px; background: center / cover;
  border:1px solid #f8feff; }
nav button:is([aria-pressed=true],:hover) i { box-shadow:0 0 0 2px #4c3691; }
nav button[aria-pressed=true] { color:#4c3691; }
@media (max-width:630px), (max-width:800px) and (min-height:640px) {
  #gallery { grid-template:minmax(0,63vh) minmax(0,1fr) / 1fr; }
  header { padding:10px 16px; }
  h1 { font-size:19px; }
  h2 { font-size:17px; margin:8px 19px; }
  .effects { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,255px),1fr)); }
  nav { gap:6px; margin-top:7px; display:flex; overflow:auto; scrollbar-width:thin; }
  nav i { height:33px; }
  .effects button { padding:9px; }
  nav button { font-size:10px; flex:1 0 52px; }
  header small { font-size:11px; }
  .controls { gap:7px; }
  footer { padding:6px 12px 12px; }
}
`

export function gallery() {
  const zh = api.locale.startsWith('zh')
  const root = document.querySelector<HTMLElement>('#gallery')
  if (!root) return
  const sheet = document.createElement('style')
  sheet.textContent = styles
  document.head.append(sheet)
  root.innerHTML = `<main><div class="land"></div><canvas></canvas>
    <header><span>${zh ? '蓝染惣右介 · 镜花水月' : 'SŌSUKE AIZEN  /  KYŌKA SUIGETSU'}</span>
      <h1 aria-live="polite"></h1><small></small></header>
    <footer><div class="controls">
      <button class="play"></button>
      <input type="range" min="0" max="1000" aria-label="${zh ? '特效进度' : 'Effect position'}">
      <button class="speed" aria-label="${zh ? '播放速度' : 'Playback speed'}">1×</button>
    </div><nav aria-label="${zh ? '题图招式' : 'Cover effects'}"></nav></footer>
  </main><aside><h2>${zh ? '镜中招式' : 'Techniques'}</h2><div class="effects"></div></aside>`
  function find<T extends HTMLElement = HTMLElement>(selector: string) {
    const el = document.querySelector<T>(selector)
    if (!el) throw new Error('Missing gallery control ' + selector)
    return el
  }
  root.style.setProperty('--crest', 'url("' + api.media['jewel.svg'] + '")')
  find('.land').style.backgroundImage = 'linear-gradient(#fbfdffef,#e5f7ffb8 66%,#e4f1ff5e),url("' + api.media['palace.webp'] + '")'
  const header = find('header')
  const footer = find('footer')
  const canvas = find<HTMLCanvasElement>('canvas')
  const pen = canvas.getContext('2d')
  if (!pen) return
  const slider = find<HTMLInputElement>('input')
  const speed = find('.speed')
  const play = find('.play')
  const buttons = new Map<Action, HTMLButtonElement>()
  let selected: Action = 'clockwise'
  let cursor = 0
  let rate = 1
  let frame = 0
  let previous = 0
  function paint() {
    if (!pen) return
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    pen.clearRect(0, 0, w, h)
    canvas.dataset.response = selected
    slider.value = String(Math.round(cursor * 1000))
    const top = header.offsetHeight
    const room = Math.max(0, h - top - footer.offsetHeight)
    const position = { x: w / 2, y: top + room * .51, radius: Math.min(w * .33, room * .358, 265) }
    render(pen, selected, position, cursor * effects[selected][0])
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(3200000 / Math.max(1, canvas.clientWidth * canvas.clientHeight)))
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    pen?.setTransform(ratio, 0, 0, ratio, 0, 0)
    paint()
  }
  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    play.textContent = cursor === 1 ? (zh ? '重播' : 'Replay') : (zh ? '播放' : 'Play')
  }
  function advance(now: number) {
    cursor = clamp(cursor + (now - previous) * rate / effects[selected][0])
    previous = now
    paint()
    if (cursor === 1) pause()
    else frame = requestAnimationFrame(advance)
  }
  function resume() {
    if (cursor >= 1) cursor = 0
    previous = performance.now()
    play.textContent = zh ? '暂停' : 'Pause'
    frame = requestAnimationFrame(advance)
  }
  function choose(kind: Action, animate = true) {
    selected = kind
    cursor = animate ? 0 : .48
    pause()
    const data = effects[kind]
    find('h1').textContent = data[zh ? 1 : 3]
    find('header small').textContent = data[zh ? 2 : 4] || (zh ? '点击题图右侧' : 'Click the right side of the cover')
    for (const [name, btn] of buttons) btn.setAttribute('aria-pressed', String(name === kind))
    paint()
    if (animate) resume()
  }
  for (const kind of Object.keys(effects) as Action[]) {
    const data = effects[kind]
    const btn = document.createElement('button')
    btn.dataset.art = kind
    btn.textContent = data[zh ? 1 : 3]
    if (data[2]) {
      const hint = document.createElement('small')
      hint.textContent = data[zh ? 2 : 4]
      btn.append(hint)
      find('.effects').append(btn)
    } else {
      const thumb = document.createElement('i')
      thumb.style.backgroundImage = 'url("' + api.media[kind + '.webp'] + '")'
      thumb.style.backgroundPosition = ['palace', 'orb', 'blade'].includes(kind) ? '83% center' : 'center 12%'
      btn.prepend(thumb)
      find('nav').append(btn)
    }
    btn.onclick = () => choose(kind, !reduced.matches)
    buttons.set(kind, btn)
  }
  slider.oninput = () => {
    cursor = Number(slider.value) / 1000
    pause()
    paint()
  }
  play.onclick = () => {
    if (frame) pause()
    else resume()
  }
  speed.onclick = () => {
    rate = rate === 1 ? .5 : rate === .5 ? .25 : 1
    speed.textContent = rate + '×'
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') api.send('close')
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  reduced.addEventListener('change', () => {
    if (reduced.matches) pause()
  })
  window.addEventListener('resize', resize)
  resize()
  choose(chapters[api.slot - 1] ?? 'clockwise', !reduced.matches)
}
