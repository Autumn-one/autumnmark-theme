import { player, type Api } from './stage'
import { duration, type Spell } from './spells'

const entries: [Spell, string, string, string, string][] = [
  ['clockwise', '分神变', '顺时针画圈', 'Spirit Division', 'Circle clockwise'],
  ['counterclockwise', '冰神降临', '逆时针画圈', 'Ice God', 'Circle counterclockwise'],
  ['charge', '绝情意境', '长按左键再松开', 'Severed Ties', 'Hold and release'],
  ['middle', '一元开泰镯', '中键', 'Return Gate', 'Middle-click'],
  ['context', '昆极鞭', '右键', 'Kunji Whip', 'Right-click'],
  ['click', '本命玫瑰', '单击', 'Soulbound Rose', 'Click'],
  ['double', '凝霜', '双击或点封面', 'Frost Seal', 'Double-click or tap cover'],
  ['combo', '六元归一', '三连击', 'Six into One', 'Triple-click'],
  ['flick', '冰针', '快速甩动', 'Ice Needles', 'Flick'],
  ['wheel', '飞雪流红', '滚轮', 'Petal Squall', 'Scroll'],
  ['dwell', '蝶栖', '悬停', 'Resting Wings', 'Dwell'],
  ['arrival', '雪域开境', '进入文档', 'First Snow', 'Enter a document'],
  ['departure', '归蝶', '离开文档', 'Homeward', 'Leave a document']
]

const style = `
  dialog { color-scheme:dark; width:min(1120px,92vw);height:min(760px,88vh);max-width:none;max-height:none;
    border:1px solid #527087;padding:0;border-radius:8px;color:#fff2dc;background:#0b1422;overflow:hidden;
    font:15px/1.4 'Microsoft YaHei',sans-serif;box-shadow:0 20px 90px #020612ba }
  dialog::backdrop { background:#030812bc }
  dialog[open] { display:grid;grid-template-columns:minmax(0,1fr) min(32%,294px);grid-template-rows:auto 1fr }
  header { grid-column:1/-1;display:flex;align-items:center;gap:18px;padding:12px 18px 12px 24px;
    background:linear-gradient(105deg,#281826,#0e1a2b 62%);border-bottom:1px solid #ffffff20 }
  h1 { font:500 clamp(16px,2.6vw,24px)/1.4 KaiTi,serif;letter-spacing:0.12em;margin:0 auto 0 0 }
  button { font:inherit;color:inherit;background:none;cursor:pointer;border:0;border-radius:4px;padding:7px 10px }
  button:focus-visible { outline:2px solid #95e8ff;outline-offset:-2px }
  button:hover { background:#20324c }
  header button:first-of-type { font-size:13px;color:#ffb4a7;border:1px solid #e3988561 }
  header button:last-of-type { font-size:21px;line-height:1 }
  nav { overflow:auto;scrollbar-width:thin;padding:6px;background:#101b2c;border-left:1px solid #324356 }
  nav button { display:grid;gap:3px;text-align:start;width:100%;padding:11px 14px;letter-spacing:.06em }
  nav button[aria-pressed=true] { background:linear-gradient(90deg,#55263b,#40233842);box-shadow:inset 2px 0 #ff8c8e;color:#ffc997 }
  small { font-size:12px;color:#acc3d9;letter-spacing:0 }
  section { position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse,#183352,#070e1c 77%) }
  section::before { content:'';position:absolute;inset:0;background:var(--glacier) 48% center/cover;opacity:.16 }
  output {position:absolute;bottom:5%;left:0;width:100%;text-align:center;color:#f5d8ac;letter-spacing:.18em;
    font:500 clamp(16px,2.3vw,24px) KaiTi,serif;text-shadow:0 2px 5px #050b1a}
  @media (max-width:640px) {
    dialog[open] { grid-template-columns:1fr;grid-template-rows:auto 1fr 28% }
    nav { display:grid;grid-template-columns:repeat(2,1fr);border-top:1px solid #324356 }
    header { padding:8px;gap:4px }
    nav button { padding:7px;font-size:13px }
  }
`

export function gallery(api: Api) {
  const zh = api.locale?.startsWith('zh')
  const sheet = document.createElement('style')
  sheet.textContent = style
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  dialog.innerHTML = '<header><h1></h1><button></button><button>×</button></header><section><output></output></section><nav></nav>'
  const stage = dialog.querySelector('section')
  const label = dialog.querySelector('output')
  const nav = dialog.querySelector('nav')
  const heading = dialog.querySelector('h1')
  if (!stage || !label || !nav || !heading) return
  const [all, close] = dialog.querySelectorAll('header button')
  const title = zh ? '红蝶 · 特效图鉴' : 'Hong Die · Effects'
  heading.textContent = title
  dialog.setAttribute('aria-label', title)
  stage.style.setProperty('--glacier', 'url("' + api.media['themeCovers/art/xianni-hongdie-3.webp'] + '")')
  const show = player(stage, true)
  const playAll = zh ? '全部演示' : 'Play all'
  let next = 0
  let release = 0
  let continuous = false
  const coverSpells: Spell[] = [
    'clockwise', 'click', 'counterclockwise', 'charge', 'departure',
    'flick', 'middle', 'context', 'clockwise', 'dwell'
  ]
  const initial = coverSpells[(api.slot ?? 1) - 1] ?? 'clockwise'
  let current = entries.findIndex(([spell]) => spell === initial)

  function stop() {
    clearTimeout(next)
    clearTimeout(release)
    show.stop()
    continuous = false
    all.textContent = playAll
  }
  const play = (index: number, autoplay = false) => {
    stop()
    continuous = autoplay
    current = index
    if (continuous) all.textContent = zh ? '停止' : 'Stop'
    const [name, cn, , en] = entries[index]
    label.textContent = zh ? cn : en
    Array.from(nav.children).forEach((item, i) => item.setAttribute('aria-pressed', String(index === i)))
    nav.children[index].scrollIntoView({ block: 'nearest' })
    const center = { x: stage.clientWidth / 2, y: stage.clientHeight * 0.45 }
    show.play(name, center)
    if (name === 'charge') release = window.setTimeout(() => show.play('release', center), 1390)
    const ms = name === 'charge' ? 1390 + duration.release : duration[name]
    if (continuous) {
      next = window.setTimeout(() => {
        if (index + 1 < entries.length) play(index + 1, true)
        else stop()
      }, ms + 250)
    }
  }

  entries.forEach(([, cn, gesture, en, hint], index) => {
    const item = document.createElement('button')
    item.textContent = zh ? cn : en
    const sub = document.createElement('small')
    sub.textContent = zh ? gesture : hint
    item.append(sub)
    item.addEventListener('click', () => play(index))
    nav.append(item)
  })
  all.addEventListener('click', () => {
    if (continuous) stop()
    else play(0, true)
  })
  close.setAttribute('aria-label', zh ? '关闭' : 'Close')
  close.addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => {
    stop()
    api.send('close')
  })
  document.body.append(dialog)
  dialog.showModal()
  window.addEventListener('resize', () => play(current, continuous))
  play(current)
}
