import { api, fit, reduced, surface } from './api'
import { duration, paint, type Art } from './arts'
import { clamp } from './brush'

const collection: [string, Art, string, string][] = [
  ['circle', 'worlds', '顺时针 · 三千神国', 'Clockwise · Three thousand worlds'],
  ['circle', 'renewal', '逆时针 · 雷木逢春', 'Counterclockwise · Rebirth'],
  ['middle', 'chains', '中键 · 黄金神链', 'Middle click · Golden chains'],
  ['click', 'bud', '单击 · 一枝新绿', 'Click · First shoot'],
  ['context', 'shelter', '右键 · 石村结界', 'Right click · Village ward'],
  ['charge', 'seed', '蓄力 · 聚灵成种', 'Hold · Gather light'],
  ['release', 'volley', '松手 · 柳枝洞天', 'Release · Piercing branches'],
  ['double', 'pool', '双击 · 露落碧潭', 'Double click · Ripples'],
  ['combo', 'blessing', '三击 · 祭灵赐福', 'Triple click · Blessing'],
  ['combo', 'canopy', '五击 · 神柳庇佑', 'Five clicks · Sanctuary'],
  ['wheel', 'breeze', '滚轮 · 柳叶随风', 'Scroll · Willow wind'],
  ['flick', 'blade', '甩动 · 飞叶如刃', 'Flick · Leaf blade'],
  ['dwell', 'dew', '悬停 · 玉露垂枝', 'Dwell · Morning dew'],
  ['arrival', 'grove', '移入 · 分柳迎客', 'Enter · Part the boughs'],
  ['departure', 'return', '移出 · 归根', 'Leave · Return to the roots'],
  ['document-enter', 'sunrise', '入卷 · 万枝开道', 'Open · A path unfolds'],
  ['document-leave', 'farewell', '离卷 · 归于一叶', 'Leave page · Fold into a leaf'],
  ['writing', 'line', '书写 · 笔端抽芽', 'Typing · Tender sprouts'],
  ['save', 'seal', '保存 · 祖祭灵印', 'Save · Guardian seal'],
  ['heading', 'covenant', '标题 · 一叶传书', 'Heading · Leaf letter'],
  ['scene', 'village', '卷一 · 石村初曦', 'I · First light'],
  ['scene', 'rain', '卷二 · 雷木抽青', 'II · From the ashes'],
  ['scene', 'heaven', '卷三 · 一界一国', 'III · Heaven in a drop'],
  ['scene', 'sweep', '卷四 · 一枝镇界', 'IV · A single branch'],
  ['scene', 'vow', '卷五 · 一叶之约', 'V · The promise']
]

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const label = (cn: string, en: string) => zh ? cn : en
  const dialog = document.createElement('dialog')
  const css = document.createElement('style')
  css.textContent = `
    * { box-sizing:border-box }
    dialog { position:fixed; inset:0; margin:0; max-width:none; max-height:none; width:100%; height:100%;
      display:grid; grid-template: auto 1fr auto / minmax(0,1fr) clamp(174px,28%,273px); padding:0; border:0;
      font:14px/1.45 system-ui,sans-serif; color:#124737; background:#f9fcf5 }
    header,footer { display:flex; align-items:center; padding:12px 18px; gap:12px; border-bottom:1px solid #c9dece }
    header { grid-column:1/-1; background:linear-gradient(90deg,#ecf4e9,#fff9ec); font:600 19px KaiTi,Georgia,serif; letter-spacing:.06em }
    header img { width:31px }
    button { color:inherit; font:inherit; cursor:pointer; border:0; border-radius:6px; background:transparent; padding:7px 11px }
    button:hover { background:#e2f1e4 }
    header button { font:13px/1.5 system-ui; order:2; margin-left:auto; margin-right:24px; color:#337365 }
    main { position:relative; min-height:0; background:radial-gradient(ellipse at center,#fff9d8,#f6faef 50%,#d4eae3) }
    .effects { grid-area:2/2/4/3; overflow:auto; padding:10px; border-left:1px solid #c2d9cd; scrollbar-width:thin }
    .effects button { display:block; width:100%; text-align:left; padding:10px 12px }
    .effects button[aria-pressed=true] { color:#fff7d5; background:linear-gradient(95deg,#064536,#117764); box-shadow:inset 3px 0 #e1b96c }
    footer { display:flex; border-top:1px solid #c9dece; border-bottom:none }
    footer button { background:#e4f1e7; white-space:nowrap; min-width:54px }
    input { min-width:36px; flex:1; accent-color:#0b7559 }
    @media(max-width:580px){
      dialog {grid-template:auto minmax(0,1fr) auto 104px/1fr}
      .effects {grid-area:4/1;display:grid;grid-template-columns:1fr 1fr}
      header,footer {padding:6px 10px}
    }
  `
  document.head.append(css)
  const header = document.createElement('header')
  const icon = new Image()
  icon.src = api.media['crest.svg']
  icon.alt = ''
  const close = document.createElement('button')
  close.textContent = label('返回文档', 'Back to document')
  close.ariaLabel = close.textContent
  close.onclick = () => api.send('close')
  header.append(icon, label('万界逢春 · 柳神法', 'Jade Dawn · Willow Arts'), close)
  const stage = document.createElement('main')
  const menu = document.createElement('div')
  menu.className = 'effects'
  const controls = document.createElement('footer')
  const play = document.createElement('button')
  const slow = document.createElement('button')
  slow.textContent = '1×'
  slow.ariaLabel = label('切换播放速度', 'Change speed')
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.min = '0'
  slider.max = '1'
  slider.step = '.001'
  slider.ariaLabel = label('特效进度', 'Playback position')
  controls.append(play, slider, slow)
  dialog.append(header, stage, menu, controls)
  document.body.append(dialog)
  dialog.showModal()
  const pen = surface(stage, 'art')
  let art: Art = 'worlds'
  let frame = 0
  let progress = 0
  let rate = 1
  let previous = 0
  function draw() {
    const { clientWidth: w, clientHeight: h } = stage
    pen.clearRect(0, 0, w, h)
    pen.save()
    pen.translate(w / 2, h / 2)
    paint(pen, art, progress, Math.min(w, h) * (['volley', 'chains', 'sweep'].includes(art) ? .319 : .391), art === 'breeze' ? 1 : 0, progress * duration[art] / 1000)
    pen.restore()
    slider.value = String(progress)
  }
  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    play.textContent = progress >= 1 ? label('重播', 'Replay') : label('播放', 'Play')
  }
  function tick(now: number) {
    progress = clamp(progress + (now - previous) * rate / duration[art])
    previous = now
    draw()
    if (progress >= 1) pause()
    else frame = requestAnimationFrame(tick)
  }
  function start() {
    cancelAnimationFrame(frame)
    if (progress >= 1) progress = 0
    previous = performance.now()
    play.textContent = label('暂停', 'Pause')
    frame = requestAnimationFrame(tick)
  }
  function select(index: number) {
    art = collection[index][1]
    pen.canvas.dataset.technique = art
    for (const [i, button] of Array.from(menu.children).entries()) button.setAttribute('aria-pressed', String(i === index))
    progress = reduced.matches ? .48 : 0
    draw()
    if (reduced.matches) pause()
    else start()
  }
  for (const [index, [kind, name, cn, en]] of collection.entries()) {
    const button = document.createElement('button')
    button.dataset.effect = kind
    button.dataset.technique = name
    button.textContent = label(cn, en)
    button.onclick = () => select(index)
    menu.append(button)
  }
  const resize = new ResizeObserver(() => {
    fit(pen)
    draw()
  })
  resize.observe(stage)
  slider.oninput = () => {
    progress = Number(slider.value)
    pause()
    draw()
  }
  play.onclick = () => {
    if (frame) pause()
    else start()
  }
  slow.onclick = () => {
    rate = rate === 1 ? .5 : rate === .5 ? .25 : 1
    slow.textContent = rate + '×'
  }
  dialog.oncancel = () => api.send('close')
  reduced.addEventListener('change', pause)
  select(0)
}
