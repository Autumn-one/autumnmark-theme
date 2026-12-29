import { chapterNames, chapters, type Action, type Plugin } from './api'
import { Stage } from './stage'

const arts = [
  ['clockwise', '六欲摄魂', '顺时针画圈', 'Sixfold vortex', 'Circle clockwise'],
  ['counterclockwise', '双扇开屏', '逆时针画圈', 'Twin fan ward', 'Circle counterclockwise'],
  ['click', '赤翎点绛', '左键单击', 'Scarlet quill', 'Click'],
  ['context', '玄扇藏锋', '右键单击', 'Hidden edge', 'Right-click'],
  ['middle', '碧幕凝珠', '中键单击', 'Azure sphere', 'Middle-click'],
  ['charge', '六欲聚灵', '按住左键', 'Gather desire', 'Hold'],
  ['release', '千翎破阵', '蓄力后松开', 'Feather volley', 'Release a hold'],
  ['move', '牵魂金缕', '移动鼠标', 'Silk threads', 'Move the pointer'],
  ['arrival', '卷帘迎客', '进入文档', 'Part the silk', 'Enter a document'],
  ['departure', '合扇垂帘', '离开文档', 'Lower the veil', 'Leave a document'],
  ['double', '双翎交错', '双击', 'Crossing barbs', 'Double-click'],
  ['combo', '三叠扇影', '快速连击三次', 'Three fans', 'Triple-click'],
  ['flick', '翎刃追风', '快速划过', 'Darting quill', 'Flick'],
  ['stroke', '朱丝结契', '左键划过空白', 'Tie the knot', 'Drag on blank space'],
  ['wheel', '羽落回风', '上下滚动', 'Plume drift', 'Scroll'],
  ['dwell', '碧坠轻摇', '悬停一秒', 'Swaying jewel', 'Rest for a second'],
  ['selection', '羽笔勾金', '选中文字', 'Gilded lines', 'Select text'],
  ['all', '六欲归心', '全选文档', 'Convergence', 'Select all'],
  ['input', '翠翎落字', '输入文字', 'Blue nib', 'Type'],
  ['task', '金翎成对', '勾选任务', 'Paired quills', 'Check a task'],
  ['save', '雀阴堂印', '保存修改', 'Queyin seal', 'Save changes'],
  ['milestone', '金冠流华', '跨过千字刻度', 'Gold coronet', 'Pass 1,000 characters'],
  ['focus', '澄心如鉴', '进入专注模式', 'Clear mirror', 'Enter focus mode']
] as const

