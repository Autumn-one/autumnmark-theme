import { sizeCanvas, type Plugin } from './api'
import { duration, paint, type Cast, type Effect } from './effects'
import { polar, turn } from './art'

const moves: [Effect, string, string, string, string][] = [
  ['clockwise', '万雷破阵', '顺时针空画圈', 'Thunder formation', 'Circle clockwise'],
  [
    'counterclockwise',
    '四魂归棺',
    '逆时针空画圈',
    'Seal the four souls',
    'Circle counterclockwise'
  ],
  ['click', '指尖惊雷', '单击', 'First spark', 'Click'],
  ['context', '元神锁链', '右键', 'Bind the soul', 'Right-click'],
  ['charge', '聚雷入掌', '按住左键再松开', 'Gather and strike', 'Hold and release'],
  ['middle', '尸阴开棺', '中键', 'Unseal the coffin', 'Middle-click'],
  ['arrival', '长老临阵', '进入文档', 'The elder arrives', 'Enter document'],
  ['departure', '落月千灯', '离开文档', 'Moonfall lanterns', 'Leave document'],
  ['hover', '青珠引魂', '移动鼠标', 'Jade thread', 'Move pointer'],
  ['double', '魂血破印', '双击', 'Break the pact', 'Double-click'],
  ['combo', '四魂并起', '连击三次', 'Four flames', 'Triple-click'],
  ['flick', '雷鞭横空', '快速甩动', 'Lightning lash', 'Flick'],
  ['wheel', '雷云过境', '上下滚动', 'Rolling storm', 'Scroll'],
  ['stroke', '走笔成符', '按住拖动', 'Trace a sigil', 'Drag'],
  ['dwell', '镇魂珠', '悬停', 'Still the soul', 'Dwell'],
  ['selection', '锁魂金线', '选中文字', 'Gilded binding', 'Select text'],
  ['writing', '笔下魂火', '输入文字', 'Spirit ink', 'Type'],
  ['task', '封禁', '勾选任务', 'Seal', 'Check a task'],
  ['save', '长老落印', '保存文档', 'Elder’s stamp', 'Save']
]

const css = `
  * {box-sizing:border-box}
  dialog {padding:0;border:1px solid #7d6648;border-radius:12px;width:min(1110px,98vw);height:min(720px,96vh);
    max-width:none;max-height:none;overflow:hidden;background:#101722;color:#e8e5db;font:14px system-ui,'Microsoft YaHei',sans-serif}
  dialog[open] {display:grid;grid-template-columns:clamp(185px,26%,272px) 1fr}
  dialog::backdrop {background:#060911ab}
  aside {display:flex;flex-direction:column;min-height:0;border-right:1px solid #c9a97640}
  h1,h2 {font-family:KaiTi,Georgia,serif;font-weight:normal;margin:0}
  h1 {color:#f5d399;font-size:clamp(20px,2.3vw,28px);padding:22px 16px 14px}
  nav {display:grid;gap:3px;overflow:auto;padding:4px 10px 16px;scrollbar-width:thin;scrollbar-color:#806d57 transparent}
  button {cursor:pointer;color:inherit;border:1px solid transparent;background:none;border-radius:5px;padding:10px 12px;font:inherit}
  button:hover {background:#abe7e011}
  button:focus-visible {outline:2px solid #94e3d0}
  button[aria-pressed=true] {background:#1943448c;color:#8bf4da;border-color:#54af9a80}
  nav button {text-align:left;display:flex;flex-wrap:wrap;gap:6px;justify-content:space-between;align-items:baseline}
  small {font-size:12px;color:#adbacb}
  main {position:relative;min-width:0;min-height:0;background:radial-gradient(ellipse at 50% 42%,#243347 0%,#131c2b 44%,#080f18)}
  canvas {display:block;position:absolute;inset:0}
  footer {position:absolute;inset:auto 0 0;text-align:center;display:flex;align-items:center;justify-content:center;
    padding:13px;gap:9px;flex-wrap:wrap;background:#0a101dbf;border-top:1px solid #e7bc7638}
  footer button {border-color:#b7996080;color:#ffda93;padding:7px 13px}
  h2 {font-size:clamp(17px,2.3vw,26px);margin-right:12px}
  @media(max-width:580px){
    dialog[open] {grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) 29%}
    main {grid-row:1}
    h1 {display:none}
    nav {grid-template-columns:repeat(2,minmax(0,1fr))}
    footer {padding:6px}
  }`

