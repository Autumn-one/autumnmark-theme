import { api, reduced, resize, surface } from './api'
import { clip } from './art'
import { draw, skills, type Skill } from './effects'

const styles = `
* {box-sizing:border-box}
body {font:14px system-ui, "Microsoft Yahei", sans-serif;color:#19385a}
#gallery {--ink:#95233e;--serif:STKaiti,KaiTi,"Noto Serif CJK SC",serif;background:#f8fbff;border-radius:11px;position:absolute;inset:0;display:grid;grid-template-rows:clamp(80px,16vh,134px) 1fr;overflow:hidden}
header {background:linear-gradient(90deg,#f5faff 30%,#f5faff99 42%,transparent 68%),var(--panorama) right 31% / 70% auto no-repeat #ebf4fd;display:flex;align-items:center;gap:16px;padding:0 3%;box-shadow:inset 0 -1px #7fa1c950}
header span {writing-mode:vertical-rl;background:var(--ink);color:#fff7de;padding:6px 4px;letter-spacing:3px;border:3px double #fff2d3;border-radius:4px;font:600 18px var(--serif)}
h1 {margin:0;font:600 clamp(22px,3.6vw,40px) var(--serif);letter-spacing:.065em}
main {display:grid;grid-template-columns:clamp(185px,22vw,266px) minmax(0,1fr);min-height:0;min-width:0}
button {font:inherit;border:0;background:transparent;color:inherit;cursor:pointer;border-radius:5px}
button:focus-visible,input:focus-visible {outline:2px solid #9f243c;outline-offset:2px}
nav {overflow:auto;scrollbar-width:thin;scrollbar-color:#b8cde2 transparent;background:white;padding:10px;box-shadow:inset -1px 0 #b0cbe055}
nav button {display:flex;width:100%;align-items:center;gap:10px;text-align:left;padding:10px 12px}
nav b {font-size:15px;font-weight:550}
small {display:block;font:12px/1.6 system-ui;color:#506481}
nav span {font:italic 14px Georgia;color:#947648}
nav button:hover:not([aria-pressed=true]),footer button:hover {background:#e2eff9}
nav [aria-pressed=true] {background:#f9ebed;color:var(--ink);box-shadow:inset 3px 0}
section {min-width:0;display:grid;grid-template-rows:1fr auto}
article {position:relative;text-align:center;overflow:hidden;background:radial-gradient(ellipse at 50% 46%,#fff,#edf7ff 52%,#dce9f7 96%)}
article::before,article::after {content:'';position:absolute;inset:0;pointer-events:none}
article::before {background:var(--snow) left bottom/250% auto no-repeat;mask-image:linear-gradient(transparent 55%,#000);opacity:.6}
article::after {inset:11px;border:1px solid #c7a87280}
h2 {position:absolute;top:3.6%;left:0;right:0;margin:0;font:600 clamp(16px,min(3vw,4vh),32px) var(--serif);letter-spacing:.08em;z-index:1;text-shadow:0 1px 6px #fff}
article canvas {mask-image:linear-gradient(transparent 17%,#000 23%,#000 97%,transparent)}
h2 small {letter-spacing:.03em;font-size:13px;margin-top:4px}
footer {display:flex;align-items:center;padding:12px 16px;gap:9px;border-top:1px solid #d1dfed;background:#fff}
footer button {min-width:64px;padding:8px 12px;border:1px solid #c9dcec}
footer button:first-child {color:white;background:var(--ink);border-color:var(--ink)}
input {flex:1;min-width:32px;accent-color:var(--ink);cursor:pointer}
output {font:13px ui-monospace,monospace;color:#65778b}
@media(max-width:640px){
  main {display:flex;flex-direction:column}
  nav {display:flex;flex:none;gap:6px;padding:6px;max-width:100%}
  nav button {flex:none;width:auto;padding:6px 11px;white-space:nowrap}
  nav span,nav small,output {display:none}
  section {flex:1;min-height:0}
  footer {padding:6px;gap:6px}
  header {gap:9px;background-size:100% 100%,cover;background-position:center,68% 27%}
  footer button {padding:6px;min-width:48px}
}
@media(max-height:440px){header{display:none} #gallery{grid-template-rows:1fr}}

`

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const label = (cn: string, en: string) => zh ? cn : en
  const style = document.createElement('style')
  style.textContent = styles
  document.head.append(style)
  const root = document.getElementById('gallery') ?? document.body
  root.style.setProperty('--panorama', 'url("' + api.media['snow.webp'] + '")')
  root.style.setProperty('--snow', 'url("' + api.media['lake.webp'] + '")')
  function append<K extends keyof HTMLElementTagNameMap>(parent: HTMLElement, tag: K, text?: string) {
    const el = document.createElement(tag)
    if (text) el.textContent = text
    parent.append(el)
    return el
  }
  const header = append(root, 'header')
  append(header, 'span', '红蝶')
  append(header, 'h1', label('雪域绝情', 'Hong Die'))
  const main = append(root, 'main')
  const nav = append(main, 'nav')
  nav.setAttribute('aria-label', label('交互特效', 'Effects'))
  const section = append(main, 'section')
  const stage = append(section, 'article')
  const title = append(stage, 'h2')
  const c = surface(stage)
  const controls = append(section, 'footer')
  const toggle = append(controls, 'button')
  const track = append(controls, 'input')
  track.setAttribute('aria-label', label('特效进度', 'Effect time'))
  track.type = 'range'
  track.min = '0'
  track.step = '1'
  const clock = append(controls, 'output')
  const replay = append(controls, 'button', label('重播', 'Replay'))
  const close = append(controls, 'button', label('关闭', 'Close'))
  const buttons = new Map<Skill, HTMLButtonElement>()
  let kind: Skill = api.slot === 4 ? 'counterclockwise' : 'clockwise'
  let pending = 0
  let start = 0
  let time = 0
  let playing = false

  function paint() {
    const w = stage.clientWidth
    const h = stage.clientHeight
    const t = clip(time / skills[kind][4])
    const r = Math.min(w * .31, h * .35) * (.68 + .32 * skills[kind][5] / 260)
    c.clearRect(0, 0, w, h)
    draw(c, { x: w / 2, y: h * .58, kind, radius: r, angle: kind === 'flick' ? -.31 : 0, start }, t)
    track.value = String(Math.round(time))
    clock.textContent = (time / 1000).toFixed(2) + ' s'
  }

  function setPlaying(on: boolean) {
    playing = on
    cancelAnimationFrame(pending)
    toggle.textContent = on ? label('暂停', 'Pause') : label('播放', 'Play')
    if (on) {
      start = performance.now() - time
      pending = requestAnimationFrame(tick)
    }
  }

  function tick(now: number) {
    time = Math.max(0, now - start) % skills[kind][4]
    paint()
    pending = requestAnimationFrame(tick)
  }

  function select(key: Skill, autoplay: boolean) {
    kind = key
    c.canvas.dataset.effect = kind
    for (const [name, button] of buttons) button.setAttribute('aria-pressed', String(name === kind))
    const [cn, action, en, trigger, duration] = skills[kind]
    title.textContent = label(cn, en)
    append(title, 'small', label(action, trigger))
    track.max = String(duration)
    time = autoplay ? 0 : duration * .52
    setPlaying(autoplay)
    paint()
  }

  for (const key of Object.keys(skills) as Skill[]) {
    const [cn, action, en, trigger] = skills[key]
    const button = append(nav, 'button')
    button.dataset.effect = key
    append(button, 'span', String(buttons.size + 1).padStart(2, '0'))
    const name = append(button, 'b', label(cn, en))
    append(name, 'small', label(action, trigger))
    button.onclick = () => select(key, !reduced.matches)
    buttons.set(key, button)
  }

  toggle.onclick = () => setPlaying(!playing)
  track.oninput = () => {
    setPlaying(false)
    time = Number(track.value)
    paint()
  }
  replay.onclick = () => select(kind, true)
  close.onclick = () => api.send('close')
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') api.send('close')
  })
  const observer = new ResizeObserver(() => {
    resize(c, stage.clientWidth, stage.clientHeight)
    paint()
  })
  observer.observe(stage)
  select(kind, !reduced.matches)
  buttons.get(kind)?.focus()
}
