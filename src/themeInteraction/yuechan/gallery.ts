import { circleIn, type Sample } from '../pointerPath'
import { circleWindow, sample, type Plugin } from './input'
import { clamp, silk, tau, teal } from './light'
import { duration, paint, type Cast, type Effect } from './techniques'

const labels: Record<Effect, [string, string]> = {
  circle: ['顺时针 · 真龙衔珠', 'Clockwise · Silver dragon'],
  reverseCircle: ['逆时针 · 碎月补天', 'Counterclockwise · Mend the sky'],
  middle: ['中键 · 神凰展翼', 'Middle · Phoenix wings'],
  charge: ['长按 · 月华加身', 'Hold · Gather moonlight'],
  release: ['松手 · 月光倾天', 'Release · Moonbeam'],
  click: ['左键 · 月落清波', 'Click · Moon ripple'],
  context: ['右键 · 主次双身', 'Right-click · Two selves'],
  combo: ['三连击 · 三月同辉', 'Triple click · Three moons'],
  hover: ['移动 · 轻纱流光', 'Move · Gossamer silk'],
  flick: ['快划 · 月刃', 'Flick · Moon blade'],
  stroke: ['拖动 · 描金', 'Drag · Gold thread'],
  wheel: ['滚轮 · 星潮', 'Scroll · Star tide'],
  dwell: ['悬停 · 凝珠', 'Hover · Pearl'],
  arrival: ['进入 · 云开见月', 'Enter · Parting clouds'],
  departure: ['离开 · 月归水', 'Leave · Moonset'],
  scene: ['封面 · 章节印记', 'Cover · Chapter seal'],
  selection: ['选区 · 银线', 'Select · Silver thread'],
  type: ['书写 · 星屑', 'Type · Stardust'],
  save: ['保存 · 归鞘', 'Save · Sheathe'],
  reward: ['完成 · 金印', 'Task · Gold seal']
}