function demonstration(name: Effect, ms: number, w: number, h: number): Cast {
  const x = w / 2
  const y = h * 0.43
  const base = { x, y, name, start: 0 }
  if (name === 'clockwise' || name === 'counterclockwise') {
    const sign = name === 'clockwise' ? 1 : -1
    const path = Array.from({ length: 81 }, (_, i) => {
      const pt = polar((sign * i * turn) / 80, Math.min(w, h) * 0.19)
      return { x: x + pt.x, y: y + pt.y }
    })
    return { ...base, path, radius: Math.min(w, h) * 0.21 }
  }
  if (name === 'selection')
    return {
      ...base,
      rows: [
        [x - w / 4, y, w / 2, 12],
        [x - w / 4, y + 27, w / 3, 12]
      ]
    }
  if (name === 'hover' || name === 'stroke') {
    const count = Math.min(45, 2 + Math.floor(ms / 8))
    const path = Array.from({ length: count }, (_, i) => ({
      x: x + (i / 45 - 0.5) * w * 0.64,
      y: y + Math.sin(i / 7) * h * 0.1
    }))
    return { ...base, path }
  }
  if (name === 'flick') return { ...base, x: w * 0.72, angle: -0.23 }
  if (name === 'charge' && ms > duration.charge)
    return { ...base, name: 'release', start: duration.charge }
  return base
}

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const dialog = document.createElement('dialog')
  const aside = document.createElement('aside')
  const head = document.createElement('h1')
  head.textContent = zh ? '孙泰 · 雷锁四魂' : 'Sun Tai · Four Souls'
  const nav = document.createElement('nav')
  aside.append(head, nav)
  const stage = document.createElement('main')
  const canvas = document.createElement('canvas')
  const footer = document.createElement('footer')
  const title = document.createElement('h2')
  const replay = document.createElement('button')
  replay.textContent = zh ? '重放' : 'Replay'
  const all = document.createElement('button')
  footer.append(title, replay, all)
  stage.append(canvas, footer)
  dialog.append(aside, stage)
  document.body.append(dialog)
  dialog.addEventListener('close', () => api.send('close'))
  dialog.showModal()
  let w = stage.clientWidth
  let h = stage.clientHeight
  let p = sizeCanvas(canvas, w, h)
  let index = 0
  let tour = false
  let frame = 0
  let timer = 0

  function play(next: number, continuous = false) {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    tour = continuous
    index = next
    const [name, cn, , en] = moves[next]
    title.textContent = zh ? cn : en
    all.textContent = tour ? (zh ? '停止' : 'Stop') : zh ? '依次演示' : 'Play all'
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    buttons[index].scrollIntoView({ block: 'nearest' })
    const total = duration[name] + (name === 'charge' ? duration.release : 0)
    let start: number | undefined
    function draw(now: number) {
      start ??= now
      const elapsed = Math.min(total, (now - start) * (duration[name] < 1000 ? 0.58 : 0.83))
      if (elapsed === total && !tour) {
        const still = name === 'charge' ? 1050 : total * 0.43
        const pose = demonstration(name, still, w, h)
        p.clearRect(0, 0, w, h)
        paint(p, pose, still - pose.start, w, h, true)
        return
      }
      const cast = demonstration(name, elapsed, w, h)
      p.clearRect(0, 0, w, h)
      paint(p, cast, elapsed - cast.start, w, h, true)
      if (elapsed < total) frame = requestAnimationFrame(draw)
      else if (tour && index + 1 < moves.length)
        timer = window.setTimeout(() => play(index + 1, true), 290)
      else {
        tour = false
        all.textContent = zh ? '依次演示' : 'Play all'
      }
    }
    frame = requestAnimationFrame(draw)
  }

  const buttons = moves.map(([name, cn, gesture, en, instruction], i) => {
    const button = document.createElement('button')
    button.dataset.effect = name
    button.textContent = zh ? cn : en
    const note = document.createElement('small')
    note.textContent = zh ? gesture : instruction
    button.append(note)
    button.onclick = () => play(i)
    nav.append(button)
    return button
  })
  replay.onclick = () => play(index)
  all.onclick = () => {
    if (tour) {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      tour = false
      all.textContent = zh ? '依次演示' : 'Play all'
    } else play(0, true)
  }
  new ResizeObserver(() => {
    w = stage.clientWidth
    h = stage.clientHeight
    p = sizeCanvas(canvas, w, h)
    play(index, tour)
  }).observe(stage)
}
