import { chapterNames, chapters, type Action, type Plugin } from './api'
import { Stage } from './stage'

const arts = [
  ['clockwise', '万剑归锋', '顺时针画圈', 'Blades as One', 'Circle clockwise'],
  ['counterclockwise', '一斩破月', '逆时针画圈', 'Cleave the Moon', 'Circle counterclockwise'],
  ['click', '听风一斩', '左键单击', 'Wind Slash', 'Click'],
  ['context', '青绫封识', '右键单击', 'Veil the Senses', 'Right-click'],
  ['middle', '三剑齐落', '中键单击', 'Three Swords', 'Middle-click'],
  ['charge', '凝意养锋', '按住左键', 'Temper the Blade', 'Hold'],
  ['release', '破空拔剑', '蓄力松开', 'Skybreaker', 'Release a hold'],
  ['move', '绫光随行', '移动鼠标', 'Silk Wake', 'Move the pointer'],
  ['arrival', '月下出鞘', '进入文档', 'Draw by Moonlight', 'Enter document'],
  ['departure', '藏锋归宗', '离开文档', 'Sheathe the Blade', 'Leave document'],
  ['double', '双锋错影', '双击', 'Crossed Edges', 'Double-click'],
  ['combo', '剑走三才', '快速连击三次', 'Threefold Cut', 'Triple-click'],
  ['flick', '飞剑逐风', '快速划过', 'Flying Sword', 'Flick'],
  ['stroke', '引绫横掠', '左键划过空白', 'Silk and Steel', 'Drag in empty space'],
  ['wheel', '青绫回澜', '滚动滚轮', 'Silk Current', 'Scroll'],
  ['dwell', '悬剑听息', '悬停一秒', 'Still Blade', 'Hover for a second'],
  ['selection', '剑芒描金', '选中文字', 'Gilded Edge', 'Select text'],
  ['all', '八方剑围', '全选文档', 'Eight Directions', 'Select all'],
  ['input', '碎霜落笔', '输入文字', 'Ice Flecks', 'Type'],
  ['task', '挑剑点星', '勾选任务', 'Star Cut', 'Check a task'],
  ['save', '金剑入匣', '保存修改', 'Seal the Sword', 'Save changes'],
  ['milestone', '五峰并起', '跨过千字刻度', 'Five Peaks', 'Pass 1,000 characters'],
  ['focus', '月映心湖', '进入专注模式', 'Silent Water', 'Enter focus mode']
] as const

const style = `
#gallery {
  height: 100vh; width:100vw; max-width:none; max-height:none; margin:0; padding:0; border:0; overflow:hidden; display: grid; grid-template-columns: minmax(0, 1fr) clamp(240px, 27vw, 334px);
  font: 14px/1.5 system-ui, sans-serif; background: #eff8ff; color: #133f65;
}
#gallery * { box-sizing: border-box; }
header { padding: 26px 30px; position: relative; z-index: 1; pointer-events: none; }
header b { font: bold clamp(21px,3vw,33px)/1.4 Kaiti,serif; letter-spacing: .08em; }
header span { display:block; letter-spacing:.18em; color:#845416; font-size:12px; }
main { position: relative; isolation: isolate; overflow:hidden; }
.land { position:absolute; inset:0; background: 75% center / cover; z-index:-2; }
main::after { content:''; position:absolute; inset:0; z-index:-1;
  background: linear-gradient(#f1f8ffff, #f5faffad 17%, #f4fcff11 62%, #eff8ff 86%); }
main::before { content:''; position:absolute; inset:0; z-index:-1;
  background:radial-gradient(ellipse closest-side,#edfaff90, #c4e6fc32, transparent); }
aside { min-height:0; display:flex; flex-direction:column; background:#f8fcff; border-left:1px solid #bad6e5; }
h2 { margin:18px 25px 12px; font: bold 21px/1.5 Kaiti,serif; }
.effects { display:grid; overflow-y:auto; padding:0 12px 20px; gap:4px; scrollbar-color:#83b2cf transparent; scrollbar-width:thin; }
button { color:inherit; background:none; border:none; cursor:pointer; font:inherit; }
button:focus-visible { outline:2px solid #986329; outline-offset:-3px; }
.effects button { display:flex; justify-content:space-between; align-items:center; gap:9px; text-align:left; padding:10px 12px;
  border-radius:10px 3px; background:#e7f4fc; font-weight:600; }
.effects small { max-width:52%; color:#43637b; text-align:right; font-weight:400; }
.effects button:hover { background:#ffedcb; }
.effects button[aria-pressed=true] { background:#134768; color:#ffecbe; }
.effects button[aria-pressed=true] small { color:#eff8ff; }
nav { display:grid; grid-template-columns:repeat(6,1fr); gap:6px; margin:10px 0 0; }
nav button { background: center / cover; aspect-ratio:1.85; border:1px solid #ffffffc0; border-radius: 4px 11px; }
nav button:hover,nav button[aria-pressed=true] { border-color:#fff; box-shadow:0 0 0 2px #c58732; }
footer { position:absolute; inset:auto 4% 4%; }
.replay { display:flex; align-items:center; gap:14px; width:100%; justify-content:center; }
.replay b { font: bold clamp(17px,2.5vw,27px)/1.4 Kaiti,serif; }
.replay span { padding:5px 15px; background:#195e84; color:#fff9e2; border-radius:16px; font-size:13px; }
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
    <header><span>${zh ? '一斩苍穹  /  玄剑宗' : 'FANG TIAN  /  XUANJIAN'}</span>
      <b>${zh ? '方田 · 青绫问剑' : 'Silk over Sight'}</b></header>
    <footer><button class="replay"><b></b><span>${zh ? '再放一次' : 'Replay'}</span></button>
    <nav aria-label="${zh ? '六式题图' : 'Cover arts'}"></nav></footer>
    </main><aside><h2>${zh ? '剑式图录' : 'Techniques'}</h2><div class="effects"></div></aside>`
  const pane = get('main')
  const land = get('.land')
  land.style.backgroundImage = 'url("' + api.media['peaks.webp'] + '")'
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
    btn.dataset.art = id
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
