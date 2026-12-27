import { type API, loadCrest } from './api'
import { duration, paint, type Spell } from './spells'

const entries: [Spell, string, string, string, string][] = [
  ['icebreak', '冰破星河', '顺时针画圈', 'Icebreak', 'Clockwise circle'],
  ['seal', '闭神锁念', '逆时针画圈', 'Seven gates', 'Counterclockwise circle'],
  ['middle', '寒凤展翼', '中键点击', 'Frost Phoenix', 'Middle-click'],
  ['release', '凝冰一击', '长按左键后松开', 'Crystal burst', 'Hold and release'],
  ['click', '指尖凝霜', '左键点击', 'Frost bloom', 'Click'],
  ['context', '姚家朱印', '右键点击', 'Vermilion seal', 'Right-click'],
  ['double', '一念梦云', '双击', 'Two lights', 'Double-click'],
  ['flick', '缩地成寸', '快速划动', 'A single step', 'Flick'],
  ['combo', '七星合阵', '三连击或五连击', 'Convergence', 'Three or five clicks'],
  ['dwell', '静心', '鼠标停驻', 'Stillness', 'Dwell'],
  ['wheel', '飞雪逆流', '滚动文档', 'Snow current', 'Scroll'],
  ['arrival', '羽落罗天', '进入文档', 'Featherfall', 'Enter document'],
  ['departure', '万籁归寂', '离开文档', 'Retreat', 'Leave document'],
  ['selection', '霜线', '选中文字', 'Frost line', 'Select text'],
  ['save', '金线封卷', '保存文档', 'Golden thread', 'Save'],
  ['reward', '星辉', '勾选任务', 'Starlight', 'Complete task']
]

export function gallery(api: API) {
  const zh = api.locale?.startsWith('zh') ?? false
  const crest = loadCrest(api)
  const sheet = document.createElement('style')
  sheet.textContent = `
    * { box-sizing:border-box }
    dialog { position:fixed; inset:0; margin:0; padding:0; border:none; width:100%; height:100%;
      max-height:none; max-width:none; color:#ddecff; background:#0c1426; border-radius:12px;
      font:14px/1.5 system-ui,sans-serif; display:grid; grid-template-columns:min(34vw,248px) 1fr }
    nav { padding:20px 12px; overflow:auto; border-right:1px solid #34445f; scrollbar-color:#385270 transparent }
    h1 { margin:0 8px 18px; font:600 21px/1.5 Georgia,SimSun,serif; color:#ffdfac }
    button { color:inherit; border:1px solid transparent; padding:9px 12px; font:inherit;
      cursor:pointer; background:none; border-radius:6px }
    button:hover { background:#1a2c47 }
    nav button { display:block; width:100%; text-align:left }
    nav button[aria-pressed=true] { color:#b5f2ff; background:#193955; border-color:#5789a8 }
    small { display:block; font-size:12px; color:#afc6dd }
    main { position:relative; min-width:0; min-height:0; background:radial-gradient(ellipse at center,#192f51,transparent 70%) }
    canvas { position:absolute; inset:0; width:100%; height:100% }
    footer { display:flex; align-items:center; flex-wrap:wrap; gap:12px; justify-content:center; position:absolute; inset:auto 0 4% }
    footer button { border-color:#55708f; background:#0e2037 }
    strong { color:#ffe2b9; font-size:18px; font-family:Georgia,SimSun,serif }
    @media(max-width:530px){ nav { padding:8px 4px } h1 { font-size:16px } nav button { padding:8px 5px } }
  `
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  const nav = document.createElement('nav')
  const head = document.createElement('h1')
  head.textContent = zh ? '寒凤 · 术法' : 'Frost Phoenix'
  nav.append(head)
  const main = document.createElement('main')
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return
  const p = context
  const footer = document.createElement('footer')
  const label = document.createElement('strong')
  const hint = document.createElement('span')
  const replay = document.createElement('button')
  replay.textContent = zh ? '重放' : 'Replay'
  footer.append(label, hint, replay)
  main.append(canvas, footer)
  dialog.append(nav, main)
  document.body.append(dialog)
  dialog.showModal()
  dialog.addEventListener('cancel', () => api.send('close'))
  let frame = 0
  let selected = 0

  function play(index: number) {
    selected = index
    cancelAnimationFrame(frame)
    const item = entries[index]
    const kind = item[0]
    label.textContent = item[zh ? 1 : 3]
    hint.textContent = item[zh ? 2 : 4]
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = w * scale
    canvas.height = h * scale
    p.scale(scale, scale)
    const r = Math.min(w, h)
    const start = performance.now()
    const charge = kind === 'release' ? duration.charge : 0
    function render() {
      const elapsed = performance.now() - start
      const effect = elapsed < charge ? 'charge' : kind
      const time = effect === 'charge' ? elapsed / charge : (elapsed - charge) / duration[kind]
      const boundary = kind === 'arrival' || kind === 'departure' || kind === 'wheel'
      p.clearRect(0, 0, w, h)
      paint(p, {
        kind: effect, radius: r * 0.22, power: effect === 'charge' ? time : 1,
        x: w * (effect === 'flick' ? 0.76 : 0.5), y: h * (boundary ? 0.5 : 0.45),
        from: { x: w * 0.24, y: h * 0.54 }, rows: [[-0.33 * w, 0, w * 0.66, 0]]
      }, Math.min(1, time), true, crest, w, h)
      if (time < 1) frame = requestAnimationFrame(render)
    }
    render()
  }

  const buttons = entries.map((item, i) => {
    const button = document.createElement('button')
    button.textContent = item[zh ? 1 : 3]
    const help = document.createElement('small')
    help.textContent = item[zh ? 2 : 4]
    button.append(help)
    button.addEventListener('click', () => play(i))
    nav.append(button)
    return button
  })
  replay.addEventListener('click', () => play(selected))
  window.addEventListener('resize', () => play(selected))
  play(0)
}
