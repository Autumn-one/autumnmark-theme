import { circleIn, type Sample } from '../pointerPath'
import { createPainter } from './effects'
import { chapters, duration, type Cast, type Effect, type Plugin } from './host'
import { record } from './input'

const names: Record<Effect, [string, string]> = {
  circle: ['顺时针 · 一念花开', 'Clockwise · A Thought in Bloom'],
  reverseCircle: ['逆时针 · 吞天魔罐', 'Counterclockwise · Devouring Heaven'],
  click: ['左击 · 仙葩初绽', 'Click · First Blossom'],
  context: ['右击 · 万化圣诀', 'Right-click · Dissolving Seals'],
  middle: ['中键 · 大道宝瓶印', 'Middle-click · Great Dao Vessel'],
  charge: ['长按 · 仙刃归阵', 'Hold · Gathering Blades'],
  release: ['松手 · 飞仙诀', 'Release · Flying Immortal'],
  double: ['双击 · 斩天道', 'Double-click · Sever the Heavens'],
  combo: ['三连击 · 仙刃交锋', 'Triple-click · Crossing Blades'],
  arrival: ['进入 · 白衣临世', 'Enter · Imperial Halo'],
  departure: ['离开 · 红尘等归', 'Leave · Homecoming'],
  hover: ['移动 · 飞花流光', 'Move · Petal Trail'],
  stroke: ['拖动 · 白绫引星', 'Drag · Silk and Starlight'],
  wheel: ['滚轮 · 万花随风', 'Scroll · Petal Storm'],
  dwell: ['停留 · 青铜指环', 'Dwell · The Bronze Ring'],
  flick: ['快划 · 一剑破空', 'Flick · Falling Blade'],
  selection: ['选区 · 金线描边', 'Select · Golden Thread'],
  type: ['输入 · 落英', 'Type · A Falling Petal'],
  save: ['保存 · 指环留光', 'Save · Keepsake'],
  reward: ['完成 · 仙葩结露', 'Complete · Dew on Petals']
}