const css = `
  :root { color-scheme:dark; font:14px/1.5 system-ui,sans-serif; color:#e6ecff }
  * { box-sizing:border-box }
  dialog { margin:auto; width:min(1120px,98vw); height:98vh; max-width:none; max-height:none; overflow:auto;
    padding:clamp(10px,2vw,24px); border:1px solid #3d486d; border-radius:14px;
    color:inherit; background:linear-gradient(154deg,#1a2340,#0a1023 58%,#141329) }
  dialog::backdrop { background:#060b1fb5 }
  h2 { font:600 clamp(18px,2vw,25px)/1.45 'Noto Serif SC',Georgia,serif; color:#ffe4b2; letter-spacing:.09em; margin:0 }
  p { color:#afbfdf; margin:6px 0 13px }
  canvas { display:block; width:100%; height:clamp(180px,49vh,550px); cursor:crosshair; touch-action:none;
    background:radial-gradient(ellipse at 50% 71%,#1a284c 0%,#0e1530 38%,#05091a 81%);
    box-shadow:inset 0 0 0 1px #ffffff15; border-radius:8px }
  .controls { display:flex; align-items:center; gap:8px; margin:12px 0; flex-wrap:wrap }
  input { flex:1; min-width:76px; accent-color:#e5c484 }
  .choices { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,174px),1fr)); gap:6px }
  button { color:#c4d2f2; background:#18223c; border:1px solid #354362; border-radius:6px; padding:7px 10px;
    font:inherit; cursor:pointer; overflow-wrap:anywhere; transition:background .15s }
  button:is(:hover,:focus-visible) { color:#ffedbf; background:#293458 }
  button[aria-pressed=true] { color:#ffdf9c; border-color:#c5a46d; background:#403445 }
  output { color:#dec999; padding:0 6px; font-variant-numeric:tabular-nums }
`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const text = (a: string, b: string) => zh ? a : b
  const sheet = document.createElement('style')
  sheet.textContent = css
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  const title = document.createElement('h2')
  const hint = document.createElement('p')
  hint.textContent = text('在下方画面顺时针画圈御龙，逆时针画圈补天，无需按键。也可以点击招式回放。',
    'Trace a circle below, clockwise for the dragon or counterclockwise to mend the sky. No button needed.')
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return
  const c = context
  const controls = document.createElement('div')
  controls.className = 'controls'
  const choices = document.createElement('div')
  choices.className = 'choices'
  dialog.append(title, hint, canvas, controls, choices)
  dialog.setAttribute('aria-label', text('月婵特效画廊', 'Yue Chan effects'))
  document.body.append(dialog)
  dialog.showModal()

  const keys = Object.keys(duration) as Effect[]
  const buttons = new Map<Effect, HTMLButtonElement>()
  const path: Sample[] = []
  let kind: Effect = 'circle'
  let loop: Cast['loop']
  let playAll = false
  let time = 0
  let start = 0
  let frame = 0
  const add = (parent: HTMLElement, label: string, run: () => void) => {
    const button = document.createElement('button')
    button.textContent = label
    button.onclick = run
    parent.append(button)
    return button
  }
  const toggle = add(controls, '', () => {
    if (frame) pause()
    else run(time === 1 ? 0 : time)
  })
  add(controls, text('重播', 'Replay'), () => choose(kind))
  const all = add(controls, text('依次播放', 'Play all'), () => choose(kind, !playAll))
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.min = '0'
  slider.max = '1000'
  slider.setAttribute('aria-label', text('播放进度', 'Playback position'))
  slider.oninput = () => {
    pause()
    render(slider.valueAsNumber / 1000)
  }
  const elapsed = document.createElement('output')
  controls.append(slider, elapsed)
  add(controls, text('关闭', 'Close'), () => dialog.close())
  for (const key of keys) {
    const button = add(choices, text(...labels[key]), () => choose(key))
    buttons.set(key, button)
  }
  function render(t: number) {
    time = t
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const x = w / 2
    const y = h / 2
    const data: Cast = { x, y, angle: kind === 'charge' ? t * 3.6 : -0.24, slot: api.slot }
    if (loop) Object.assign(data, { x: loop.x, y: loop.y, loop })
    if (kind === 'hover' || kind === 'stroke') {
      data.path = Array.from({ length: 36 }, (_, i) => {
        const p = i / 36 + t
        return { x: w * (0.13 + p * 0.41), y: y + h * 0.15 * Math.sin(p * tau) }
      })
    }
    if (kind === 'selection') data.rows = [[w * 0.25, y - 29, x, 23], [w * 0.25, y + 7, w * 0.33, 23]]
    c.clearRect(0, 0, w, h)
    c.save()
    paint(c, kind, data, w, h, t, 1)
    c.restore()
    slider.valueAsNumber = Math.round(t * 1000)
    elapsed.textContent = (t * duration[kind] / 1000).toFixed(2) + ' / ' + (duration[kind] / 1000).toFixed(2) + ' s'
  }
  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    toggle.textContent = text('播放', 'Play')
  }
  function tick(now: number) {
    const t = clamp((now - start) / duration[kind])
    render(t)
    if (t < 1) frame = requestAnimationFrame(tick)
    else if (playAll && kind !== keys.at(-1)) choose(keys[keys.indexOf(kind) + 1], true)
    else {
      playAll = false
      all.setAttribute('aria-pressed', 'false')
      pause()
    }
  }
  function run(from: number) {
    pause()
    start = performance.now() - duration[kind] * from
    toggle.textContent = text('暂停', 'Pause')
    frame = requestAnimationFrame(tick)
  }
  function choose(key: Effect, sequence = false, trace?: Cast['loop']) {
    loop = trace
    kind = key
    playAll = sequence
    title.textContent = text('月婵  /  ', 'Yue Chan  /  ') + text(...labels[key])
    for (const [name, button] of buttons) button.setAttribute('aria-pressed', String(name === key))
    all.setAttribute('aria-pressed', String(sequence))
    path.length = 0
    run(0)
  }
  canvas.onpointermove = e => {
    const point = { x: e.offsetX, y: e.offsetY, time: performance.now() }
    sample(path, point)
    const trace = circleIn(path, true, circleWindow)
    if (trace) {
      choose(trace.spin > 0 ? 'circle' : 'reverseCircle', false, trace)
      return
    }
    render(time)
    silk(c, path.slice(-54), 0, teal)
  }
  canvas.onpointerleave = () => {
    path.length = 0
    render(time)
  }
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = canvas.clientWidth * ratio
    canvas.height = canvas.clientHeight * ratio
    c.scale(ratio, ratio)
    render(time)
  })
  resize.observe(canvas)
  dialog.onclose = () => {
    pause()
    resize.disconnect()
    api.send('close')
  }
  choose(kind)
}
