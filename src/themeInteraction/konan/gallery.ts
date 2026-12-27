import type { Sample } from '../pointerPath'
import type { Plugin } from './api'
import { chapters, duration, paint, type Cast, type Effect } from './effects'
import { trace } from './input'
import { clamp } from './paper'

const choices: Record<Effect, [string, string]> = {
  circle: ['顺时针 · 式纸之舞', 'Clockwise · Paper angel'],
  reverseCircle: ['逆时针 · 神之纸者之术', 'Counterclockwise · Paper abyss'],
  click: ['左键 · 纸手里剑', 'Click · Paper shuriken'],
  context: ['右键 · 纸缚', 'Right-click · Paper binding'],
  charge: ['长按 · 环刃聚合', 'Hold · Fold a blade'],
  release: ['松手 · 纸环刃', 'Release · Paper chakram'],
  middle: ['中键 · 纸枪齐射', 'Middle · Spear volley'],
  double: ['双击 · 纸蝶侦察', 'Double-click · Paper scouts'],
  combo: ['三连击 · 连环起爆符', 'Triple-click · Explosive tags'],
  hover: ['移动 · 蝶引', 'Move · Butterfly trail'],
  wheel: ['滚轮 · 纸雨', 'Scroll · Paper drizzle'],
  flick: ['快划 · 纸枪突刺', 'Flick · Paper lance'],
  stroke: ['拖动 · 折痕', 'Drag · Crease'],
  dwell: ['停留 · 水上纸花', 'Dwell · Floating rose'],
  arrival: ['进入 · 雨中聚纸', 'Enter · Gathering paper'],
  departure: ['离开 · 红纸归家', 'Leave · Homecoming'],
  selection: ['选区 · 纸封', 'Select · Paper seal'],
  type: ['输入 · 片纸涟漪', 'Type · Ripple'],
  save: ['保存 · 红笺', 'Save · Red letter'],
  reward: ['完成 · 晓之花', 'Complete · Rose of dawn']
}

