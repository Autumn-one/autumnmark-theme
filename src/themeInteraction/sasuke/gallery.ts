import type { Plugin } from './api'
import { responseCanvas } from '../canvas'
import { draw, durations, type Effect } from './techniques'
import { tau } from './ink'

const entries: [Effect, string, string, string, string, number?][] = [
  ['circle', '顺时针画圈', '因陀罗之矢', 'Clockwise circle', 'Indra’s Arrow', 1],
  ['circle', '逆时针画圈', '炎遁 · 加具土命', 'Counterclockwise', 'Kagutsuchi', -1],
  ['release', '长按约 1.5 秒后松开', '雷遁 · 麒麟', 'Release after 1.5 s', 'Kirin'],
  ['middle', '中键', '天手力', 'Middle-click', 'Amenotejikara'],
  ['context', '右键', '天照', 'Right-click', 'Amaterasu'],
  ['click', '单击', '千鸟', 'Click', 'Chidori'],
  ['charge', '按住左键', '聚雷', 'Hold', 'Gather lightning'],
  ['spear', '蓄力未满松开', '千鸟锐枪', 'Release early', 'Chidori Sharp Spear'],
  ['double', '双击', '草薙双斩', 'Double-click', 'Crossing blades'],
  ['combo', '连击三次或五次', '手里剑阵', 'Triple or five clicks', 'Shuriken volley'],
  ['hover', '移动鼠标', '流电', 'Move', 'Current'],
  ['flick', '快速划过', '草薙一闪', 'Flick', 'Kusanagi'],
  ['stroke', '按住拖动', '千鸟流', 'Drag', 'Chidori Stream'],
  ['wheel', '滚动滚轮', '千鸟千本', 'Scroll', 'Chidori Senbon'],
  ['dwell', '悬停', '三勾玉', 'Dwell', 'Sharingan'],
  ['arrival', '进入编辑区', '团扇 · 迎雷', 'Enter pane', 'Crest of lightning'],
  ['departure', '离开编辑区', '团扇 · 余烬', 'Leave pane', 'Last embers'],
  ['open', '进入文档', '双瞳开眼', 'Open document', 'Twin eyes'],
  ['leave', '切离文档', '轮回收束', 'Leave document', 'Rinnegan'],
  ['selection', '选择文字', '紫电封线', 'Select text', 'Violet thread'],
  ['type', '输入文字', '雷花', 'Type', 'Sparks'],
  ['save', '保存或完成任务', '一族之印', 'Save or finish task', 'Uchiha crest'],
  ['scene', '点击一级标题', '封面招式', 'Click a title', 'Chapter technique']
]

