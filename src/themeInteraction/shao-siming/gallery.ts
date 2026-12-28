import { circleIn, type Sample } from '../pointerPath'
import { chapters, moves, type Move, type Origin, type Plugin } from './api'
import { paint } from './effects'
import { record } from './input'

const styles = `
  * { box-sizing: border-box }
  dialog {
    width: min(96vw, 1100px); max-width: 96vw; max-height: 94vh; padding: clamp(12px, 2vw, 26px);
    border: 1px solid #c3aec9; border-radius: 9px; color: #3e3353; background: #fcfbf7;
    box-shadow: 0 22px 64px #39294c36; font: 14px/1.5 system-ui, sans-serif;
    scrollbar-color: #b8a2c4 transparent
  }
  dialog::backdrop { background: #251e36a6 }
  header, footer { display: flex; align-items: center; gap: 10px }
  header { margin-bottom: 19px }
  h2 { flex: 1; margin: 0; padding-left: 46px; font: 600 clamp(17px, 2.1vw, 24px)/1.85 Georgia,'Songti SC',serif;
    background: var(--jewel) 2px center / auto 90% no-repeat; letter-spacing: .045em; color: #47265c }
  main { display: grid; grid-template-columns: minmax(0, 1fr) minmax(240px, 28%); gap: 19px }
  canvas {
    display: block; width: 100%; height: clamp(230px, 54vh, 540px); cursor: crosshair; touch-action: none;
    background: radial-gradient(ellipse at center, #fffcf0, transparent 68%),
      linear-gradient(145deg, #daeae1, #f9f8ef 44%, #ede4f1);
    border: 1px solid #dedacf; border-radius: 5px
  }
  nav {
    display: flex; flex-direction: column; overflow-y: auto; max-height: calc(clamp(230px, 54vh, 540px) + 53px);
    scrollbar-width: thin; padding-right: 6px; border-left: 1px solid #ded9e1
  }
  button { font: inherit; padding: 6px 13px; color: #543465; background: #f5f1f7; border: 1px solid #ded3e4;
    cursor: pointer; border-radius: 4px; white-space: nowrap }
  nav button { display: flex; align-items: baseline; gap: 12px; text-align: left; white-space: normal;
    background: none; border: 0; border-radius: 0; padding: 9px 11px; color: #514763 }
  nav button::before { content: attr(data-number); font: 12px Georgia; color: #966339 }
  nav button[aria-pressed=true] { background: #e0eee6; color: #0a604f; box-shadow: inset 3px 0 #13775e }
  button:is(:hover,:focus-visible) { background: #ede5f4; color: #402152 }
  footer { margin-top: 15px }
  footer button:first-child { min-width: 76px; color: white; background: #644079; border-color: #644079 }
  input { flex: 1; min-width: 20px; accent-color: #15735f; cursor: pointer }
  p { color: #645572; margin: 16px 0 0; border-top: 1px solid #e1d8e2; padding-top: 12px }
  @media(max-width:720px) {
    main { grid-template-columns: 100% }
    nav { max-height: 26vh }
    canvas { height: 38vh }
    button { padding-inline: 8px }
    footer { gap: 6px }
  }
`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const label = (cn: string, en: string) => zh ? cn : en
  const style = document.createElement('style')
  style.textContent = styles
  document.head.append(style)
  const dialog = document.createElement('dialog')
  dialog.setAttribute('aria-label', label('少司命 · 万叶飞花流', 'Shao Siming · Storm of Leaves'))
  dialog.style.setProperty('--jewel', 'url("' + api.media['assets/themes/shao-siming/diadem.svg'] + '")')
  dialog.innerHTML = `<header><h2></h2><button></button></header>
    <main><section><canvas></canvas><footer><button></button><input type="range" min="0" max="1000">
    <button></button><button></button></footer></section><nav></nav></main><p></p>`
  const element = <T extends keyof HTMLElementTagNameMap>(tag: T) => {
    const node = dialog.querySelector(tag)
    if (!node) throw new Error('Missing gallery element ' + tag)
    return node
  }
  const title = element('h2')
  const nav = element('nav')
  const canvas = element('canvas')
  const slider = element('input')
  const [close, play, speed, replay] = dialog.querySelectorAll('button')
  close.textContent = label('关闭', 'Close')
  replay.textContent = label('重播', 'Replay')
  speed.textContent = '1×'
  speed.setAttribute('aria-label', label('切换播放速度', 'Change playback speed'))
  slider.setAttribute('aria-label', label('播放进度', 'Playback position'))
  element('p').textContent = label(
    '在画面上顺时针画圈，万叶化刃。逆时针画圈，枯木生花。无需按住鼠标。',
    'Draw a circle on the canvas without pressing a button. Clockwise sends leaves flying. Counterclockwise brings a tree into bloom.'
  )
  document.body.append(dialog)
  dialog.showModal()
  const pen = canvas.getContext('2d')
  if (!pen) {
    api.send('close')
    return
  }
  const c = pen
  const path: Sample[] = []
  let move: Move = 'circle'
  let rate = 1
  let frame = 0
  let time = 0
  let start = 0
  const length = () => moves[move][0] + (move === 'charge' ? 720 : 0)

  function render() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2_100_000 / (w * h)))
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)) {
      canvas.width = w * ratio
      canvas.height = h * ratio
    }
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    c.clearRect(0, 0, w, h)
    const origin: Origin = { x: w / 2, y: h / 2 }
    if (move === 'selection') origin.rows = [[0.21 * w, 0.36 * h, 0.59 * w, 24], [0.21 * w, 0.47 * h, 0.43 * w, 24]]
    if (move === 'hover' || move === 'stroke') {
      origin.path = Array.from({ length: 44 }, (_, i) => ({
        x: (0.12 + i * 0.017) * w, y: h * (0.52 + Math.sin(i * 0.17 + time * 0.002) * 0.14)
      }))
      Object.assign(origin, origin.path.at(-1))
    }
    paint(c, move, origin, time, w, h)
    slider.value = String(Math.round(1000 * time / length()))
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    play.textContent = label('播放', 'Play')
  }
  function tick(now: number) {
    time = Math.max(0, now - start) * rate % length()
    render()
    frame = requestAnimationFrame(tick)
  }
  function resume() {
    cancelAnimationFrame(frame)
    start = performance.now() - time / rate
    play.textContent = label('暂停', 'Pause')
    frame = requestAnimationFrame(tick)
  }
  function select(key: Move) {
    move = key
    title.textContent = moves[key][zh ? 2 : 3]
    for (const b of nav.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.effect === key))
    nav.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' })
    time = 0
    resume()
  }
  for (const key of Object.keys(moves) as Move[]) {
    const button = document.createElement('button')
    button.dataset.number = String(nav.childElementCount + 1).padStart(2, '0')
    button.dataset.effect = key
    button.textContent = moves[key][zh ? 2 : 3]
    button.onclick = () => select(key)
    nav.append(button)
  }
  canvas.onpointermove = e => {
    record(path, { x: e.offsetX, y: e.offsetY, time: performance.now() })
    const loop = circleIn(path, false, 3200)
    if (loop) {
      path.length = 0
      select(loop.spin > 0 ? 'circle' : 'reverseCircle')
    }
  }
  canvas.onpointerleave = () => { path.length = 0 }
  slider.oninput = () => {
    pause()
    time = length() * Number(slider.value) / 1000
    render()
  }
  play.onclick = () => {
    if (frame) pause()
    else resume()
  }
  speed.onclick = () => {
    rate = rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1
    speed.textContent = rate + '×'
    if (frame) resume()
  }
  replay.onclick = () => select(move)
  close.onclick = () => dialog.close()
  dialog.onclose = () => {
    pause()
    api.send('close')
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  window.addEventListener('resize', render)
  select(api.slot && api.slot > 1 ? chapters[api.slot - 1] ?? 'circle' : 'circle')
}
