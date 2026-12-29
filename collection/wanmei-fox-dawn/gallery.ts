import { api, reduced, size, surface, type Pen } from './api'
import { clamp, turn } from './ink'
import { chapters, duration, paint, type Spell } from './spells'
import { trace, underline } from './stage'

type Demo = Spell | 'hover' | 'stroke' | 'selection'
type Art = [string, Demo, string, string, string, string]
const effects: Art[] = [
  ['clockwise', 'cut', '截天一线', '顺时针画圈', 'Heaven Severing', 'Circle clockwise'],
  ['counterclockwise', 'nineTails', '九尾幻境', '逆时针画圈', 'Nine Tails', 'Circle counterclockwise'],
  ['click', 'touch', '镇神珠', '单击', 'Spirit Pearl', 'Click'],
  ['context', 'mirrors', '一念双身', '右键单击', 'Mirror Doubles', 'Right-click'],
  ['middle', 'realm', '神魔战域', '中键单击', 'Battle Realm', 'Middle-click'],
  ['charge', 'gather', '聚灵入珠', '按住左键', 'Gather Light', 'Hold left button'],
  ['release', 'release', '一珠九化', '蓄力后松开', 'Ninefold Burst', 'Release after holding'],
  ['hover', 'hover', '绯纱曳光', '移动鼠标', 'Rose Silk', 'Move pointer'],
  ['stroke', 'stroke', '紫绫引路', '空白处拖动', 'Iris Silk', 'Drag in open space'],
  ['flick', 'drift', '拂袖飞花', '快速甩动', 'Windblown Petals', 'Flick'],
  ['wheel', 'drift', '逐风落英', '滚动文档', 'Blossom Drift', 'Scroll'],
  ['arrival', 'wink', '探头一笑', '移入编辑区', 'Peekaboo', 'Enter editor'],
  ['departure', 'returnToPearl', '灵身归隐', '移出编辑区', 'Vanishing Act', 'Leave editor'],
  ['document-enter', 'awaken', '神树初醒', '进入文档', 'The Tree Awakens', 'Open document'],
  ['document-leave', 'returnToPearl', '万象归珠', '离开文档', 'Home to the Pearl', 'Switch documents'],
  ['double', 'wink', '天狐回眸', '双击', 'A Backward Glance', 'Double-click'],
  ['combo', 'release', '九华齐绽', '连续点击五次', 'Ninefold Bloom', 'Click five times'],
  ['dwell', 'wink', '狐面凝望', '停留两秒', 'Watchful Fox', 'Rest pointer'],
  ['selection', 'selection', '金缕织字', '选择文字', 'Golden Thread', 'Select text'],
  ['all', 'nineTails', '九尾揽卷', '全选文档', 'Enfold the Scroll', 'Select all'],
  ['save', 'brand', '截天留印', '保存文档', 'Fox Seal', 'Save document'],
  ['task', 'brand', '灵契已成', '勾选任务', 'A Promise Kept', 'Check a task'],
  ['scene', chapters[0], '镇神初见', '点击第一卷题图', 'The Spirit Pearl', 'Click cover 1'],
  ['scene', chapters[1], '天狐灵身', '点击第二卷题图', 'The Fox Double', 'Click cover 2'],
  ['scene', chapters[2], '截天一线', '点击第三卷题图', 'A Thread of Fate', 'Click cover 3'],
  ['scene', chapters[3], '神魔战域', '点击第四卷题图', 'The Battle Realm', 'Click cover 4'],
  ['scene', chapters[4], '神树重逢', '点击第五卷题图', 'Beneath the Tree', 'Click cover 5']
]

