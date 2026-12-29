import { api, reduced, resize, surface } from './api'
import { arts, covers, draw, type Art } from './techniques'
import { clamp } from './drawing'

type Entry = [string, Art, string, string]
const entries: Entry[] = [
  ['clockwise', 'cyclone', '顺时针画圈', 'Clockwise'],
  ['counterclockwise', 'barrage', '逆时针画圈', 'Counterclockwise'],
  ['charge', 'windup', '长按左键', 'Hold'],
  ['release', 'thunder', '蓄力松手', 'Release'],
  ['click', 'cross', '单击', 'Click'],
  ['context', 'hooks', '右键', 'Right click'],
  ['middle', 'wings', '中键', 'Middle click'],
  ['hover', 'thread', '移动', 'Move'],
  ['flick', 'draw', '迅速划过', 'Flick'],
  ['wheel', 'vents', '滚轮', 'Wheel'],
  ['dwell', 'watch', '悬停', 'Dwell'],
  ['stroke', 'zip', '按下拖动', 'Drag'],
  ['combo', 'flurry', '连击', 'Combo'],
  ['arrival', 'land', '移入编辑区', 'Pointer in'],
  ['departure', 'lift', '移出编辑区', 'Pointer out'],
  ['document-enter', 'sortie', '进入文档', 'Enter document'],
  ['document-leave', 'return', '离开文档', 'Leave document'],
  ['selection', 'tether', '选择文字', 'Select'],
  ['select-all', 'perimeter', '全选', 'Select all'],
  ['writing', 'stitch', '输入', 'Type'],
  ['task', 'salute', '完成任务', 'Complete task'],
  ['save', 'crest', '保存', 'Save'],
  ['milestone', 'flock', '千字里程碑', '1,000 characters'],
  ['heading', 'horizon', '轻点标题', 'Click heading'],
  ['focus', 'still', '专注模式', 'Focus mode']
]
for (const [index, art] of covers.entries()) {
  entries.push(['scene', art, '题图 0' + (index + 1), 'Cover 0' + (index + 1)])
}

