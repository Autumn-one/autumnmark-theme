import { type Spell, type Cast, duration, render } from './effects'
import type { Plugin } from './api'
import { PI, tau, sin, cos, clamp } from './art'

const spells: [Spell, string, string, string, string][] = [
  ['clockwise', '千幻翎屏', '顺时针画圈', 'Thousand Eyes', 'Circle clockwise'],
  ['counterclockwise', '万幻天魔', '逆时针画圈', 'Demon Mirror', 'Circle counterclockwise'],
  ['middle', '孔雀真灵', '中键点击', 'Peacock Spirit', 'Middle-click'],
  ['charge', '聚幻破境', '左键蓄力后松开', 'Shatter the Veil', 'Hold and release'],
  ['context', '雀翎护身', '右键点击', 'Feather Guard', 'Right-click'],
  ['click', '一念生花', '单击正文', 'Lotus Ripple', 'Click'],
  ['double', '双镜分影', '双击', 'Twin Reflections', 'Double-click'],
  ['combo', '千幻分身', '连续三击', 'Many Lives', 'Triple-click'],
  ['hover', '情丝未断', '移动鼠标', 'Silken Thread', 'Move the pointer'],
  ['stroke', '碧翎流光', '左键拖动', 'Jade Thread', 'Drag'],
  ['flick', '断情一线', '快速划过', 'Severance', 'Flick'],
  ['dwell', '镜湖凝露', '悬停两秒', 'Mirror Lake', 'Pause for two seconds'],
  ['wheel', '翎羽逐风', '滚动滚轮', 'Feather Gale', 'Scroll'],
  ['arrival', '红绸引渡', '进入文档', 'Cross the Veil', 'Enter a document'],
  ['departure', '幻境归寂', '离开文档', 'Dissolution', 'Leave a document'],
  ['scene', '入画', '单击封面右侧', 'In the Painting', 'Click the cover art'],
  ['selection', '千丝成结', '选择文字', 'Silk Knot', 'Select text'],
  ['save', '封印', '保存文档', 'Seal', 'Save'],
  ['reward', '心莲', '勾选任务', 'Heart Lotus', 'Complete a task']
]

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const dialog = document.createElement('dialog')
  const style = document.createElement('style')
  style.textContent = `
    dialog { padding:0; width:min(1080px,94vw); height:min(760px,92vh); border:1px solid #486567;
      border-radius:14px; color:#f6dfb9; background:#0b1722; font:14px/1.45 system-ui,sans-serif;
      box-shadow:0 16px 50px #0009 }
    dialog::backdrop { background:#040a15b8 }
    header,footer { display:flex; align-items:center; gap:12px; padding:0 20px; height:62px }
    header { border-bottom:1px solid #243742; font:600 19px KaiTi,serif; letter-spacing:.13em }
    button { font:inherit; color:#e4edef; cursor:pointer; background:none; border:1px solid transparent;
      border-radius:6px; padding:7px 12px }
    button:hover,button:focus-visible { border-color:#458582; color:#99ffe8 }
    header button { margin-left:auto; font:23px/1 sans-serif }
    section { display:grid; grid-template-columns:minmax(166px,24%) 1fr; height:calc(100% - 126px) }
    nav { overflow:auto; padding:7px; scrollbar-color:#43646a transparent; scrollbar-width:thin }
    nav button { display:block; width:100%; text-align:left; margin:2px 0; letter-spacing:.05em }
    nav button[aria-pressed=true] { color:#93ffe8; background:#143a41; border-color:#346765 }
    small { display:block; color:#a2bcc7; font:12px/1.6 system-ui,sans-serif; letter-spacing:0 }
    main { position:relative; overflow:hidden; background:radial-gradient(ellipse,#173747,#050e1b 86%) }
    canvas { position:absolute; inset:0; width:100%; height:100% }
    footer { border-top:1px solid #243742; gap:5px; padding:0 12px }
    footer button { border-color:#37545c; font-size:13px }
    strong { flex:1; font-weight:500 }
    progress { position:absolute; bottom:0; width:100%; height:3px; border:0; accent-color:#69dcc2 }
    progress::-webkit-progress-bar { background:#25414a }
    progress::-webkit-progress-value { background:linear-gradient(90deg,#228b8c,#78ebc7,#ffdd99) }
    @media(max-width:520px){section{grid-template-columns:120px 1fr} nav button{padding:6px} header{font-size:15px}
      footer,footer button{font-size:12px;padding:3px} }
  `
  document.head.append(style)
  dialog.innerHTML = `<header>${zh ? '柳眉 · 千幻无情' : 'Liu Mei · Illusions'}<button aria-label="${zh ? '关闭' : 'Close'}">×</button></header>
    <section><nav></nav><main><canvas></canvas><progress max="1"></progress></main></section>
    <footer><strong aria-live="polite"></strong><button>${zh ? '重播' : 'Replay'}</button><button></button></footer>`
  document.body.append(dialog)
  const canvas = dialog.querySelector('canvas')
  const pen = canvas?.getContext('2d')
  const nav = dialog.querySelector('nav')
  const progress = dialog.querySelector('progress')
  const label = dialog.querySelector('strong')
  if (!canvas || !pen || !nav || !progress || !label) {
    api.send('close')
    return
  }
  const [close, replay, all] = dialog.querySelectorAll('button')
  let index = 0
  let start = 0
  let frame = 0
  let sequence = false
  const buttons = spells.map(([key, name, hint, en, action], i) => {
    const button = document.createElement('button')
    button.dataset.spell = key
    button.textContent = zh ? name : en
    const sub = document.createElement('small')
    sub.textContent = zh ? hint : action
    button.append(sub)
    button.onclick = () => play(i)
    nav.append(button)
    return button
  })

  const play = (i: number, auto = false) => {
    sequence = auto
    index = i
    const [kind, name, , en] = spells[i]
    buttons.forEach((button, position) =>
      button.setAttribute('aria-pressed', String(position === i))
    )
    buttons[i].scrollIntoView({ block: 'nearest' })
    label.textContent = i + 1 + ' / ' + spells.length + '  ·  ' + (zh ? name : en)
    all.textContent = sequence ? (zh ? '停止' : 'Stop') : zh ? '全部播放' : 'Play all'
    canvas.dataset.spell = kind
    start = performance.now()
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(draw)
  }

  const draw = (now: number) => {
    const key = spells[index][0]
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const dpr = Math.min(1.75, devicePixelRatio)
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = w * dpr
      canvas.height = h * dpr
    }
    pen.setTransform(dpr, 0, 0, dpr, 0, 0)
    pen.clearRect(0, 0, w, h)
    const r = Math.min(w, h) * 0.4
    const isCircle = key === 'clockwise' || key === 'counterclockwise'
    const intro = isCircle ? 670 : 0
    const length = duration[key] + intro + (key === 'charge' ? duration.release : 0)
    const elapsed = Math.max(0, now - start)
    // Keep a representative frame on screen after a replay without an idle animation loop.
    const finished = elapsed >= length && !sequence
    const time = finished ? intro + (length - intro) * 0.43 : elapsed
    const cast: Cast = { kind: key, x: w / 2, y: h / 2, radius: r, slot: api.slot, angle: 1 }
    let age = time
    if (isCircle) {
      cast.angle = -PI / 2
      const f = clamp(time / intro)
      cast.path = Array.from({ length: 81 }, (_, i) => {
        const a = -PI / 2 + ((tau * f * i) / 80) * (key === 'clockwise' ? 1 : -1)
        return { x: w / 2 + cos(a) * r * 0.6, y: h / 2 + sin(a) * r * 0.6 }
      })
      if (time < intro) cast.kind = 'stroke'
      age = Math.max(0, time - intro)
    } else if (key === 'charge') {
      if (time >= duration.charge) {
        cast.kind = 'release'
        age -= duration.charge
      } else cast.radius *= 0.69
    } else if (key === 'hover' || key === 'stroke') {
      cast.path = Array.from({ length: 64 }, (_, i) => {
        const u = (i / 63 - 0.5) * 1.4 + time / length - 0.5
        return { x: w / 2 + u * r, y: h / 2 + r * 0.28 * sin(5 * u) }
      })
    } else if (key === 'selection') {
      cast.rows = [
        [w / 2 - r, h / 2 - 22, r * 2, 15],
        [w / 2 - r, h / 2 + 8, r * 1.3, 15]
      ]
    } else if (key === 'context') cast.angle = -0.7
    else if (key === 'wheel' || key === 'scene') cast.radius *= 0.72
    progress.value = clamp(elapsed / length)
    render(pen, cast, age, w, h)
    if (finished) return
    if (elapsed < length + 190) frame = requestAnimationFrame(draw)
    else if (index < spells.length - 1) play(index + 1, true)
    else stop()
  }

  function stop() {
    cancelAnimationFrame(frame)
    sequence = false
    all.textContent = zh ? '全部播放' : 'Play all'
  }

  close.onclick = () => dialog.close()
  dialog.onclose = () => {
    cancelAnimationFrame(frame)
    api.send('close')
  }
  replay.onclick = () => play(index)
  canvas.onclick = () => play(index)
  all.onclick = () => {
    if (sequence) stop()
    else play(0, true)
  }
  dialog.showModal()
  play(0)
}