const css = `
  * { box-sizing:border-box }
  dialog { width:min(96vw,1080px); max-width:96vw; max-height:95vh; overflow:auto; color:#e2e2f6;
    border:1px solid #534969; background:linear-gradient(128deg,#1b2e4a,#0e1726 53%); padding:clamp(10px,2vw,26px);
    font:14px/1.5 system-ui,sans-serif; border-radius:9px }
  dialog::backdrop { background:#050712ae }
  h2 { font-size:20px; font-weight:550; margin:0; color:#ffefde }
  h2::before { content:""; display:inline-block; width:22px; height:22px; margin-right:10px;
    background:var(--paper-rose) center/contain no-repeat; vertical-align:-3px }
  p { margin:8px 0 18px; color:#b8cfea }
  header, footer { display:flex; align-items:center; gap:12px; justify-content:space-between }
  main { display:grid; grid-template-columns:minmax(0,1fr) minmax(220px,26%); gap:16px }
  section { display:flex; flex-direction:column; min-width:0; gap:14px }
  canvas { width:100%; height:clamp(230px,55vh,520px); background:radial-gradient(ellipse at 51% 62%,#1b3754,#060d1d 77%);
    border:1px solid #36394d; border-radius:5px; cursor:crosshair; touch-action:none }
  nav { display:flex; flex-direction:column; gap:4px; max-height:calc(clamp(230px,55vh,520px) + 50px); overflow:auto }
  button { font:inherit; cursor:pointer; border:1px solid #393955; border-radius:4px; padding:6px 13px;
    background:#192943; color:#d3d5eb; text-align:start }
  nav button { background:transparent; border-color:transparent }
  button:is(:hover,:focus-visible) { color:#fff5e6; background:#263c5d }
  button[aria-pressed=true] { color:#fff0e7; background:#2b3c57; box-shadow:inset 3px 0 #ffa38e }
  input { accent-color:#b6caff; flex:1; min-width:40px }
  @media(max-width:670px) { main { grid-template-columns:100% } nav { max-height:none } }
`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const text = (cn: string, en: string) => zh ? cn : en
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const dialog = document.createElement('dialog')
  const head = document.createElement('header')
  const title = document.createElement('h2')
  const hint = document.createElement('p')
  const close = document.createElement('button')
  close.textContent = text('关闭', 'Close')
  head.append(title, close)
  hint.textContent = text('在画面里直接画圈。顺时针展开纸翼，逆时针引爆纸海。',
    'Trace a circle on the canvas. Clockwise opens the wings. Counterclockwise ignites the paper sea.')
  const main = document.createElement('main')
  const stage = document.createElement('section')
  const buttons = document.createElement('nav')
  const canvas = document.createElement('canvas')
  const controls = document.createElement('footer')
  const replay = document.createElement('button')
  replay.textContent = text('重播', 'Replay')
  const play = document.createElement('button')
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.min = '0'
  slider.max = '1000'
  slider.setAttribute('aria-label', text('播放进度', 'Playback position'))
  controls.append(play, slider, replay)
  stage.append(canvas, controls)
  main.append(stage, buttons)
  dialog.append(head, hint, main)
  dialog.setAttribute('aria-label', text('小南 · 纸术回放', 'Konan · Paper arts'))
  const rose = api.media['assets/themes/konan/rose.svg']
  if (rose) dialog.style.setProperty('--paper-rose', 'url("' + rose + '")')
  document.body.append(dialog)
  dialog.showModal()
  const pen = canvas.getContext('2d')
  if (!pen) return
  const c = pen
  const path: Sample[] = []
  let effect: Effect = api.slot && api.slot > 1 ? chapters[api.slot - 1] ?? 'circle' : 'circle'
  let frame = 0
  let elapsed = 0
  let start = 0
  const length = () => duration[effect] + (effect === 'charge' ? 560 : 0)

  function render() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const scale = Math.min(devicePixelRatio, 2)
    if (canvas.width !== Math.floor(w * scale) || canvas.height !== Math.floor(h * scale)) {
      canvas.width = w * scale
      canvas.height = h * scale
    }
    c.setTransform(scale, 0, 0, scale, 0, 0)
    c.clearRect(0, 0, w, h)
    const data: Cast = { x: w * 0.5, y: h * 0.53, radius: h * 0.21 }
    if (effect === 'selection') data.rows = [[w * 0.22, h * 0.41, w * 0.56, 24], [w * 0.22, h * 0.51, w * 0.35, 24]]
    if (effect === 'hover' || effect === 'stroke') {
      data.path = Array.from({ length: 27 }, (_, i) => ({ x: w * (0.21 + i * 0.022), y: h * (0.49 + Math.sin(i / 4) * 0.11) }))
    }
    paint(c, effect, data, elapsed, w, h, 1)
    slider.value = String(Math.round(elapsed / length() * 1000))
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    play.textContent = text('播放', 'Play')
  }

  function tick(time: number) {
    elapsed = length() * clamp((time - start) / length())
    if (elapsed === length()) {
      start = time
      elapsed = 0
    }
    render()
    frame = requestAnimationFrame(tick)
  }

  function resume() {
    cancelAnimationFrame(frame)
    play.textContent = text('暂停', 'Pause')
    if (elapsed >= length()) elapsed = 0
    start = performance.now() - elapsed
    frame = requestAnimationFrame(tick)
  }

  function select(key: Effect) {
    effect = key
    title.textContent = text(...choices[key])
    for (const b of buttons.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.effect === key))
    buttons.querySelector('button[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' })
    elapsed = 0
    resume()
  }

  for (const key of Object.keys(choices) as Effect[]) {
    const button = document.createElement('button')
    button.textContent = text(...choices[key])
    button.dataset.effect = key
    button.onclick = () => select(key)
    buttons.append(button)
  }
  replay.onclick = () => select(effect)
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
