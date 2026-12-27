import { surface, type Api } from './api'
import { duration, render, type Move } from './effects'

const techniques: [Move, string, string, string, string][] = [
  ['tornado', '黑绳·大龙卷', '顺时针画圈', 'Black Rope Twister', 'Circle clockwise'],
  ['asura', '九刀流·阿修罗', '逆时针画圈', 'Nine-Sword Asura', 'Circle counterclockwise'],
  ['release', '一百三情·飞龙侍极', '长按后松开', 'Dragon Damnation', 'Hold and release'],
  ['middle', '三千世界', '中键', 'Three Thousand Worlds', 'Middle-click'],
  ['click', '鬼斩', '单击', 'Onigiri', 'Click'],
  ['double', '二刀流·罗生门', '双击', 'Rashomon', 'Double-click'],
  ['context', '一刀流·狮子歌歌', '右键', "Lion’s Song", 'Right-click'],
  ['combo', '炼狱鬼斩', '三连击', 'Purgatory Onigiri', 'Triple-click'],
  ['flick', '百八烦恼凤', '迅速甩动', '108 Pound Phoenix', 'Flick'],
  ['wheel', '千八十烦恼凤', '滚动', '1080 Pound Phoenix', 'Scroll'],
  ['stroke', '居合·一闪', '按住拖划', 'Quick Draw', 'Drag and release'],
  ['arrival', '三刀出鞘', '进入编辑区', 'Draw Three Blades', 'Enter pane'],
  ['departure', '收刀入鞘', '离开编辑区', 'Sheathe', 'Leave pane'],
  ['dwell', '静心·听息', '悬停', 'Breath of Steel', 'Rest pointer'],
  ['reward', '剑士之誓', '勾选任务', 'A Swordsman’s Oath', 'Check a task'],
  ['save', '白鞘藏锋', '保存', 'White Scabbard', 'Save'],
  ['oath', '和道一文字', '封面 · 壹', 'Wado Ichimonji', 'Cover I'],
  ['snow', '霜月之约', '封面 · 贰', 'A Promise in Snow', 'Cover II'],
  ['purgatory', '炼狱鬼斩', '封面 · 叁', 'Purgatory Onigiri', 'Cover III'],
  ['enma', '阎魔出鞘', '封面 · 肆', 'Enma Unbound', 'Cover IV'],
  ['dawn', '向着黎明', '封面 · 伍', 'Sailing at Dawn', 'Cover V']
]

const styles = `
  * { box-sizing:border-box }
  dialog { width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;overflow:hidden;
    border:1px solid #8f8056; color:#e6e1ce; background:#081614; font:14px system-ui,sans-serif; }
  dialog[open] { display:grid;grid-template:72px 1fr / min(31%,285px) 1fr }
  header { grid-column:1 / -1;display:flex;align-items:center;padding:0 24px;border-bottom:1px solid #355549;gap:15px }
  header::before { content:"";width:4px;height:24px;transform:skew(-21deg);background:#ebc575;box-shadow:7px 0 #ebc575,14px 0 #ebc575;margin-right:10px }
  h1,h2 { margin:0; font-family:Georgia,STKaiti,KaiTi,serif; color:#f7d89e;letter-spacing:.06em }
  h1 { font-size:clamp(17px,3vw,25px) }
  header span { color:#a1c2af;font:11px Georgia;letter-spacing:.23em }
  button { cursor:pointer;font:inherit;color:inherit;border:0;background:none }
  button:focus-visible { outline:2px solid #85fadd;outline-offset:-3px }
  nav { overflow-y:auto;scrollbar-color:#396854 transparent;scrollbar-width:thin;border-right:1px solid #355549;padding:6px 0 }
  nav button { width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:5px;
    text-align:left;padding:14px 16px;border-bottom:1px solid #aac8ae17;border-left:3px solid transparent }
  small { font-size:11px;color:#91af9f }
  button:hover { background:#183931 }
  nav button[aria-pressed=true] { border-left-color:#f2ce86;background:linear-gradient(90deg,#245044,#16332b);color:#fff1c9 }
  nav button[aria-pressed=true] small { color:#9af5ca }
  main { min-width:0;min-height:0;display:grid;grid-template-rows:1fr auto;
    background:radial-gradient(ellipse at 48% 42%,#16352e,transparent 72%),repeating-linear-gradient(120deg,#7daf7806 0 1px,transparent 1px 7px) }
  section { min-height:0;position:relative }
  canvas { position:absolute;inset:0;width:100%;height:100% }
  footer { display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid #cca9674d;padding:16px 5% }
  h2 { font-size:clamp(14px,2.5vw,25px);margin:4px 0 }
  footer button { color:#f5dca3;border:1px solid #937d50;border-radius:4px;padding:8px 14px;white-space:nowrap }
  @media (width < 590px) {
    dialog[open] { grid-template:48px 1fr min(35%,180px) / 1fr }
    header span { display:none }
    nav { grid-row:3;border-top:1px solid #355549;display:grid;grid-template-columns:1fr 1fr }
    nav button { padding:10px }
    footer { padding:8px 4% }
  }
`

