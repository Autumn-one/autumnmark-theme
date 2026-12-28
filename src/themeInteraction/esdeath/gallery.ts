import type { Sample } from '../pointerPath'
import { chapters, techniques, type Cast, type Effect, type Plugin } from './api'
import { frozen, paint } from './effects'
import { clamp } from './ice'
import { trace } from './input'

const css = `
  * { box-sizing:border-box }
  dialog { width:min(96vw,1090px); max-width:96vw; max-height:95vh; overflow:auto; color:#193b63;
    border:1px solid #fff; border-radius:10px; padding:clamp(14px,2.2vw,26px); box-shadow:0 16px 65px #09264640;
    background:radial-gradient(ellipse at 98% 0%,#cde7f9,transparent 52%),#f7fbff;
    font:14px/1.55 system-ui,sans-serif; scrollbar-color:#94b7d9 transparent }
  dialog::backdrop { background:#193b6375; backdrop-filter:blur(5px) }
  h2 { display:flex; align-items:center; gap:10px; color:#14345f; margin:0;
    font:700 clamp(17px,2.1vw,24px)/1.5 Georgia,"Noto Serif SC","Songti SC",serif; letter-spacing:.035em }
  h2::before { content:""; width:34px; height:34px; background:var(--crest) center / contain no-repeat }
  p { color:#405e7c; margin:9px 0 17px }
  header, footer { display:flex; align-items:center; justify-content:space-between; gap:14px }
  main { display:grid; grid-template-columns:minmax(0,1fr) minmax(230px,30%); gap:18px }
  section { min-width:0 }
  canvas { width:100%; height:clamp(205px,54vh,530px); display:block; cursor:crosshair; touch-action:none;
    background:radial-gradient(ellipse at 50% 54%,#fff 10%,#e4f4ff 63%,#b4d2ef);
    border:1px solid #a6c8df; border-radius:5px }
  nav { display:flex; flex-direction:column; gap:3px; overflow:auto; max-height:calc(clamp(205px,54vh,530px) + 52px);
    padding-right:6px; scrollbar-width:thin; scrollbar-color:#719dc3 transparent }
  button { font:inherit; border:1px solid #afc9e4; color:#143d67; background:#ffffffb5; padding:6px 14px;
    border-radius:4px; cursor:pointer; text-align:start }
  nav button { border:0; background:transparent; display:flex; gap:12px; align-items:center; padding:8px 10px }
  nav button::before { content:attr(data-index); font:700 12px Georgia; color:#9b364f; letter-spacing:.06em }
  nav button[aria-pressed=true] { color:white; background:#153f70; box-shadow:inset 3px 0 #af294e }
  nav button[aria-pressed=true]::before { color:#ffdfa4 }
  button:is(:hover,:focus-visible):not([aria-pressed=true]) { color:#133760; background:#d6e9f9 }
  footer { margin-top:14px }
  input { flex:1; min-width:32px; accent-color:#21679c; cursor:pointer }
  @media(max-width:700px) { main { grid-template-columns:100% } nav { max-height:29vh } }
`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const label = (cn: string, en: string) => zh ? cn : en
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const dialog = document.createElement('dialog')
  dialog.setAttribute('aria-label', label('艾斯德斯 · 摩珂钵特摩', 'Esdeath · Mahapadma'))
  dialog.style.setProperty('--crest', 'url("' + api.media['assets/themes/esdeath/insignia.svg'] + '")')
  const header = document.createElement('header')
  const title = document.createElement('h2')
  const close = document.createElement('button')
  close.textContent = label('关闭', 'Close')
  header.append(title, close)
  const hint = document.createElement('p')
  hint.textContent = label('在画面上顺时针画圈冻结时间，逆时针画圈发射冰枪。拖动进度条可逐帧查看。',
    'Draw clockwise to freeze time or counterclockwise to fire the lances. Drag the slider to inspect a frame.')
  const main = document.createElement('main')
  const section = document.createElement('section')
  const nav = document.createElement('nav')
  const canvas = document.createElement('canvas')
  const controls = document.createElement('footer')
  const play = document.createElement('button')
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.min = '0'
  slider.max = '1000'
  slider.setAttribute('aria-label', label('播放进度', 'Playback position'))
  const replay = document.createElement('button')
  replay.textContent = label('重播', 'Replay')
  controls.append(play, slider, replay)
  section.append(canvas, controls)
  main.append(section, nav)
  dialog.append(header, hint, main)
  document.body.append(dialog)
  dialog.showModal()
  const pen = canvas.getContext('2d')
  if (!pen) return
  const c = pen
  const path: Sample[] = []
  let effect: Effect = api.slot && api.slot > 1 ? chapters[api.slot - 1] ?? 'circle' : 'circle'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let elapsed = 0
  let holding = false
  let start = 0
  const length = () => techniques[effect][0] + (effect === 'charge' ? 650 : 0)

  function render() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const scale = Math.min(devicePixelRatio, 2)
    if (canvas.width !== Math.floor(w * scale) || canvas.height !== Math.floor(h * scale)) {
      holding = false
      canvas.width = w * scale
      canvas.height = h * scale
    }
    slider.value = String(Math.round(elapsed / length() * 1000))
    const hold = frozen(effect, elapsed)
    if (hold && holding) return
    holding = hold
    c.setTransform(scale, 0, 0, scale, 0, 0)
    c.clearRect(0, 0, w, h)
    const cast: Cast = { x: w * 0.5, y: h * 0.51, radius: h * 0.21 }
    if (effect === 'selection') cast.rows = [[w * 0.22, h * 0.41, w * 0.56, 24], [w * 0.22, h * 0.51, w * 0.35, 24]]
    if (effect === 'hover' || effect === 'stroke') {
      cast.path = Array.from({ length: 31 }, (_, i) => ({
        x: w * (0.17 + i * 0.022), y: h * (0.51 + Math.sin(i / 4 + elapsed * 0.003) * 0.11)
      }))
    }
    paint(c, effect, cast, elapsed, w, h)
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    play.textContent = label('播放', 'Play')
  }

  function tick(time: number) {
    elapsed = length() * clamp((time - start) / length())
    if (elapsed >= length()) {
      start = time
      elapsed = 0
    }
    render()
    frame = requestAnimationFrame(tick)
  }

  function resume() {
    cancelAnimationFrame(frame)
    play.textContent = label('暂停', 'Pause')
    if (elapsed >= length()) elapsed = 0
    start = performance.now() - elapsed
    frame = requestAnimationFrame(tick)
  }

  function select(key: Effect) {
    effect = key
    title.textContent = techniques[key][zh ? 2 : 3]
    for (const b of nav.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.effect === key))
    nav.querySelector('button[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' })
    elapsed = 0
    if (reduced.matches) {
      pause()
      elapsed = length() * 0.5
      render()
    } else resume()
  }

  for (const key of Object.keys(techniques) as Effect[]) {
    const button = document.createElement('button')
    button.textContent = techniques[key][zh ? 2 : 3]
    button.dataset.effect = key
    button.dataset.index = String(nav.childElementCount + 1).padStart(2, '0')
    button.onclick = () => select(key)
    nav.append(button)
  }
  replay.onclick = () => {
    elapsed = 0
    resume()
  }
  play.onclick = () => {
    if (frame) pause()
    else resume()
  }
  slider.oninput = () => {
    pause()
    elapsed = length() * Number(slider.value) / 1000
    render()
  }
  canvas.onpointermove = event => {
    const loop = trace(path, { x: event.offsetX, y: event.offsetY, time: performance.now() })
    if (!loop) return
    path.length = 0
    select(loop.spin > 0 ? 'circle' : 'reverseCircle')
  }
  canvas.onpointerleave = () => { path.length = 0 }
  close.onclick = () => dialog.close()
  dialog.onclose = () => {
    pause()
    api.send('close')
  }
  window.addEventListener('resize', render)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  select(effect)
}