const style = `
#gallery {
  height: 100vh; width:100vw; max-width:none; max-height:none; margin:0; padding:0; border:0; overflow:hidden; display: grid; grid-template-columns: minmax(0, 1fr) clamp(240px, 27vw, 334px);
  font: 14px/1.5 system-ui, sans-serif; background: #fffbf8; color: #63223d;
}
#gallery * { box-sizing: border-box; }
header { padding: 26px 30px; position: relative; z-index: 1; pointer-events: none; }
header b { font: bold clamp(21px,3vw,33px)/1.4 Kaiti,serif; letter-spacing: .08em; }
header span { display:block; letter-spacing:.18em; color:#97304a; font-size:12px; }
main { position: relative; isolation: isolate; overflow:hidden; }
.land { position:absolute; inset:0; background: 30% center / cover; z-index:-2; opacity:.46; }
main::after { content:''; position:absolute; inset:0; z-index:-1;
  background: linear-gradient(#fffbf8f5, #fffbf8b3 17%, #fffbf855 62%, #fffbf8 86%); }
main::before { content:''; position:absolute; inset:0; z-index:-1;
  background:radial-gradient(ellipse closest-side,#fffff4db, #f6e7e665, transparent); }
aside { min-height:0; display:flex; flex-direction:column; background:#fffbf9; border-left:1px solid #e9d2d2; }
h2 { margin:18px 25px 12px; font: bold 21px/1.5 Kaiti,serif; }
.effects { display:grid; grid-auto-rows:max-content; overflow-y:auto; padding:0 12px 20px; gap:4px; scrollbar-color:#cda8b4 transparent; scrollbar-width:thin; }
button { color:inherit; background:none; border:none; cursor:pointer; font:inherit; }
button:focus-visible { outline:2px solid #a72a51; outline-offset:-3px; }
.effects button { display:flex; justify-content:space-between; align-items:center; gap:9px; text-align:left; padding:10px 12px;
  border-radius:10px 3px; background:#f8eeed; font-weight:600; }
.effects small { max-width:52%; color:#76536a; text-align:right; font-weight:400; }
.effects button:hover { background:#ffe6c8; }
.effects button[aria-pressed=true] { background:#762541; color:#fff3d7; }
.effects button[aria-pressed=true] small { color:#fffbf8; }
nav { display:grid; grid-template-columns:repeat(6,1fr); gap:6px; margin:10px 0 0; }
nav button { background: center / cover; aspect-ratio:2.1; border:1px solid #ffffffc0; border-radius: 4px 11px; }
nav button:hover,nav button[aria-pressed=true] { border-color:#fff; box-shadow:0 0 0 2px #a72a51; }
footer { position:absolute; inset:auto 4% 4%; }
.replay { display:flex; flex-wrap:wrap; align-items:center; gap:10px; width:100%; justify-content:center; }
.replay b { font: bold clamp(17px,2.5vw,27px)/1.4 Kaiti,serif; }
.replay span { padding:5px 15px; background:#921c44; color:#fff9e2; border-radius:16px; font-size:13px; }
@media (max-width:630px) {
  #gallery { grid-template: minmax(0,60vh) minmax(0,1fr) / 1fr; }
  .effects { grid-template-columns:repeat(auto-fit,minmax(190px,1fr)); }
  header { padding:12px 18px; } h2 { margin:6px 16px; font-size:17px; }
  nav button { max-height:42px; }
}
`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const root = document.createElement('dialog')
  root.id = 'gallery'
  document.getElementById('gallery')?.remove()
  document.body.append(root)
  root.show()
  const stage = new Stage(true, root)
  function get(selector: string) {
    const node = root.querySelector<HTMLElement>(selector)
    if (!node) throw new Error('Missing gallery element ' + selector)
    return node
  }
  const css = document.createElement('style')
  css.textContent = style
  document.head.append(css)
  root.innerHTML = `<main>
    <div class="land"></div>
    <header><span>${zh ? '一斩苍穹 · 寒鸦' : 'GU AN · HAN YA'}</span>
      <b>${zh ? '六欲浮光' : 'Six Desires'}</b></header>
    <footer><button class="replay"><b></b><span>${zh ? '再放一次' : 'Replay'}</span></button>
    <nav aria-label="${zh ? '六卷题图' : 'Cover arts'}"></nav></footer>
    </main><aside><h2>${zh ? '雀阴堂 · 术谱' : 'Techniques'}</h2><div class="effects"></div></aside>`
  const pane = get('main')
  const land = get('.land')
  land.style.backgroundImage = 'url("' + api.media['dream.webp'] + '")'
  const current = get('.replay b')
  const command = get('.replay span')
  const triggers = new Map<Action, string>()
  const buttons = new Map<Action, HTMLButtonElement>()
  let selected: Action = 'clockwise'
  function play(kind: Action) {
    stage.clear()
    selected = kind
    const { width, height } = pane.getBoundingClientRect()
    const radius = Math.min(219, width * .244, height * .216)
    const x = width / 2
    const y = height * .44
    stage.show(kind, { x, y, radius })
    for (const [name, button] of buttons) button.setAttribute('aria-pressed', String(name === selected))
    current.textContent = buttons.get(kind)?.title ?? ''
    command.textContent = (triggers.get(kind) ?? (zh ? '点击题图' : 'Click cover')) + (zh ? ' · 重播' : ' · Replay')
  }
  for (const [id, name, gesture, en, trigger] of arts) {
    const btn = document.createElement('button')
    btn.title = zh ? name : en
    btn.dataset.art = id
    btn.textContent = btn.title
    const label = document.createElement('small')
    label.textContent = zh ? gesture : trigger
    triggers.set(id, label.textContent)
    btn.append(label)
    btn.onclick = () => play(id)
    buttons.set(id, btn)
    get('.effects').append(btn)
  }
  chapters.forEach((id, i) => {
    const btn = document.createElement('button')
    btn.title = chapterNames[zh ? 'zh' : 'en'][i]
    btn.setAttribute('aria-label', btn.title)
    btn.style.backgroundImage = 'url("' + api.media[id + '.webp'] + '")'
    btn.onclick = () => play(id)
    buttons.set(id, btn)
    get('nav').append(btn)
  })
  get('.replay').addEventListener('click', () => play(selected))
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') api.send('close')
  })
  window.addEventListener('resize', () => stage.clear())
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stage.clear()
  })
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play(chapters[(api.slot ?? 1) - 1] ?? 'clockwise')
  else current.textContent = buttons.get(selected)?.title ?? ''
}