const styles = `
  * { box-sizing: border-box }
  dialog {
    display:grid; grid-template: 76px minmax(0, 1fr) 66px / clamp(217px, 24vw, 292px) minmax(0, 1fr);
    padding:0; margin:0; width:100%; height:100%; border:1px solid #b6c6c4; border-radius:12px;
    overflow:hidden; color:#203b49; background:#fffdf6; font:14px system-ui, sans-serif;
  }
  header, footer { display:flex; align-items:center; gap:14px; grid-column:1 / -1; padding-inline:22px }
  header { background:#fffef9; border-bottom:1px solid #d7d6c8; position:relative; isolation:isolate }
  header::after {
    content:''; position:absolute; inset:0 0 0 47%; z-index:-1;
    background:var(--wall) 68% 41% / cover no-repeat;
    mask-image:linear-gradient(90deg,transparent 12%,black 65% 85%,transparent 99%);
  }
  header img { width:36px }
  header b { color:#8a2034 }
  header b, h1 { font-family:"Songti SC",STSong,SimSun,'Noto Serif CJK SC',Georgia,serif }
  header b { font-size:25px; letter-spacing:.06em }
  header span { border-left:1px solid #ccd3cc; padding-left:14px; color:#46616b; font-size:13px; letter-spacing:.15em }
  nav { min-width:0; overflow:auto; padding:8px; background:#f1f3ee; scrollbar-width:thin; border-right:1px solid #ccd3cc }
  button { font:inherit; color:inherit; cursor:pointer; background:transparent; border:0; border-radius:4px }
  button:hover { background:#f8e7dd }
  button:focus-visible { outline:2px solid #c6354c; outline-offset:-2px }
  nav button { display:block; width:100%; padding:11px 10px; text-align:left; margin:2px 0; font-size:13px }
  nav button[aria-pressed=true] { background:#203f4d; color:white; box-shadow:inset 3px 0 #b92a40 }
  main {
    position:relative; isolation:isolate; display:grid; grid-template-rows:auto minmax(0,1fr);
    min-height:0; background:radial-gradient(ellipse at 52% 60%,white 20%,#f5efde 100%);
  }
  main::before {
    content:''; position:absolute; inset:0; z-index:-1;
    background:repeating-radial-gradient(circle at 50% 56%,transparent 0 56px,#c4b58c47 57px,transparent 58px),
      repeating-linear-gradient(#6c858a14 0 1px,transparent 1px 28px),
      repeating-linear-gradient(90deg,#6c858a14 0 1px,transparent 1px 28px);
    mask-image:radial-gradient(ellipse,#000,transparent 80%);
  }
  h1 { font-size:clamp(22px,3vw,36px); letter-spacing:.045em; margin:5px 0 0; font-weight:600 }
  section { padding:21px 27px 0; pointer-events:none }
  small { color:#952036; font:bold 12px system-ui; letter-spacing:.14em }
  figure { margin:0; position:relative; min-height:0; overflow:hidden }
  footer { border-top:1px solid #d2d9cf; background:white }
  footer button { padding:9px 15px; background:#ebf2f1; white-space:nowrap }
  footer button:first-child { background:#8f2237; color:white; min-width:78px }
  footer button:first-child:hover { background:#711928 }
  input { flex:1; min-width:40px; accent-color:#a4233f; cursor:pointer }
  output { font-variant-numeric:tabular-nums; color:#48606c; font-size:12px }
  @media (max-width:650px) {
    dialog { grid-template:55px auto minmax(0,1fr) 55px / 1fr }
    nav { display:flex; overflow:auto; padding:3px; white-space:nowrap }
    nav button { width:auto }
    header, footer { padding-inline:9px; gap:6px }
    header b { font-size:19px }
    header img { width:24px }
    header span { padding-left:7px; font-size:11px }
    header::after { inset-inline-start:66% }
    section { padding:12px 14px 0 }
    output { display:none }
    footer button { padding:7px 9px }
  }`

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const local = (cn: string, en: string) => zh ? cn : en
  const sheet = document.createElement('style')
  sheet.textContent = styles
  document.head.append(sheet)
  document.documentElement.style.setProperty('--wall', 'url("' + api.media['wall.webp'] + '")')
  const panel = document.createElement('dialog')
  panel.innerHTML = `
    <header><img alt=""><b></b><span></span></header>
    <nav class="effects"></nav>
    <main><section><small></small><h1></h1></section><figure></figure></main>
    <footer><button></button><input type="range" min="0" max="1" step="0.001">
      <output></output><button></button><button></button></footer>`
  document.body.append(panel)
  panel.show()
  const title = local('绯红之翼', 'Scarlet Wings')
  panel.setAttribute('aria-label', title)
  function part<T extends keyof HTMLElementTagNameMap>(tag: T) {
    const node = panel.querySelector(tag)
    if (!node) throw new Error('Missing gallery element ' + tag)
    return node
  }
  part('img').src = api.media['wings.svg']
  part('b').textContent = title
  part('span').textContent = local('立体机动演练', 'MANEUVER DRILLS')
  const nav = part('nav')
  const box = part('figure')
  const c = surface('preview', box)
  const [toggle, replay, close] = panel.querySelectorAll('footer button')
  const seek = part('input')
  const clock = part('output')
  const heading = part('h1')
  const label = part('small')
  replay.textContent = local('重播', 'Replay')
  close.textContent = local('关闭', 'Close')
  seek.setAttribute('aria-label', local('回放进度', 'Timeline'))

  let selected = 0
  let frame = 0
  let progress = 0
  let start = 0
  let playing = false
  const duration = () => arts[entries[selected][1]][2]
  function paint() {
    const [kind, art] = entries[selected]
    const w = box.clientWidth
    const h = box.clientHeight
    const large = ['cyclone', 'barrage', 'thunder', 'wings', 'sortie'].includes(art)
    const scale = Math.min(w / (large ? 666 : 567), h / (large ? 528 : 408), 1.4)
    c.clearRect(0, 0, w, h)
    c.save()
    c.translate(w * .5, h * .5)
    c.scale(scale, scale)
    if (kind === 'flick' || kind === 'stroke') c.rotate(-.43)
    c.globalAlpha = art === 'windup' ? 1 : clamp((1 - progress) * 4)
    draw(c, art, progress)
    c.restore()
    seek.value = String(progress)
    clock.value = (progress * duration() / 1000).toFixed(2) + ' / ' + (duration() / 1000).toFixed(2) + ' s'
  }
  function run(on: boolean) {
    cancelAnimationFrame(frame)
    playing = on
    toggle.textContent = playing ? local('暂停', 'Pause') : local('播放', 'Play')
    if (playing) {
      if (progress >= 1) progress = 0
      start = performance.now() - progress * duration()
      frame = requestAnimationFrame(animate)
    }
    paint()
  }
  function animate(now: number) {
    progress = clamp((now - start) / duration())
    if (progress >= 1) {
      progress = .4
      run(false)
      return
    }
    paint()
    frame = requestAnimationFrame(animate)
  }
  function select(index: number) {
    selected = index
    const [kind, art, cn, en] = entries[index]
    heading.textContent = arts[art][zh ? 0 : 1]
    label.textContent = String(index + 1).padStart(2, '0') + '  /  ' + local(cn, en)
    c.canvas.dataset.response = kind
    c.canvas.dataset.technique = art
    for (const [i, button] of buttons.entries()) button.setAttribute('aria-pressed', String(i === index))
    buttons[index].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    progress = reduced.matches ? .42 : 0
    run(!reduced.matches)
  }
  const buttons = entries.map(([kind, art, cn, en], i) => {
    const b = document.createElement('button')
    b.dataset.effect = kind
    b.textContent = local(cn, en) + ' · ' + arts[art][zh ? 0 : 1]
    b.onclick = () => select(i)
    nav.append(b)
    return b
  })
  seek.oninput = () => {
    progress = seek.valueAsNumber
    run(false)
  }
  toggle.addEventListener('click', () => run(!playing))
  replay.addEventListener('click', () => {
    progress = 0
    run(true)
  })
  close.addEventListener('click', () => api.send('close'))
  addEventListener('keydown', e => {
    if (e.key === 'Escape') api.send('close')
  })
  new ResizeObserver(() => {
    resize(c, box.clientWidth, box.clientHeight)
    paint()
  }).observe(box)
  const cover = covers[(api.slot ?? 0) - 1]
  select(cover ? entries.findIndex(item => item[1] === cover) : 0)
}