export function gallery(api: Api) {
  const zh = api.locale?.startsWith('zh')
  const sheet = document.createElement('style')
  sheet.textContent = styles
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  dialog.innerHTML = `<header><h1>${zh ? '三刀流 · 招式录' : 'Three-Sword Style'}</h1><span>RORONOA ZORO</span></header>
    <nav></nav><main><section><canvas></canvas></section><footer>
    <div aria-live="polite"><small></small><h2></h2></div><button>${zh ? '再出一招' : 'Replay'} ↻</button>
    </footer></main>`
  document.body.append(dialog)
  const nav = dialog.querySelector('nav')
  const canvas = dialog.querySelector('canvas')
  const caption = dialog.querySelector('h2')
  const hint = dialog.querySelector('footer small')
  const replay = dialog.querySelector('footer button')
  if (!nav || !canvas || !caption || !hint || !replay) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let start = 0
  let paused = true
  let effect: Move = api.slot === 4 ? 'release' : api.slot === 3 ? 'asura' : 'tornado'
  let c: CanvasRenderingContext2D

  const draw = (now: number) => {
    const { clientWidth: w, clientHeight: h } = canvas
    const lead = effect === 'release' ? duration.charge + 220 : 0
    const length = lead + duration[effect]
    const ms = paused ? lead + duration[effect] * (effect === 'asura' ? 0.36 : 0.41) : (now - start) % length
    c.clearRect(0, 0, w, h)
    const holding = ms < lead
    const angle = effect === 'wheel' ? Math.PI / 2 : -0.34
    const y = h * (effect === 'tornado' ? 0.58 : 0.5)
    render(c, { move: holding ? 'charge' : effect, x: w / 2, y, angle }, holding ? ms : ms - lead,
      Math.min(w / 657, h / 481, 1.6))
    if (!paused) frame = requestAnimationFrame(draw)
  }

  const select = (move: Move, animate: boolean) => {
    cancelAnimationFrame(frame)
    effect = move
    paused = !animate
    for (const button of nav.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.move === effect))
    }
    const row = techniques.find(([key]) => key === effect)
    if (!row) return
    caption.textContent = row[zh ? 1 : 3]
    hint.textContent = row[zh ? 2 : 4]
    canvas.dataset.technique = move
    start = performance.now()
    frame = requestAnimationFrame(draw)
  }
  for (const [move, name, gesture, english, action] of techniques) {
    const button = document.createElement('button')
    button.dataset.move = move
    button.textContent = zh ? name : english
    const instruction = document.createElement('small')
    instruction.textContent = zh ? gesture : action
    button.append(instruction)
    button.addEventListener('click', () => select(move, true))
    nav.append(button)
  }
  replay.addEventListener('click', () => select(effect, true))
  dialog.addEventListener('cancel', () => api.send('close'))
  dialog.showModal()
  c = surface(canvas)
  select(effect, !reduced.matches)
  new ResizeObserver(() => {
    c = surface(canvas)
    if (paused) select(effect, false)
  }).observe(canvas)
}