const style = `
  * {box-sizing:border-box}
  dialog {width:min(96vw,1110px);max-width:96vw;max-height:94vh;padding:clamp(14px,2.4vw,32px);
    border:1px solid #95765095;border-radius:9px;background:linear-gradient(122deg,#14272c,#0a1419 70%);color:#f9edda;
    font:14px/1.5 system-ui,sans-serif;scrollbar-width:thin}
  dialog::backdrop {background:#03090dce}
  header,footer {display:flex;align-items:center;gap:14px;justify-content:space-between}
  h2 {margin:3px 0 0;font:600 23px/1.45 Georgia,'Songti SC',SimSun,serif;letter-spacing:.06em}
  small {color:#e8c08b;letter-spacing:.24em}
  p {margin:10px 0 16px;color:#b1c8c5}
  main {display:grid;grid-template-columns:minmax(0,1fr) minmax(218px,27%);gap:18px}
  canvas {display:block;width:100%;height:clamp(220px,53vh,540px);cursor:crosshair;touch-action:none;border-radius:4px;
    border:1px solid #ab8f5e55;background:radial-gradient(ellipse at 50% 50%,#192e38,#060e14 74%)}
  footer {margin-top:14px}
  button {background:#16262b;color:#d9e5e2;font:inherit;border:1px solid #a091734d;border-radius:4px;cursor:pointer;
    padding:6px 16px;letter-spacing:.025em}
  input {flex:1;min-width:36px;accent-color:#efc688}
  nav {display:flex;flex-direction:column;gap:3px;max-height:calc(clamp(220px,53vh,540px) + 51px);
    overflow-y:auto;scrollbar-width:thin;scrollbar-color:#516469 transparent}
  nav button {text-align:start;background:transparent;color:#b6c5c3;border-color:transparent;padding:9px 10px}
  nav button::before {content:attr(data-index);font:italic 13px Georgia,serif;margin-right:12px;color:#ba9c71}
  button:hover,button:focus-visible {background:#22383c;color:#ffeed3}
  button[aria-pressed=true] {background:linear-gradient(90deg,#483423,#2c2b22);color:#ffdaa4;box-shadow:inset 2px 0 #edc68f}
  @media(max-width:660px) { main {grid-template-columns:100%} nav {max-height:28vh} h2 {font-size:17px}
    header,footer {gap:6px} button {padding:6px 9px} }
`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const label = (cn: string, en: string) => zh ? cn : en
  const sheet = document.createElement('style')
  sheet.textContent = style
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  dialog.setAttribute('aria-label', label('狠人大帝 · 秘术回放', 'Ruthless Empress · Techniques'))
  const head = document.createElement('header')
  const identity = document.createElement('div')
  const title = document.createElement('h2')
  const mark = document.createElement('small')
  mark.textContent = label('遮天　/　狠人大帝', 'RUTHLESS EMPRESS')
  identity.append(mark, title)
  const close = document.createElement('button')
  close.textContent = label('关闭', 'Close')
  head.append(identity, close)
  const hint = document.createElement('p')
  hint.textContent = label('不用按键，移动鼠标画圈。顺时针绽开仙葩，逆时针吞纳星河。',
    'Trace a circle on the canvas. Go clockwise for blossoms or counterclockwise to draw in the stars.')
  const main = document.createElement('main')
  const stage = document.createElement('section')
  const buttons = document.createElement('nav')
  const canvas = document.createElement('canvas')
  const controls = document.createElement('footer')
  const replay = document.createElement('button')
  replay.textContent = label('重播', 'Replay')
  const play = document.createElement('button')
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.max = '1000'
  slider.setAttribute('aria-label', label('播放进度', 'Playback position'))
  controls.append(play, slider, replay)
  stage.append(canvas, controls)
  main.append(stage, buttons)
  dialog.append(head, hint, main)
  document.body.append(dialog)
  dialog.showModal()
  const pen = canvas.getContext('2d')
  if (!pen) return
  const c = pen
  const paint = createPainter(api)
  const path: Sample[] = []
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let effect: Effect = 'circle'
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
    const data: Cast = { x: w * 0.5, y: h * 0.51, radius: Math.min(w, h) * 0.174 }
    if (effect === 'selection') data.rows = [[w * 0.22, h * 0.41, w * 0.56, 24], [w * 0.22, h * 0.51, w * 0.35, 24]]
    if (effect === 'hover' || effect === 'stroke') {
      data.path = Array.from({ length: 32 }, (_, i) => ({ x: w * (0.14 + i * 0.023), y: h * (0.46 + Math.sin(i / 5) * 0.15) }))
    }
    paint(c, effect, data, elapsed, w, h, true)
    slider.value = String(Math.round(elapsed / duration[effect] * 1000))
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    play.textContent = label('播放', 'Play')
  }

  function tick(time: number) {
    elapsed = Math.max(0, time - start) % duration[effect]
    render()
    frame = requestAnimationFrame(tick)
  }

  function resume() {
    cancelAnimationFrame(frame)
    play.textContent = label('暂停', 'Pause')
    start = performance.now() - elapsed
    frame = requestAnimationFrame(tick)
  }

  function select(key: Effect) {
    effect = key
    title.textContent = label(...names[key])
    canvas.setAttribute('aria-label', title.textContent)
    for (const b of buttons.querySelectorAll('button')) {
      const selected = b.dataset.effect === key
      b.setAttribute('aria-pressed', String(selected))
      if (selected) b.scrollIntoView({ block: 'nearest' })
    }
    if (reduced.matches) {
      pause()
      elapsed = duration[effect] * 0.44
      render()
    } else {
      elapsed = 0
      resume()
    }
  }

  for (const key of Object.keys(names) as Effect[]) {
    const button = document.createElement('button')
    button.textContent = label(...names[key])
    button.dataset.effect = key
    button.dataset.index = String(buttons.childElementCount + 1).padStart(2, '0')
    button.onclick = () => select(key)
    buttons.append(button)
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
    elapsed = duration[effect] * Number(slider.value) / 1000
    render()
  }
  canvas.onpointermove = event => {
    record(path, { x: event.offsetX, y: event.offsetY, time: performance.now() })
    const loop = circleIn(path, false, 3600)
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
  select(api.slot && api.slot > 1 ? chapters[api.slot - 1] ?? 'circle' : 'circle')
}