const css = `
  * { box-sizing:border-box }
  dialog { color:#e8efff; background:#0b1020; width:min(1060px,98vw); height:min(700px,96vh);
    max-width:none; max-height:none; padding:0; border:1px solid #405180; border-radius:12px;
    font:14px/1.45 'Microsoft YaHei',system-ui,sans-serif }
  dialog[open] { display:grid; grid-template:60px 1fr / minmax(200px,28%) 1fr; overflow:hidden }
  dialog::backdrop { background:#020416a6 }
  header { grid-column:1/-1; border-bottom:1px solid #273254; display:flex; align-items:center; padding:0 20px;
    gap:12px; color:#aabdea; font-weight:600; letter-spacing:.08em }
  header span { flex:auto }
  button { font:inherit; cursor:pointer; color:inherit; border:0; padding:7px 13px; background:none; border-radius:5px }
  button:focus-visible { outline:2px solid #96d7ff; outline-offset:-2px }
  button:hover { background:#1b2748 }
  header button { background:#202c4c }
  nav { border-right:1px solid #273254; overflow:auto; padding:10px; scrollbar-width:thin; scrollbar-color:#3c4a6f transparent }
  nav button { display:block; width:100%; text-align:left; font-weight:600; margin:2px 0 }
  nav button[aria-pressed=true] { background:linear-gradient(110deg,#29274f,#122445); box-shadow:inset 3px 0 #a3d7ff }
  small { display:block; color:#a7b6d7; font-size:12px; font-weight:400; margin-top:4px }
  main { position:relative; overflow:hidden; background:radial-gradient(ellipse at 50% 45%,#24213f,#10152e 48%,#080d1b) }
  h1 { position:absolute; bottom:7%; width:100%; text-align:center; font:500 clamp(18px,3.3vw,36px)/1.35 Georgia,SimSun,serif;
    margin:0; letter-spacing:.07em; text-shadow:0 1px 6px #080a18; z-index:110; pointer-events:none }
  h1 small { margin-top:12px; font-family:system-ui,sans-serif }
  @media (max-width:620px) {
    dialog[open] { grid-template:50px minmax(140px,1fr) 29% / 1fr }
    main { grid-row:2 }
    nav { grid-row:3; border-top:1px solid #273254; display:grid; grid-template-columns:repeat(2,1fr) }
    header { padding:0 10px; font-size:12px; gap:4px }
    button { padding:6px 8px }
  }
`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const sheet = document.createElement('style')
  sheet.textContent = css
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  const header = document.createElement('header')
  const title = document.createElement('span')
  title.textContent = zh ? '宇智波佐助 · 雷与焰' : 'Sasuke Uchiha'
  const play = document.createElement('button')
  const close = document.createElement('button')
  close.textContent = zh ? '关闭' : 'Close'
  close.onclick = () => dialog.close()
  header.append(title, play, close)
  const list = document.createElement('nav')
  const screen = document.createElement('main')
  const name = document.createElement('h1')
  screen.append(name)
  dialog.append(header, list, screen)
  document.body.append(dialog)
  let frame = 0
  let index = 0
  let playing = false
  const buttons = entries.map(([, gesture, move, trigger, label], i) => {
    const button = document.createElement('button')
    button.textContent = zh ? move : label
    const hint = document.createElement('small')
    hint.textContent = zh ? gesture : trigger
    button.append(hint)
    button.onclick = () => select(i, false)
    list.append(button)
    return button
  })

  function select(i: number, all: boolean) {
    cancelAnimationFrame(frame)
    index = i
    playing = all
    play.textContent = all ? (zh ? '停止连播' : 'Stop') : (zh ? '全部播放' : 'Play all')
    for (const [n, button] of buttons.entries()) button.setAttribute('aria-pressed', String(n === i))
    buttons[i].scrollIntoView({ block: 'nearest' })
    const [kind, , , , , spin = 1] = entries[i]
    name.replaceChildren(...Array.from(buttons[i].childNodes, n => n.cloneNode(true)))
    screen.querySelector('canvas')?.remove()
    const w = screen.clientWidth
    const h = screen.clientHeight
    if (!w || !h) return
    const pen = responseCanvas(w, h, kind, 1440000, screen)
    if (!pen) return
    pen.canvas.style.position = 'absolute'
    const x = w / 2
    const y = h * 0.41
    const radius = Math.min(w, h) * 0.19
    const scale = kind === 'circle' && spin < 0 ? Math.min(1, h / 880, w / 710) : 1
    const duration = durations[kind]
    const start = performance.now()
    const points = Array.from({ length: 40 }, (_, j) => {
      const a = spin * tau * j / 40
      if (kind === 'circle') return { x: x + radius * Math.cos(a), y: y + radius * Math.sin(a) }
      return { x: x + (j - 20) * radius / 11, y: y + (kind === 'selection' ? 0 : Math.sin(a) * radius * 0.33) }
    })
    function paint(now: number) {
      if (!pen) return
      const length = Math.max(1100, duration) + 440
      const elapsed = now - start
      if (elapsed >= length && playing) {
        select((index + 1) % entries.length, true)
        return
      }
      const t = (Math.max(0, elapsed) % length) / length
      const time = Math.min(1, t * 1.18) * duration
      pen.clearRect(0, 0, w, h)
      const trail = kind === 'hover' || kind === 'stroke'
      pen.save()
      pen.translate(x * (1 - scale), y * (1 - scale))
      pen.scale(scale, scale)
      draw(pen, { kind, x, y, spin, radius, slot: api.slot, points: trail ? points.slice(0, Math.ceil(t * 58)) : points }, time, w, h, true)
      pen.restore()
      frame = requestAnimationFrame(paint)
    }
    frame = requestAnimationFrame(paint)
  }

  play.onclick = () => select(index, !playing)
  dialog.onclose = () => {
    cancelAnimationFrame(frame)
    api.send('close')
  }
  dialog.showModal()
  const size = new ResizeObserver(() => select(index, playing))
  size.observe(screen)
}
