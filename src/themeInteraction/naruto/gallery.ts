import type { API } from './main'
import { stage, timings, type Move } from './effects'

const moves: [Move, string, string, string, string][] = [
  ['circle', '风遁 · 螺旋手里剑', '顺时针画圈', 'Wind Style: Rasen Shuriken', 'Clockwise circle'],
  ['circle', '九喇嘛 · 九道焰', '逆时针画圈', 'Nine Chakra Flames', 'Counterclockwise circle'],
  ['click', '螺旋丸', '单击', 'Rasengan', 'Click'],
  ['context', '八卦封印', '右键', 'Eight Signs Seal', 'Right click'],
  ['charge', '大玉螺旋丸', '长按左键后松开', 'Giant Rasengan', 'Hold and release'],
  ['middle', '尾兽玉', '中键', 'Tailed Beast Bomb', 'Middle click'],
  ['double', '影分身', '双击', 'Shadow Clones', 'Double click'],
  ['combo', '多重影分身', '连续点击', 'Multi Shadow Clones', 'Rapid clicks'],
  ['dwell', '仙术 · 凝神', '悬停', 'Sage Focus', 'Rest the pointer'],
  ['flick', '风切', '快速移动', 'Wind Slash', 'Flick'],
  ['wheel', '木叶旋风', '滚轮', 'Leaf Gust', 'Scroll'],
  ['arrival', '木叶初阳', '进入文档', 'Leaf Sunrise', 'Enter the document'],
  ['departure', '分身消散', '离开文档', 'Vanishing Smoke', 'Leave the document'],
  ['scene', '卷首忍术', '点击封面', 'Chapter Technique', 'Click a cover'],
  ['save', '火之印', '保存', 'Seal of Fire', 'Save'],
  ['reward', '火之意志', '完成任务', 'Will of Fire', 'Complete a task']
]

export function gallery(api: API) {
  const zh = api.locale?.startsWith('zh')
  const title = zh ? '忍术卷轴' : 'Ninjutsu scroll'
  const dialog = document.createElement('dialog')
  const sheet = document.createElement('style')
  sheet.textContent = `
    dialog { color-scheme:dark; box-sizing:border-box; width:min(1080px,96vw); height:min(730px,95vh);
      padding:0; border:1px solid #445066; border-radius:14px; background:#101929; color:#edf2fb;
      font:15px 'Segoe UI','Microsoft YaHei',sans-serif; overflow:hidden }
    dialog[open] { display:grid; grid-template:64px 1fr / minmax(0,1fr) clamp(220px,30vw,310px) }
    dialog::backdrop { background:#030915bb }
    header { grid-column:1/-1; display:flex; align-items:center; gap:14px; padding:0 20px;
      background:#131e31; border-bottom:1px solid #2d3d52; font-size:19px; font-weight:650 }
    header span { color:#ffaf57; font:700 11px 'Segoe UI',sans-serif; letter-spacing:3px }
    button { display:flex; align-items:center; color:inherit; background:none; border:0; padding:0;
      cursor:pointer; font:inherit; text-align:start }
    button:focus-visible { outline:2px solid #88ecff; outline-offset:-3px }
    header button { margin-left:auto; font-size:26px; padding:4px 10px; border-radius:6px }
    aside { overflow:auto; border-left:1px solid #30415a; padding:8px; scrollbar-width:thin; scrollbar-color:#46546a #121c30 }
    aside button { gap:16px; width:100%; padding:11px; min-height:60px; border-radius:6px }
    small { display:block; margin-top:3px; color:#abbacf; font-size:12px }
    button:hover { background:#ffffff0b }
    b { font:italic 19px Georgia,serif; color:#a1b0c6 }
    button[aria-pressed=true] { background:#ff97311c; color:#ffe6be; box-shadow:inset 3px 0 #ff932d }
    button[aria-pressed=true] b, output { color:#ffb259 }
    section { display:grid; grid-template-rows:1fr auto; min-width:0; min-height:0;
      background:radial-gradient(ellipse at 50% 45%,#1c3452,#0b1322 72%) }
    main { position:relative; overflow:hidden; isolation:isolate }
    main::before { content:""; position:absolute; width:55%; aspect-ratio:1; border:1px solid #9bc2d529;
      border-radius:50%; left:50%; top:50%; transform:translate(-50%,-50%);
      box-shadow:0 0 0 6px #101a2d,0 0 0 7px #87dfff16,0 0 0 39px #101a2d5c,0 0 0 40px #9bc2d513 }
    footer { display:flex; align-items:center; gap:18px; justify-content:space-between; padding:18px 26px 24px }
    output { font:700 clamp(19px,2.8vw,34px) Georgia,'KaiTi',serif }
    footer button { flex-shrink:0; border:1px solid #eda858; padding:9px 15px; color:#ffbf72; border-radius:6px }
    @media (max-width:640px) {
      dialog[open] { grid-template:52px 1fr 31% / 100% }
      header span { display:none }
      aside { border:0; border-top:1px solid #30415a }
      footer { padding:10px }
    }`
  document.head.append(sheet)
  dialog.innerHTML = '<header><span>N I N D Ō</span>' + title + '<button type="button">×</button></header>' +
    '<section><main></main><footer><div><output></output><small></small></div><button type="button"></button></footer></section><aside></aside>'
  dialog.setAttribute('aria-label', title)
  document.body.append(dialog)
  const close = dialog.querySelector('button')
  const host = dialog.querySelector('main')
  const list = dialog.querySelector('aside')
  const replay = dialog.querySelector<HTMLButtonElement>('footer button')
  const label = dialog.querySelector('output')
  const actionText = dialog.querySelector('footer small')
  if (!close || !host || !list || !replay || !label || !actionText) return
  close.setAttribute('aria-label', zh ? '关闭' : 'Close')
  close.onclick = () => dialog.close()
  dialog.onclose = () => api.send('close')
  replay.textContent = zh ? '↻  重播' : '↻  Replay'
  const fx = stage(host, true)
  let release = 0
  let selected = 0
  const buttons = moves.map(([, name, gesture, english, action], i) => {
    const button = document.createElement('button')
    button.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b><span>' + (zh ? name : english) +
      '<small>' + (zh ? gesture : action) + '</small></span>'
    button.onclick = () => play(i)
    list.append(button)
    return button
  })
  const play = (i: number) => {
    clearTimeout(release)
    fx.clear()
    selected = i
    const [move, name, gesture, english, action] = moves[i]
    label.textContent = zh ? name : english
    actionText.textContent = zh ? gesture : action
    buttons.forEach((btn, index) => btn.setAttribute('aria-pressed', String(i === index)))
    const center = { x: host.clientWidth / 2, y: host.clientHeight / 2 }
    const radius = Math.min(center.x, center.y) * 0.86
    fx.play(move, center, { spin: i === 1 ? -1 : 1, slot: api.slot, radius: radius * 90 / timings[move][1] })
    if (move === 'charge') release = window.setTimeout(() => {
      fx.stop('charge')
      fx.play('release', center)
    }, 1460)
  }
  replay.onclick = () => play(selected)
  dialog.showModal()
  play(0)
}
