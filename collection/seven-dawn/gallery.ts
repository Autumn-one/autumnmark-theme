import { chapterNames, chapters, type Action, type Plugin } from './api'
import { Stage } from './stage'

const arts = [
  ['clockwise', '轮回宝术', '顺时针画圈', 'Reincarnation', 'Circle clockwise'],
  ['counterclockwise', '鲲鹏破海', '逆时针画圈', 'Kunpeng ascends', 'Circle counterclockwise'],
  ['click', '狻猊雷光', '左键单击', 'Suanni lightning', 'Click'],
  ['context', '金鹤飞翎', '右键单击', 'Crane plumes', 'Right-click'],
  ['middle', '七神降世', '中键单击', 'Seven descents', 'Middle-click'],
  ['charge', '至尊骨生辉', '按住左键', 'Supreme Bone', 'Hold'],
  ['release', '焚骨一击', '蓄力后松开', 'Sacrifice', 'Release a hold'],
  ['move', '金翎逐迹', '移动鼠标', 'Golden wake', 'Move the pointer'],
  ['arrival', '石国破晓', '进入文档', 'First light', 'Enter a document'],
  ['departure', '柳枝引归', '离开文档', 'Willow in snow', 'Leave a document'],
  ['double', '剑气交锋', '双击', 'Twin blades', 'Double-click'],
  ['combo', '三雷连破', '快速连击三次', 'Triple bolt', 'Triple-click'],
  ['flick', '草字剑诀', '快速划过', 'Grass sword', 'Flick'],
  ['stroke', '一剑断流', '按住左键划过空白', 'Part the river', 'Drag across blank space'],
  ['wheel', '天鹏回风', '滚动滚轮', 'Windborne', 'Scroll'],
  ['dwell', '柳神垂枝', '悬停一秒', 'Willow blessing', 'Hover for a second'],
  ['selection', '骨文描金', '选中文字', 'Gilded lines', 'Select text'],
  ['all', '万法归一', '全选文档', 'Convergence', 'Select all'],
  ['input', '柳芽初生', '输入文字', 'New growth', 'Type'],
  ['task', '金羽落印', '勾选任务', 'Feather seal', 'Complete a task'],
  ['save', '封藏宝术', '保存修改', 'Seal the scroll', 'Save changes'],
  ['milestone', '金鹏耀世', '跨过千字刻度', 'Radiance', 'Pass 1,000 characters'],
  ['focus', '山河入定', '进入专注模式', 'Stillness', 'Enter focus mode']
] as const

const style = `
#gallery {
  height: 100vh; width:100vw; max-width:none; max-height:none; margin:0; padding:0; border:0; overflow:hidden; display: grid; grid-template-columns: minmax(0, 1fr) clamp(240px, 27vw, 334px);
  font: 14px/1.5 system-ui, sans-serif; background: #fffaf0; color: #174744;
}
#gallery * { box-sizing: border-box; }
header { padding: 26px 30px; position: relative; z-index: 1; pointer-events: none; }
header b { font: bold clamp(21px,3vw,33px)/1.4 Kaiti,serif; letter-spacing: .08em; }
header span { display:block; letter-spacing:.18em; color:#934125; font-size:12px; }
main { position: relative; isolation: isolate; overflow:hidden; }
.land { position:absolute; inset:0; background: center / cover; z-index:-2; }
main::after { content:''; position:absolute; inset:0; z-index:-1;
  background: linear-gradient(#fffcf2f5, #fffcf2b3 17%, #fffcf255 62%, #fffaf0 86%); }
main::before { content:''; position:absolute; inset:0; z-index:-1;
  background:radial-gradient(ellipse closest-side,#fffff4db, #fff9df65, transparent); }
aside { min-height:0; display:flex; flex-direction:column; background:#fffdf7; border-left:1px solid #e1d9bc; }
h2 { margin:18px 25px 12px; font: bold 21px/1.5 Kaiti,serif; }
.effects { display:grid; overflow-y:auto; padding:0 12px 20px; gap:4px; scrollbar-color:#d5c29e transparent; scrollbar-width:thin; }
button { color:inherit; background:none; border:none; cursor:pointer; font:inherit; }
button:focus-visible { outline:2px solid #af5826; outline-offset:-3px; }
.effects button { display:flex; justify-content:space-between; align-items:center; gap:9px; text-align:left; padding:10px 12px;
  border-radius:10px 3px; background:#f7f4e9; font-weight:600; }
.effects small { max-width:52%; color:#586c65; text-align:right; font-weight:400; }
.effects button:hover { background:#fae6c1; }
.effects button[aria-pressed=true] { background:#125e5a; color:#ffedbf; }
.effects button[aria-pressed=true] small { color:#fffaf0; }
nav { display:grid; grid-template-columns:repeat(7,1fr); gap:6px; margin:10px 0 0; }
nav button { background: center / cover; aspect-ratio:1.85; border:1px solid #ffffffc0; border-radius: 4px 11px; }
nav button:hover,nav button[aria-pressed=true] { border-color:#fff; box-shadow:0 0 0 2px #bf7224; }
footer { position:absolute; inset:auto 4% 4%; }
.replay { display:flex; align-items:center; gap:14px; width:100%; justify-content:center; }
.replay b { font: bold clamp(17px,2.5vw,27px)/1.4 Kaiti,serif; }
.replay span { padding:5px 15px; background:#aa4225; color:#fff9e2; border-radius:16px; font-size:13px; }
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
    <header><span>${zh ? '完美世界 · 七神下界' : 'PERFECT WORLD'}</span>
      <b>${zh ? '山河破晓' : 'Dawn over the Lower Realm'}</b></header>
    <footer><button class="replay"><b></b><span>${zh ? '再放一次' : 'Replay'}</span></button>
    <nav aria-label="${zh ? '七卷题图' : 'Cover arts'}"></nav></footer>
    </main><aside><h2>${zh ? '宝术图录' : 'Techniques'}</h2><div class="effects"></div></aside>`
  const pane = get('main')
  const land = get('.land')
  land.style.backgroundImage = 'url("' + api.media['capital.webp'] + '")'
  const current = get('.replay b')
  const buttons = new Map<Action, HTMLButtonElement>()
  let selected: Action = 'clockwise'
  function play(kind: Action) {
    stage.clear()
    selected = kind
    const { width, height } = pane.getBoundingClientRect()
    const radius = Math.min(219, width * .21, height * .205)
    const x = width / 2
    const y = height * .44
    stage.show(kind, { x, y, radius, rows: kind === 'selection' ? [-1, 0, 1].map(i => [x - radius, y + i * 21, radius * 2, 1]) : undefined })
    for (const [name, button] of buttons) button.setAttribute('aria-pressed', String(name === selected))
    current.textContent = buttons.get(kind)?.title ?? ''
  }
  for (const [id, name, gesture, en, trigger] of arts) {
    const btn = document.createElement('button')
    btn.title = zh ? name : en
    btn.dataset.art = id
    btn.textContent = btn.title
    const label = document.createElement('small')
    label.textContent = zh ? gesture : trigger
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
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play(chapters[(api.slot ?? 1) - 1] ?? 'clockwise')
  else current.textContent = buttons.get(selected)?.title ?? ''
}