const css = `
  * { box-sizing: border-box }
  dialog {
    --serif: 'STKaiti', KaiTi, 'Songti SC', Georgia, serif;
    display: grid; grid-template-columns: clamp(195px,22vw,270px) minmax(0,1fr);
    grid-template-rows: auto minmax(0,1fr) auto;
    position: fixed; inset: 0; padding: 0; margin: 0; border: 1px solid #e8cdd3; border-radius: 12px;
    width: 100%; height: 100%; max-width: none; max-height: none; overflow: hidden;
    color: #4e283d; background: #fffaf8; font: 14px/1.45 system-ui,sans-serif;
  }
  header { grid-column: 1/-1; display: flex; align-items: center; padding: 13px 42px 13px 22px;
    gap: 12px; background: linear-gradient(90deg,#fff9f2,#f7dce4 74%,#f1e6fa); border-bottom: 1px solid #e1c1bb }
  header img { width: 34px }
  header strong { font: 700 21px var(--serif); letter-spacing: .08em; color: #802247 }
  header span { color: #995a52; padding-left: 14px; border-left: 1px solid #c79284 }
  nav { grid-row: 2/-1; overflow-y: auto; min-height: 0; scrollbar-width: thin;
    scrollbar-color: #dfbcc6 transparent; border-right: 1px solid #e8cdd3; padding-block: 6px }
  button { font: inherit; color: inherit; border: 0; background: transparent; cursor: pointer; padding: 7px 12px }
  button:hover { background: #f7e6ee }
  button:focus-visible { outline: 2px solid #a33562; outline-offset: -3px }
  nav button { display: grid; width: 100%; grid-template-columns: 2.25em auto; align-items: center; text-align: left; padding: 10px 13px; gap: 3px }
  nav span { grid-row: 1/3; color: #a76636; font: italic 16px Georgia,serif }
  nav b { font: bold 17px var(--serif) }
  nav small { color: #825769 }
  nav button[aria-pressed=true] { color: #942054; background: linear-gradient(90deg,#fbdce6,#fff1e1); box-shadow: inset 3px 0 #ad305d }
  section { position: relative; isolation: isolate; text-align: center; background: #fff9f1; overflow: hidden }
  section::before { position: absolute; inset: 0; content: ''; z-index: -1; opacity: .5;
    background: linear-gradient(#fffcfaad,#fff8f599 65%,transparent),var(--sky) 0 67% / 225% auto no-repeat }
  h1 { color: #822648; font: 700 clamp(22px,4vw,42px)/1.2 var(--serif); letter-spacing: .08em; margin: 4vh 10px 4px }
  p { color: #7a4255; margin: 0; text-shadow: 0 1px 3px white }
  figure { position: absolute; inset: max(17%,80px) 0 0; margin: 0 }
  footer { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; padding: 12px 16px; border-top: 1px solid #e8cdd3 }
  footer button { border: 1px solid #e4c2c8; border-radius: 5px }
  footer button:first-child { min-width: 68px; background: #9e2b56; color: white }
  output { font: 13px ui-monospace, monospace }
  input { flex: 1; min-width: 55px; accent-color: #a62a59 }
  @media (max-width: 700px) {
    dialog { grid-template-columns: 1fr; grid-template-rows: auto auto 1fr auto }
    header { padding: 6px 36px 6px 12px }
    header strong { font-size: 16px }
    header span { display: none }
    nav { grid-row: 2; display: flex; padding: 0; overflow: auto; border-bottom: 1px solid #e8cdd3 }
    nav button { min-width: 158px; padding: 6px }
    h1 { margin-top: 12px }
    footer { padding: 7px; gap: 6px }
    footer input { flex: auto; order: -1; width: 100% }
  }
`

function preview(c: Pen, art: Art, t: number) {
  const [kind, spell] = art
  const w = c.canvas.clientWidth
  const h = c.canvas.clientHeight
  const r = Math.min(w * .375, h * .41)
  c.clearRect(0, 0, w, h)
  c.canvas.dataset.response = kind
  c.canvas.dataset.technique = spell
  if (spell === 'selection') {
    c.font = '18px KaiTi, serif'
    c.fillStyle = '#672344'
    c.textAlign = 'center'
    const text = api.locale.startsWith('zh') ? '天狐绯曦　截天一线' : 'A Thread of Fate'
    c.fillText(text, w / 2, h / 2)
    const width = c.measureText(text).width
    underline(c, [[(w - width) / 2, h / 2 - 11, width * t, 20]])
  } else if (spell === 'hover' || spell === 'stroke') {
    const samples = Array.from({ length: 42 }, (_, i) => {
      const a = (t - (41 - i) / 145) * turn
      return { x: w / 2 - r * Math.cos(a), y: h / 2 + r * .45 * Math.sin(2 * a), time: i * 8 }
    })
    trace(c, samples, 328, 335, spell === 'stroke')
  } else {
    paint(c, spell, w / 2, h / 2, r, t, kind === 'wheel' ? Math.PI / 2 : 0)
  }
}

