import { api, clamp, reduced } from './api'
import { render } from './stage'
import { chapters, effects, type Action } from './techniques'

const styles = `
* { box-sizing:border-box }
#gallery { width:100vw; height:100vh; display:grid; grid-template-columns:minmax(0,1fr) clamp(265px,29vw,356px);
  font:14px/1.5 system-ui,sans-serif; color:#163640; background:#fbfdfc; }
button,input { cursor:pointer; font:inherit; color:inherit; border:none; background:none; padding:0 }
:focus-visible { outline:2px solid #008769; outline-offset:2px }
main { display:flex; position:relative; flex-direction:column; justify-content:space-between; overflow:hidden; isolation:isolate }
.land, canvas { position:absolute; inset:0; width:100%; height:100%; z-index:-2; background-size:cover; background-position:73% bottom }
canvas { pointer-events:none; z-index:-1 }
header { padding:clamp(14px,3.6vh,38px) 5% 0; pointer-events:none }
header span { font:600 12px Georgia,serif; color:#006b60; letter-spacing:.19em }
h1,h2 { font:bold clamp(24px,2.8vw,42px)/1.24 Georgia,SimSun,serif; letter-spacing:.045em; margin:8px 0 4px; color:#102e36 }
header small { color:#245953; font-size:13px; letter-spacing:.04em }
aside { min-height:0; display:flex; flex-direction:column; border-left:1px solid #bed8d2 }
h2 { margin:20px 38px 14px 23px; font-size:21px }
.effects { flex:1; overflow:auto; padding:0 12px 17px; scrollbar-width:thin; scrollbar-color:#99c0b8 transparent }
.effects button { width:100%; display:flex; justify-content:space-between; align-items:center; gap:8px;
  border-radius:1px 11px; padding:11px 12px; text-align:left; color:#14434b; font-weight:600 }
.effects small { color:#55706e; text-align:right; font-weight:400; font-size:12px }
.effects button:hover { background:#e4f7f1 }
.effects button[aria-pressed=true] { color:#f5fffd; background:linear-gradient(105deg,#112737,#105459); box-shadow:inset 3px 0 #55eabb }
.effects button[aria-pressed=true] small { color:#b1f8e4 }
footer { padding:14px 5% clamp(12px,3vh,26px); background:linear-gradient(transparent,#fbfdfce6 30%,#fbfdfc) }
.controls { display:flex; gap:15px; align-items:center; font-weight:600 }
input { flex:1; min-width:24px; accent-color:#007967 }
.play { color:#f6fffc; background:#0b4645; border-radius:2px 10px; padding:6px 14px; min-width:5em }
.speed { min-width:3em }
nav { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); margin-top:15px; gap:11px }
nav button { display:grid; gap:6px; place-items:center; font-size:12px; font-weight:600 }
nav i { width:100%; height:clamp(38px,8vh,78px); border:1px solid #fff; border-radius:2px 10px; background:75% 40% / cover }
nav [aria-pressed=true],nav button:hover { color:#006658 }
nav button:is([aria-pressed=true],:hover) i { box-shadow:0 0 0 2px #067869 }
@media(max-width:705px) {
  #gallery { grid-template:minmax(0,64vh) minmax(0,1fr) / 1fr }
  header { padding:9px 15px }
  h1 { font-size:20px }
  h2 { margin:6px 16px; font-size:16px }
  .effects { display:grid; grid-template-columns:repeat(auto-fit,minmax(202px,1fr)) }
  nav { gap:5px; margin-top:8px }
  nav i { height:31px }
  nav button { font-size:10px }
  footer { padding:5px 12px 8px }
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
    <header><span>${zh ? '乌尔奇奥拉 · 虚夜残月' : 'ULQUIORRA · CUATRO'}</span>
      <h1 aria-live="polite"></h1><small></small></header>
    <footer><div class="controls">
      <button class="play"></button>
      <input type="range" min="0" max="1000" aria-label="${zh ? '特效进度' : 'Effect position'}">
      <button class="speed" aria-label="${zh ? '播放速度' : 'Playback speed'}">1×</button>
    </div><nav aria-label="${zh ? '题图招式' : 'Cover effects'}"></nav></footer>
  </main><aside><h2>${zh ? '破面招式' : 'Techniques'}</h2><div class="effects"></div></aside>`
  function find<T extends HTMLElement = HTMLElement>(selector: string) {
    const el = document.querySelector<T>(selector)
    if (!el) throw new Error('Missing gallery control ' + selector)
    return el
  }
  find('.land').style.backgroundImage = 'linear-gradient(#fbfdfc, #fbfdfcbd 41%, #fbfdfc30),url("' + api.media['desert.svg'] + '")'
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
    const position = { x: w / 2, y: h * .435, radius: Math.min(w * .286, h * .221, 274) }
    render(pen, selected, position, cursor * effects[selected][0])
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(3000000 / Math.max(1, canvas.clientWidth * canvas.clientHeight)))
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
      if (kind === 'corazon') thumb.style.backgroundPosition = '57% 45%'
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
