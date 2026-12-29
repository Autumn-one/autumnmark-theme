import { api, clamp, reduced } from './api'
import { render } from './stage'
import { chapters, effects, type Action } from './techniques'

const styles = `
* { box-sizing: border-box; }
#gallery { color: #473064; background: #fdfaff; width:100vw; height:100vh; display:grid;
  grid-template-columns: minmax(0,1fr) clamp(254px,28vw,355px); font:14px/1.5 system-ui,sans-serif; }
button, input { cursor:pointer; font:inherit; color:inherit; background:none; padding:0; border:0; }
button:focus-visible, input:focus-visible { outline:2px solid #7345a3; outline-offset:2px; }
main { position:relative; display:flex; flex-direction:column; justify-content:space-between; isolation:isolate; overflow:hidden; }
.land, canvas { position:absolute; inset:0; width:100%; height:100%; z-index:-2; background-size:cover; background-repeat:no-repeat; background-position:15% bottom; }
canvas { pointer-events:none; z-index:-1; }
header { background: linear-gradient(180deg,#faf6fff2,transparent); padding:clamp(13px,3vh,32px) 5%; pointer-events:none; }
header span { font-size:12px; letter-spacing:.22em; color:#713989; font-weight:600; }
h1,h2 { font:bold clamp(22px,3vw,37px)/1.2 STKaiti,KaiTi,Georgia,serif; letter-spacing:.06em; margin:5px 0; }
header small { color:#5d5375; }
aside { background:linear-gradient(130deg,#eadefa,transparent 19%),#fff; display:flex; flex-direction:column; min-height:0; border-left:1px solid #ddd0eb; }
h2 { margin:20px 38px 16px 22px; font-size:22px; }
.effects { flex:1; padding:0 12px 18px; overflow:auto; scrollbar-width:thin; scrollbar-color:#c7b2de transparent; }
.effects button { width:100%; padding:11px 12px; text-align:left; display:flex; justify-content:space-between;
  align-items:center; line-height:1.4; gap:9px; border-radius:3px 14px; color:#48305c; font-weight:600; }
.effects small { text-align:right; font-weight:400; color:#6b5a7e; }
.effects button:hover { background:#f3eef9; }
.effects button[aria-pressed=true] { background:linear-gradient(108deg,#452768,#774d9e); color:#fffbff; }
.effects button[aria-pressed=true] small { color:#fff0c7; }
footer { padding:8px 5% clamp(10px,3vh,30px); background:linear-gradient(transparent,#fdfaffda 50%,#fdfaff); }
.controls { display:flex; gap:15px; align-items:center; }
input { flex:1; min-width:20px; accent-color:#814da4; }
.controls button { font-weight:600; }
.play { color:#fffaff; background:#56357b; padding:6px 17px; border-radius:18px; min-width:5em; }
.speed { min-width:3em; }
nav { display:grid; gap:10px; grid-template-columns:repeat(8,minmax(0,1fr)); margin-top:15px; }
nav button { min-width:0; overflow-wrap:anywhere; display:grid; gap:4px; place-items:center; font-size:12px; font-weight:600; }
nav i { width:100%; height:clamp(28px,5.6vh,60px); border-radius:3px 12px; background: center / cover;
  border:1px solid #dfd1eb; }
nav button:is([aria-pressed=true],:hover) i { box-shadow:0 0 0 2px #704191; }
nav button[aria-pressed=true] { color:#59357a; }
@media (max-width:690px) {
  #gallery { grid-template:minmax(0,67vh) minmax(0,1fr) / 1fr; }
  header { padding:10px 16px; }
  h1 { font-size:19px; }
  h2 { font-size:17px; margin:8px 19px; }
  .effects { display:grid; grid-template-columns:repeat(auto-fit,minmax(195px,1fr)); }
  nav { grid-template-columns:repeat(4,minmax(0,1fr)); gap:4px; margin-top:7px; }
  nav button { font-size:10px; display:flex; gap:3px; }
  nav i { width:24px; height:21px; }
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
    <header><span>${zh ? '月姬 · 月影随形' : 'YUE JI · MOONSHADOW'}</span>
      <h1 aria-live="polite"></h1><small></small></header>
    <footer><div class="controls">
      <button class="play"></button>
      <input type="range" min="0" max="1000" aria-label="${zh ? '特效进度' : 'Effect position'}">
      <button class="speed" aria-label="${zh ? '播放速度' : 'Playback speed'}">1×</button>
    </div><nav aria-label="${zh ? '题图招式' : 'Cover effects'}"></nav></footer>
  </main><aside><h2>${zh ? '月影剑谱' : 'Moonshadow Arts'}</h2><div class="effects"></div></aside>`
  function find<T extends HTMLElement = HTMLElement>(selector: string) {
    const el = document.querySelector<T>(selector)
    if (!el) throw new Error('Missing gallery control ' + selector)
    return el
  }
  find('.land').style.backgroundImage = 'linear-gradient(#fdfaffe6,#fdfaff83 54%,#fdfaff37),url("' + api.media['temple.webp'] + '")'
  find('h2').style.cssText = 'background: url("' + api.media['diadem.svg'] + '") left center / 1.35em no-repeat; padding-left:1.65em'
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
    const position = { x: w / 2, y: h * .449, radius: Math.min(w * .322, h * .247, 300) }
    render(pen, selected, position, cursor * effects[selected][0])
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2)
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
      const picture = kind + '.webp'
      thumb.style.backgroundImage = 'url("' + api.media[picture] + '")'
      thumb.style.backgroundPosition = 'center ' + (kind === 'mirage' ? '16%' : kind === 'draw' ? '59%' : '41%')
      btn.prepend(thumb)
      find('nav').append(btn)
    }
    btn.onclick = () => choose(kind)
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
