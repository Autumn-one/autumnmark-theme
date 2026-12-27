import type { Plugin } from './api'
import { gold, lilac, seed, star } from './brush'
import { effects, paint, type Effect } from './effects'

const style = `
  :root { color-scheme:dark; font:14px "Microsoft YaHei",system-ui,sans-serif }
  dialog { box-sizing:border-box; width:100vw; height:100vh; max-width:none; max-height:none; margin:0;
    padding:clamp(14px,3vw,42px); color:#efeaff; background:#131022; border:1px solid #6b527e; border-radius:12px }
  dialog[open] { display:grid; grid-template: auto 1fr / minmax(222px,25%) 1fr; gap:18px }
  header { grid-column:1 / -1; display:flex; align-items:center; justify-content:space-between; padding-right:22px }
  h1 { font:500 23px Georgia,SimSun,serif; letter-spacing:.14em; margin:0; color:#ffdeb5 }
  nav { overflow:auto; padding-right:7px; scrollbar-width:thin; scrollbar-color:#615076 transparent }
  button { border:1px solid #65527a; border-radius:6px; color:#e8dffe; background:#251c37; padding:9px 14px;
    cursor:pointer; font:inherit; transition:background .15s }
  button:hover { background:#3a2c51 }
  button:focus-visible { outline:2px solid #f8ce97; outline-offset:-2px }
  nav button { display:block; width:100%; text-align:left; padding:12px 10px; background:none; border-color:transparent }
  nav button[aria-pressed=true] { color:#ffdeb5; background:linear-gradient(100deg,#473254,#261d3c); border-color:#836492 }
  main { position:relative; display:grid; grid-template-rows:1fr auto; min-height:0; overflow:hidden; border-radius:10px;
    background:radial-gradient(ellipse at 50% 43%,#312650,#171328 65%,#1c152f); border:1px solid #564169 }
  section { min-height:0; position:relative }
  canvas { width:100%; height:100%; position:absolute; inset:0 }
  footer { display:flex; gap:12px; justify-content:center; align-items:center; flex-wrap:wrap; padding:12px 14px 18px }
  strong { flex-basis:100%; text-align:center; color:#fae2c4; font-size:17px; font-weight:500; letter-spacing:.07em }
  @media(max-width:670px) {
    dialog[open] { grid-template: auto 1fr auto / 1fr; gap:10px }
    nav { grid-row:3; display:flex; min-width:0; padding-bottom:5px }
    nav button { width:max-content; flex-shrink:0; padding:7px }
    main { min-width:0 }
    h1 { font-size:17px }
    footer { padding:6px; gap:6px }
  }
`

export function gallery(api: Plugin) {
  const zh = api.locale.startsWith('zh')
  const sheet = document.createElement('style')
  sheet.textContent = style
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  const heading = document.createElement('h1')
  heading.textContent = zh ? '云曦 · 特效图鉴' : 'Yun Xi · Effects'
  const header = document.createElement('header')
  const nav = document.createElement('nav')
  const main = document.createElement('main')
  const stage = document.createElement('section')
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return
  const pen = context
  const footer = document.createElement('footer')
  const title = document.createElement('strong')
  title.setAttribute('aria-live', 'polite')
  const button = (label: string, click: () => void) => {
    const control = document.createElement('button')
    control.textContent = label
    control.onclick = click
    return control
  }
  header.append(heading, button(zh ? '关闭' : 'Close', () => dialog.close()))
  stage.append(canvas)
  main.append(stage, footer)
  dialog.append(header, nav, main)
  document.body.append(dialog)
  const list = Object.keys(effects) as Effect[]
  let current = 0
  let task = 0
  let playing = false
  const buttons = list.map((kind, i) => {
    const control = button(effects[kind][zh ? 2 : 3], () => select(i))
    control.dataset.effect = kind
    nav.append(control)
    return control
  })
  const all = button('', () => {
    playing = !playing
    label()
    if (playing) select(0)
  })
  function label() {
    all.textContent = playing ? (zh ? '停止演示' : 'Stop') : (zh ? '全部演示' : 'Play all')
  }
  footer.append(title, button(zh ? '回放' : 'Replay', () => select(current)), all)
  function select(i: number) {
    cancelAnimationFrame(task)
    current = i
    const kind = list[i]
    const start = performance.now()
    const [duration] = effects[kind]
    for (const [n, control] of buttons.entries()) control.setAttribute('aria-pressed', String(n === i))
    title.textContent = buttons[i].textContent
    buttons[i].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    canvas.dataset.effect = kind
    const draw = (now: number) => {
      const w = canvas.width
      const h = canvas.height
      const t = Math.max(0, (now - start) / duration)
      if (t >= 1.12 && playing && current + 1 < list.length) {
        select(current + 1)
        return
      }
      const done = t >= 1 && (!playing || current + 1 === list.length)
      pen.clearRect(0, 0, w, h)
      pen.save()
      for (let n = 0; n < 94; n++) {
        pen.globalAlpha = seed(n + 7) * 0.62
        star(pen, seed(n) * w, seed(n + 42) * h, 2 + seed(n + 3) * 4, n % 2 ? lilac : gold, n)
      }
      pen.globalAlpha = 1
      pen.translate(w / 2, h / 2)
      const scale = Math.min(w, h) / 460
      pen.scale(scale, scale)
      paint(pen, { kind, slot: api.slot }, done ? 0.49 : Math.min(1, t), true)
      pen.restore()
      if (done) {
        playing = false
        label()
      } else task = requestAnimationFrame(draw)
    }
    task = requestAnimationFrame(draw)
  }
  const observer = new ResizeObserver(() => {
    canvas.width = stage.clientWidth * Math.min(2, devicePixelRatio)
    canvas.height = stage.clientHeight * Math.min(2, devicePixelRatio)
    select(current)
  })
  dialog.onclose = () => {
    observer.disconnect()
    cancelAnimationFrame(task)
    api.send('close')
  }
  label()
  dialog.showModal()
  observer.observe(stage)
}
