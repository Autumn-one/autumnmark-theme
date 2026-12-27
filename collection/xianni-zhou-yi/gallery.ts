import { api, reduced, size, surface } from './api'
import { draw, durations, type Effect } from './effects'

const moves: [Effect, string, string, string, string][] = [
  ['clockwise', '四剑归一', '顺时针画圈', 'Four into One', 'Circle clockwise'],
  ['counterclockwise', '痴情护灵', '逆时针画圈', 'Devotion', 'Circle counterclockwise'],
  ['click', '一剑分雨', '左键点击', 'Part the Rain', 'Click'],
  ['context', '宝塔藏霜', '右键点击', 'Tower of Frost', 'Right-click'],
  ['charge', '燃烧元神', '按住左键', 'Soulfire', 'Hold the left button'],
  ['release', '一念问鼎', '蓄力后松开', 'Ascension', 'Release after holding'],
  ['middle', '本命剑气', '中键点击', 'Soul Blade', 'Middle-click'],
  ['double', '剑意交锋', '双击', 'Crossing Blades', 'Double-click'],
  ['combo', '五行剑阵', '连续三击', 'Five Elements', 'Triple-click'],
  ['hover', '游剑留痕', '移动鼠标', 'Silver Trace', 'Move pointer'],
  ['stroke', '赤练引剑', '按住拖动', 'Scarlet Thread', 'Drag'],
  ['wheel', '剑雨倾天', '上下滚动', 'Sword Rain', 'Scroll up or down'],
  ['flick', '追天一线', '快速甩动', 'Pursuit', 'Flick'],
  ['dwell', '问鼎之晶', '悬停', 'Ascension Crystal', 'Dwell'],
  ['arrival', '雨界开门', '进入文档', 'Rain Gate', 'Enter a document'],
  ['departure', '残魂归剑', '离开文档', 'Soul’s Return', 'Leave a document'],
  ['selection', '仙气封简', '选择文字', 'Seal the Scroll', 'Select text'],
  ['save', '剑心入简', '保存文档', 'Quiet Crystal', 'Save a document'],
  ['reward', '碎晶流光', '完成任务或写满千字', 'Crystal Bloom', 'Task or milestone'],
]

