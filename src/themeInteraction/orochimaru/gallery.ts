import type { Plugin } from './api'
import { durations, paint, type Technique } from './techniques'

const entries: [Technique, string, string, string, string][] = [
  ['clockwise', '八岐之术', '顺时针画圈', 'Eight Branches', 'Clockwise circle'],
  ['counterclockwise', '秽土转生', '逆时针画圈', 'Reanimation', 'Counterclockwise circle'],
  ['click', '潜影蛇手', '左键', 'Hidden Shadow Snake Hands', 'Left-click'],
  ['context', '天之咒印', '右键', 'Heaven Curse Mark', 'Right-click'],
  ['release', '草薙剑', '长按左键后松开', 'Kusanagi', 'Hold and release'],
  ['middle', '三重罗生门', '中键', 'Triple Rashomon', 'Middle-click'],
  ['arrival', '蛇瞳初开', '进入文档', 'Serpent Gaze', 'Enter page'],
  ['departure', '白蛇遗蜕', '离开文档', 'Slough', 'Leave page'],
  ['hover', '白蛇游迹', '移动鼠标', 'White Snake', 'Move pointer'],
  ['stroke', '潜蛇引路', '按住左键划动', 'Hidden Serpent', 'Drag'],
  ['flick', '草薙一闪', '快速划过', 'Sword Flash', 'Flick'],
  ['wheel', '蛇行卷轴', '滚动滚轮', 'Winding Scroll', 'Scroll'],
  ['double', '潜影多蛇手', '双击', 'Many Shadow Snakes', 'Double-click'],
  ['combo', '万蛇罗之阵', '连击三次或五次', 'Gathering of Snakes', 'Triple or quintuple click'],
  ['dwell', '蛇目凝视', '悬停', 'Watchful Eye', 'Dwell'],
  ['save', '封缄', '保存文档', 'Sealed Scroll', 'Save']
]