function add<K extends keyof HTMLElementTagNameMap>(parent: HTMLElement, tag: K, text = '') {
  const element = document.createElement(tag)
  element.textContent = text
  parent.append(element)
  return element
}

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const dialog = add(document.body, 'dialog')
  add(document.head, 'style', css)
  const header = add(dialog, 'header')
  const logo = add(header, 'img')
  logo.alt = ''
  logo.src = api.media['fox.svg']
  add(header, 'strong', zh ? '魔女 · 天狐绯曦' : 'The Witch · Fox Dawn')
  add(header, 'span', zh ? '术法图录' : 'Gallery of Arts')
  const nav = add(dialog, 'nav')
  const stage = add(dialog, 'section')
  const title = add(stage, 'h1')
  const hint = add(stage, 'p')
  const area = add(stage, 'figure')
  const c = surface(area, 'preview')
  const footer = add(dialog, 'footer')
  const toggle = add(footer, 'button')
  const replay = add(footer, 'button', zh ? '重播' : 'Replay')
  const seek = add(footer, 'input')
  seek.type = 'range'
  seek.max = '1000'
  seek.setAttribute('aria-label', zh ? '播放进度' : 'Progress')
  const clock = add(footer, 'output')
  const speed = add(footer, 'button', '1×')
  const close = add(footer, 'button', zh ? '关闭' : 'Close')
  let rate = 1
  let selected: Art
  let span = 0
  let elapsed = 0
  let playing = false
  let last = 0
  let frame = 0

  function show(ms: number) {
    elapsed = Math.min(span, ms)
    const t = clamp(elapsed / span)
    seek.value = String(Math.round(1000 * t))
    clock.value = (elapsed / 1000).toFixed(2) + 's'
    preview(c, selected, t)
  }
  function tick(now: number) {
    show(elapsed + Math.max(0, now - last) * rate)
    last = now
    if (elapsed < span) frame = requestAnimationFrame(tick)
    else play(false)
  }
  function play(allow: boolean) {
    cancelAnimationFrame(frame)
    playing = allow
    toggle.textContent = allow ? (zh ? '暂停' : 'Pause') : (zh ? '播放' : 'Play')
    if (allow) {
      if (elapsed === span) show(0)
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  const buttons = effects.map((art, i) => {
    const btn = add(nav, 'button')
    btn.dataset.effect = art[0]
    add(btn, 'span', String(i + 1).padStart(2, '0'))
    add(btn, 'b', art[zh ? 2 : 4])
    add(btn, 'small', art[zh ? 3 : 5])
    btn.onclick = () => choose(i)
    return btn
  })

  function choose(i: number) {
    selected = effects[i]
    const spell = selected[1]
    span = spell === 'hover' || spell === 'stroke' || spell === 'selection' ? 1650 : duration[spell]
    title.textContent = selected[zh ? 2 : 4]
    hint.textContent = selected[zh ? 3 : 5]
    const scene = chapters.indexOf(spell as Spell)
    const landscape = ['pearl', 'tails', 'rift', 'arena', 'grove'][Math.max(scene, 0)]
    stage.style.setProperty('--sky', 'url("' + api.media[landscape + '.webp'] + '")')
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(i === index)))
    buttons[i].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    show(span * (reduced.matches ? .45 : .05))
    play(!reduced.matches)
  }

  toggle.onclick = () => play(!playing)
  replay.onclick = () => {
    show(0)
    play(true)
  }
  speed.onclick = () => {
    rate = rate === 1 ? .5 : rate === .5 ? .25 : 1
    speed.textContent = rate + '×'
  }
  seek.oninput = () => {
    play(false)
    show(Number(seek.value) / 1000 * span)
  }
  close.onclick = () => api.send('close')
  dialog.oncancel = () => api.send('close')
  dialog.showModal()
  dialog.setAttribute('aria-label', zh ? '术法图录' : 'Gallery of Arts')
  choose(api.slot >= 1 && api.slot <= chapters.length ? effects.length - chapters.length + api.slot - 1 : 0)
  new ResizeObserver(() => {
    size(c, area.clientWidth, area.clientHeight)
    show(elapsed)
  }).observe(area)
}
