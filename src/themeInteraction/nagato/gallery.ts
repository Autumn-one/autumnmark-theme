import type { Sample } from '../pointerPath'
import type { Plugin } from './main'
import { chapters, duration, paint, type Cast, type Effect } from './effects'
import { trace } from './input'
import { clamp } from './ink'

const choices: Record<Effect, [string, string]> = {
  circle: ['顺时针 · 地爆天星', 'Clockwise · Planetary Devastation'],
  reverseCircle: ['逆时针 · 轮回天生', 'Counterclockwise · Rinne Rebirth'],
  click: ['左键 · 神罗天征', 'Click · Almighty Push'],
  context: ['右键 · 万象天引', 'Right-click · Universal Pull'],
  charge: ['长按 · 聚集查克拉', 'Hold · Gather chakra'],
  release: ['松手 · 超神罗天征', 'Release · Massive Push'],
  middle: ['中键 · 六道黑棒', 'Middle · Six receivers'],
  double: ['双击 · 轮回眼', 'Double-click · Rinnegan'],
  combo: ['三连击 · 六道共视', 'Triple click · Shared sight'],
  hover: ['移动 · 雨虎自在', 'Move · Rain Tiger'],
  wheel: ['滚轮 · 雨幕', 'Scroll · Curtain of rain'],
  flick: ['快划 · 黑棒突刺', 'Flick · Black rod'],
  stroke: ['拖动 · 黑棒刻痕', 'Drag · Receiver trail'],
  dwell: ['停留 · 感知', 'Dwell · Sense chakra'],
  arrival: ['进入 · 雨隐降临', 'Enter · Hidden Rain'],
  departure: ['离开 · 纸片归去', 'Leave · Scattered paper'],
  selection: ['选区 · 查克拉连结', 'Select · Chakra link'],
  type: ['输入 · 涟漪', 'Type · Water ripple'],
  save: ['保存 · 纸花', 'Save · Paper flower'],
  reward: ['完成 · 雨后初晴', 'Complete · Daybreak']
}

const css = `
  * { box-sizing:border-box }
  dialog { width:min(96vw,1080px); max-width:96vw; max-height:95vh; overflow:auto; color:#e2e2f6;
    border:1px solid #534969; background:#10131d; padding:clamp(10px,2vw,26px);
    font:14px/1.5 system-ui,sans-serif; border-radius:9px }
  dialog::backdrop { background:#050712ae }
  h2 { font-size:20px; font-weight:550; margin:0; color:#ffefde }
  p { margin:8px 0 18px; color:#c0b6d7 }
  header, footer { display:flex; align-items:center; gap:12px; justify-content:space-between }
  main { display:grid; grid-template-columns:minmax(0,1fr) minmax(198px,25%); gap:16px }
  section { display:flex; flex-direction:column; min-width:0; gap:14px }
  canvas { width:100%; height:clamp(230px,55vh,520px); background:radial-gradient(ellipse at 51% 62%,#222544,#090b16 71%);
    border:1px solid #36394d; border-radius:5px; cursor:crosshair; touch-action:none }
  nav { display:flex; flex-direction:column; gap:4px; max-height:calc(clamp(230px,55vh,520px) + 50px); overflow:auto }
  button { font:inherit; cursor:pointer; border:1px solid #393955; border-radius:4px; padding:6px 13px;
    background:#1e2134; color:#d3d5eb; text-align:start }
  nav button { background:transparent; border-color:transparent }
  button:is(:hover,:focus-visible) { color:#fff5e6; background:#292c46 }
  button[aria-pressed=true] { color:#fff0e7; background:#392537; box-shadow:inset 3px 0 #ff7c7e }
  input { accent-color:#ccbaff; flex:1; min-width:40px }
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
  hint.textContent = text('无需按键，在画面上顺时针画圈发动地爆天星，逆时针施展轮回天生。',
    'Trace a circle here without pressing a button. Clockwise draws in stone. Counterclockwise releases souls.')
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
  dialog.setAttribute('aria-label', text('长门 · 忍术回放', 'Nagato · Techniques'))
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
    slider.value = String(Math.round(elapsed / duration[effect] * 1000))
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    play.textContent = text('播放', 'Play')
  }

  function tick(time: number) {
    elapsed = duration[effect] * clamp((time - start) / duration[effect])
    if (elapsed === duration[effect]) {
      start = time
      elapsed = 0
    }
    render()
    frame = requestAnimationFrame(tick)
  }

  function resume() {
    cancelAnimationFrame(frame)
    play.textContent = text('暂停', 'Pause')
    if (elapsed >= duration[effect]) elapsed = 0
    start = performance.now() - elapsed
    frame = requestAnimationFrame(tick)
  }

  function select(key: Effect) {
    effect = key
    title.textContent = text(...choices[key])
    for (const b of buttons.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.effect === key))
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
    elapsed = duration[effect] * Number(slider.value) / 1000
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
