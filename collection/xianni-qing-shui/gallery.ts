import { api, reduced, resize, surface } from './api'
import { arts, type Art } from './arts'
import { draw } from './effects'

const css = `
* { box-sizing:border-box }
dialog {
  width:100%; height:100%; max-height:none; max-width:none; margin:0; padding:0;
  display:grid; grid-template-columns:clamp(205px,27vw,283px) minmax(0,1fr);
  background:#f7fbfe; color:#162f48; border:0; font:14px system-ui,sans-serif
}
aside { min-width:0; background:#eaf3fa; border-right:1px solid #c3daea; display:flex; flex-direction:column; min-height:0 }
header { display:flex; align-items:center; gap:12px; margin:22px 16px; font:400 24px Qingshui,KaiTi,serif }
header span { width:33px; height:36px; background:var(--crest) center/contain no-repeat }
nav { padding:0 10px 14px; overflow:auto; scrollbar-width:thin; scrollbar-color:#8badc5 transparent }
button { font:inherit; background:transparent; color:inherit; cursor:pointer; border:1px solid transparent; border-radius:4px }
button:hover { background:#d6e9f7 }
button:focus-visible { outline:2px solid #14527c; outline-offset:-2px }
nav button { display:grid; grid-template-columns:30px 1fr; text-align:left; gap:2px 7px; padding:10px 8px; width:100% }
nav button[aria-pressed=true] { color:#0e4266; background:#fff; border-color:#bfdae4; box-shadow:inset 3px 0 #126083 }
nav i { grid-row:span 2; font:italic 18px Georgia; color:#a03c34; align-self:center; text-align:center }
nav b { font:400 17px Qingshui,KaiTi,serif }
nav small, p { color:#415d73 }
main { display:grid; grid-template-rows:auto minmax(0,1fr) auto; text-align:center; min-width:0;
  background:linear-gradient(#fcfeff 60%,#f9fcffdc 84%,#f9fcff9e),var(--mountains) right bottom/100% auto no-repeat; background-color:#fcfeff }
h1 { font:400 clamp(24px,4.1vw,42px) Qingshui,KaiTi,serif; color:#133d60; letter-spacing:.06em; margin:24px 10px 6px }
p { margin:0; letter-spacing:.07em }
section { min-height:0; overflow:hidden; position:relative;
  mask-image:linear-gradient(transparent,#000 7% 93%,transparent) }
footer { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:10px; padding:12px 10px 20px }
footer button { padding:7px 19px; border-color:#83a6bc; color:#16466a; background:#f4fbff }
footer button:first-of-type { color:#fff; border-color:#165077; background:#175e83 }
footer input { width:80%; margin:0 10% 10px; accent-color:#165779; height:5px; cursor:pointer }
@media (max-width:580px) {
  dialog { grid-template-columns:1fr; grid-template-rows:minmax(0,1fr) 84px }
  aside { grid-row:2 }
  header { display:none }
  nav { display:flex; overflow-x:auto; padding:5px }
  nav button { min-width:165px }
  h1 { margin-top:12px }
  footer { padding:8px; gap:6px }
  footer button { padding:6px 12px }
}`

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const label = (cn: string, en: string) => zh ? cn : en
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const dialog = document.createElement('dialog')
  dialog.innerHTML = `<aside><header><span></span>${label('清水仙术', 'Qing Shui')}</header><nav></nav></aside>
    <main><div aria-live="polite"><h1></h1><p></p></div><section></section>
      <footer><input type="range" min="0" max="1000" aria-label="${label('回放进度', 'Playback position')}">
        <button>${label('重演', 'Replay')}</button><button></button><button>${label('返回', 'Back')}</button>
      </footer></main>`
  document.body.append(dialog)
  dialog.style.setProperty('--crest', 'url(' + api.media['crest.svg'] + ')')
  dialog.style.setProperty('--mountains', 'url(' + api.media['ridge.webp'] + ')')
  dialog.showModal()
  function element<K extends keyof HTMLElementTagNameMap>(tag: K) {
    const node = dialog.querySelector(tag)
    if (!node) throw new Error('Gallery element missing: ' + tag)
    return node
  }
  const nav = element('nav')
  const title = element('h1')
  const gesture = element('p')
  const area = element('section')
  const progress = element('input')
  const [replay, pause, close] = dialog.querySelectorAll('footer button')
  const pen = surface(area, 'theme-response')
  let current: Art = 'clockwise'
  let playing = false
  let elapsed = 0
  let frame = 0
  let last = 0
  const buttons = (Object.keys(arts) as Art[]).map((key, i) => {
    const { name, en, gesture, action } = arts[key]
    const button = document.createElement('button')
    button.innerHTML = `<i>${String(i + 1).padStart(2, '0')}</i><b>${label(name, en)}</b><small>${label(gesture, action)}</small>`
    button.dataset.effect = key
    button.onclick = () => choose(key)
    nav.append(button)
    return button
  })

  const duration = () => Math.max(arts[current].duration, 1480)

  function render() {
    const w = area.clientWidth
    const h = area.clientHeight
    const scale = Math.min(w, h) / 514
    const t = Math.min(.999, elapsed / duration())
    progress.value = String(Math.round(t * 1000))
    pen.clearRect(0, 0, w, h)
    pen.save()
    pen.translate(w / 2, h / 2)
    pen.scale(scale, scale)
    draw(pen, current, t)
    pen.restore()
  }

  function tick(now: number) {
    elapsed += Math.min(100, Math.max(0, now - last))
    last = now
    if (elapsed > duration() + 280) elapsed = 0
    render()
    frame = requestAnimationFrame(tick)
  }

  function play(run: boolean) {
    cancelAnimationFrame(frame)
    playing = run
    last = performance.now()
    pause.textContent = run ? label('暂停', 'Pause') : label('播放', 'Play')
    if (run) frame = requestAnimationFrame(tick)
  }

  function choose(key: Art) {
    current = key
    const art = arts[key]
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.effect === key))
    title.textContent = label(art.name, art.en)
    gesture.textContent = label(art.gesture, art.action)
    pen.canvas.dataset.response = key
    elapsed = duration() * (reduced.matches ? .44 : .08)
    render()
    play(!reduced.matches)
  }

  progress.oninput = () => {
    play(false)
    elapsed = (Number(progress.value) / 1000) * duration()
    render()
  }
  replay.addEventListener('click', () => {
    elapsed = 0
    play(true)
  })
  pause.addEventListener('click', () => play(!playing))
  close.addEventListener('click', () => api.send('close'))
  dialog.addEventListener('cancel', () => api.send('close'))
  new ResizeObserver(() => {
    resize(pen, area.clientWidth, area.clientHeight)
    render()
  }).observe(area)
  reduced.addEventListener('change', () => choose(current))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) play(false)
  })
  void document.fonts.ready.then(render)
  choose('clockwise')
}