const css = `
*{box-sizing:border-box}
dialog{width:100%;height:100%;max-width:none;max-height:none;border:none;margin:0;padding:0;color:#d7ebeb;
  background:#07141c;display:grid;grid-template-columns:clamp(210px,25vw,300px) minmax(0,1fr);font:14px system-ui,sans-serif}
header{display:flex;align-items:center;gap:12px;margin:12px 0 18px}
header span{padding:3px 6px;font:bold 14px KaiTi,serif;background:#903733;color:#ffe6c2;border:1px solid #db987c}
header strong,h1{font:600 24px KaiTi,'STKaiti',serif;letter-spacing:.06em;color:#ffebcd}
aside{background:#0e202a;border-right:1px solid #c7f6f61f;padding:12px 14px;min-height:0;display:flex;flex-direction:column}
nav{overflow:auto;scrollbar-width:thin;scrollbar-color:#39575c transparent;padding-right:4px}
button{font:inherit;color:inherit;cursor:pointer;padding:10px 14px;border:1px solid transparent;border-radius:4px;background:transparent}
button:hover{background:#2a444966}
button:focus-visible{outline:2px solid #f7c685;outline-offset:-3px}
nav button{display:grid;grid-template-columns:26px 1fr;gap:3px 7px;text-align:left;width:100%}
nav b{font-size:15px;font-weight:550}
nav i{grid-row:span 2;align-self:center;font:16px Georgia;color:#ceaa7a}
nav small,main p{color:#9bb8c3}
button[aria-pressed=true]{background:linear-gradient(100deg,#17474a,#102730);border-color:#4a97955e;color:#96fff1}
main{position:relative;display:grid;grid-template-rows:auto minmax(0,1fr) auto;text-align:center;min-width:0;
  background:radial-gradient(ellipse at 50% 50%,#13343c 0,#0a1d27 48%,#06131c 80%)}
h1{margin:26px 45px 6px;font-size:clamp(24px,4vw,39px)}
main p{margin:0;letter-spacing:.1em}
section{position:relative;overflow:hidden;min-height:0}
footer{padding:18px 8px 24px;display:flex;gap:10px;justify-content:center;align-items:center;position:relative}
footer button{border-color:#598781;color:#bbf1e7;background:#122c35}
footer button:first-of-type{border-color:#bb956e;color:#ffdaab;background:#292727}
footer div{position:absolute;top:0;width:68%;height:2px;background:#213740}
footer i{display:block;width:100%;height:100%;background:#ecc184;transform-origin:left}
@media (max-width:560px){
  dialog{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) 102px}
  aside{grid-row:2;padding:6px}
  header{display:none}
  nav{display:flex;gap:5px;overflow-x:auto}
  nav button{min-width:152px;padding:6px}
  h1{font-size:22px;margin-top:14px}
  footer{padding-block:10px}
}`

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const label = (cn: string, en: string) => zh ? cn : en
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const dialog = document.createElement('dialog')
  dialog.innerHTML = `<aside><header><span>周佚</span><strong>${label('雨之剑谱', 'Rain Sword')}</strong></header><nav></nav></aside>
    <main><div aria-live="polite"><h1></h1><p></p></div><section></section>
      <footer><div><i></i></div><button>${label('重演', 'Replay')}</button><button></button>
        <button>${label('返回', 'Back')}</button></footer></main>`
  document.body.append(dialog)
  dialog.showModal()
  function element(selector: string) {
    const node = dialog.querySelector<HTMLElement>(selector)
    if (!node) throw new Error('Missing gallery element ' + selector)
    return node
  }
  const nav = element('nav')
  const area = element('section')
  const progress = element('footer i')
  const title = element('h1')
  const hint = element('p')
  const [replay, pause, close] = dialog.querySelectorAll('footer button')
  const pen = surface(area, 'theme-response')
  const buttons = moves.map(([effect, name, gesture, en, gestureEn], i) => {
    const button = document.createElement('button')
    button.innerHTML = `<i>${String(i + 1).padStart(2, '0')}</i><b>${label(name, en)}</b><small>${label(gesture, gestureEn)}</small>`
    button.dataset.effect = effect
    button.onclick = () => choose(i)
    nav.append(button)
    return button
  })

  let index = 0
  let frame = 0
  let elapsed = 0
  let last = 0
  let playing = false

  function render() {
    const w = area.clientWidth
    const h = area.clientHeight
    const kind = moves[index][0]
    const duration = Math.max(1450, durations[kind])
    const t = Math.min(1, elapsed / duration)
    const scale = Math.min(w, h) / 465
    pen.clearRect(0, 0, w, h)
    pen.save()
    pen.translate(w / 2, h / 2)
    pen.scale(scale, scale)
    draw(pen, kind, t, { power: t, angle: kind === 'wheel' ? 1 : -.42 })
    pen.restore()
    progress.style.transform = 'scaleX(' + t + ')'
    pen.canvas.dataset.response = kind
  }
  function tick(now: number) {
    const duration = Math.max(1450, durations[moves[index][0]])
    elapsed += Math.max(0, now - last)
    last = now
    if (elapsed > duration + 350) elapsed = 0
    render()
    frame = requestAnimationFrame(tick)
  }
  function play(value: boolean) {
    cancelAnimationFrame(frame)
    playing = value
    last = performance.now()
    pause.textContent = playing ? label('暂停', 'Pause') : label('播放', 'Play')
    if (playing) frame = requestAnimationFrame(tick)
  }
  function choose(next: number) {
    index = next
    const [kind, name, gesture, en, gestureEn] = moves[index]
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.effect === kind))
    title.textContent = label(name, en)
    hint.textContent = label(gesture, gestureEn)
    elapsed = Math.max(1450, durations[kind]) * (reduced.matches ? .4 : .1)
    render()
    play(!reduced.matches)
  }
  function fit() {
    size(pen, area.clientWidth, area.clientHeight)
    render()
  }
  replay.addEventListener('click', () => {
    elapsed = 0
    play(true)
  })
  pause.addEventListener('click', () => play(!playing))
  close.addEventListener('click', () => api.send('close'))
  dialog.addEventListener('cancel', () => api.send('close'))
  new ResizeObserver(fit).observe(area)
  fit()
  choose(0)
}