const style = `
  :root {color-scheme:dark;font:14px system-ui,"Microsoft YaHei",sans-serif}
  dialog {box-sizing:border-box;inset:0;padding:0;max-width:none;max-height:none;width:100%;height:100%;
    background:#110e1b;color:#f6efe1;border:1px solid #635273;border-radius:9px}
  dialog[open] {display:grid;grid-template-columns:clamp(192px,26vw,300px) minmax(0,1fr);
    grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"header header" "nav stage" "nav footer"}
  header {grid-area:header;display:flex;align-items:center;gap:12px;padding:16px 24px;border-bottom:1px solid #443351}
  header b {letter-spacing:0.16em;font: bold 22px KaiTi,serif}
  header span {font-size:12px;letter-spacing:0.18em;color:#c6a4ee}
  header i {display:block;width:14px;height:22px;border:solid 1px #fdcb7a;border-radius:80% 10%;
    transform:rotate(35deg);background:radial-gradient(ellipse 11% 50%,#21102e 80%,#ffcd70 94%)}
  nav {grid-area:nav;padding:10px 8px;overflow:auto;outline:none;border-right:1px solid #473356;scrollbar-width:thin;scrollbar-color:#58446e transparent}
  button {font:inherit;cursor:pointer;text-align:left;border:0;border-radius:4px;background:none;color:#d4c8df}
  nav button {display:grid;grid-template-columns:30px 1fr;text-align:left;align-items:center;width:100%;gap:3px;padding:9px 12px}
  nav small {grid-row:span 2;color:#d4aa70;font:13px Georgia,serif;letter-spacing:1px}
  nav span {color:#ac9bbe;font-size:12px}
  nav b {font-weight:600}
  button:hover {background:#2b203c}
  button:focus-visible {outline:2px solid #ffdaa1;outline-offset:-2px}
  button[aria-pressed=true] {background:linear-gradient(90deg,#493261,#211827);color:#fff5df;box-shadow:inset 2px 0 #f2c67d}
  button[aria-pressed=true] span {color:#e1c6ff}
  main {grid-area:stage;min-height:0;position:relative;background:radial-gradient(ellipse,#362249 0,#1b1229 53%,#100e18 100%)}
  canvas {position:absolute;width:100%;height:100%;inset:0}
  footer {grid-area:footer;display:flex;align-items:center;gap:12px;padding:16px 22px;border-top:1px solid #493854}
  footer strong {margin-right:auto;color:#f3d9a7;font:600 19px KaiTi,serif;letter-spacing:0.07em}
  footer button {padding:7px 14px;border:1px solid #67527a;white-space:nowrap}
  footer button:last-child {background:#e8d4fa;color:#231334}
  @media(max-width:640px) {
    dialog[open] {grid-template-areas:"header" "stage" "footer" "nav";grid-template-columns:1fr;grid-template-rows:auto 1fr auto 92px}
    nav {display:flex;border-top:1px solid #493854;gap:8px}
    nav button {flex:0 0 auto;width:auto;padding:7px 13px}
    footer {padding:10px 14px;gap:7px}
    footer strong {font-size:15px}
    footer button {padding:6px 8px}
    header {padding:10px 16px}
    header span {display:none}
  }
`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const sheet = document.createElement('style')
  sheet.textContent = style
  document.head.append(sheet)
  const panel = document.createElement('dialog')
  const title = zh ? '禁术手札' : 'Forbidden techniques'
  panel.setAttribute('aria-label', title)
  panel.innerHTML = `<header><i></i><b>${title}</b><span>OROCHIMARU</span></header>
    <nav></nav><main><canvas></canvas></main>
    <footer><strong></strong><button></button><button>${zh ? '重新结印' : 'Replay'}</button></footer>`
  document.body.append(panel)
  const nav = panel.querySelector('nav')
  const caption = panel.querySelector('strong')
  const [pause, replay] = panel.querySelectorAll('footer button')
  const canvas = panel.querySelector('canvas')
  const c = canvas?.getContext('2d')
  if (!nav || !caption || !canvas || !c) {
    api.send('close')
    return
  }
  const buttons = entries.map(([, cn, gesture, en, trigger], index) => {
    const button = document.createElement('button')
    button.innerHTML = `<small>${String(index + 1).padStart(2, '0')}</small>
      <b>${zh ? cn : en}</b><span>${zh ? gesture : trigger}</span>`
    button.addEventListener('click', () => start(index))
    nav.append(button)
    return button
  })
  let current = 0
  let frame = 0
  let elapsed = 0
  let previous = 0
  let paused = false

  const render = () => {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return
    const ratio = Math.min(2, devicePixelRatio, Math.sqrt(2100000 / (width * height)))
    if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
      canvas.width = width * ratio
      canvas.height = height * ratio
    }
    const effect = entries[current][0]
    const charge = effect === 'release' ? durations.charge : 0
    const duration = durations[effect] + charge
    const t = elapsed % (duration + 310)
    const scale = Math.min(width / 585, height / 470)
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    c.clearRect(0, 0, width, height)
    c.translate(width / 2, height / 2)
    c.scale(scale, scale)
    if (t < charge) paint(c, 'charge', t / charge)
    else if (t < duration) {
      if (effect === 'release') c.translate(-51, 0)
      paint(c, effect, (t - charge) / durations[effect], { angle: -0.34 })
    }
  }

  function tick(now: number) {
    elapsed += Math.max(0, now - previous)
    previous = now
    render()
    frame = requestAnimationFrame(tick)
  }
  function playback(still: boolean) {
    cancelAnimationFrame(frame)
    paused = still
    pause.textContent = paused ? (zh ? '继续' : 'Play') : (zh ? '暂停' : 'Pause')
    previous = performance.now()
    render()
    if (!paused) frame = requestAnimationFrame(tick)
  }
  const start = (index: number, autoplay = true) => {
    current = index
    const [effect, cn, , en] = entries[index]
    const reduced = !autoplay && matchMedia('(prefers-reduced-motion: reduce)').matches
    elapsed = reduced ? durations[effect] * 0.5 : 0
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)))
    caption.textContent = zh ? cn : en
    playback(reduced)
  }
  pause.addEventListener('click', () => playback(!paused))
  replay.addEventListener('click', () => start(current))
  panel.addEventListener('close', () => {
    cancelAnimationFrame(frame)
    api.send('close')
  })
  window.addEventListener('resize', render)
  panel.showModal()
  start(0, false)
}
