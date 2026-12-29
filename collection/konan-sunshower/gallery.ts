import type { Plugin } from './api'
import { type Effect } from './effects'
import { stage } from './stage'

type Entry = [Effect, string, string, string, string, number?]
const entries: Entry[] = [
  ['clockwise', '式纸之舞', 'Paper Wings', '顺时针画圈', 'Circle clockwise'],
  ['counterclockwise', '神之纸者之术', 'Paper Ocean', '逆时针画圈', 'Circle counterclockwise'],
  ['click', '纸花绽放', 'Paper Rose', '单击', 'Click'],
  ['context', '纸牢缚身', 'Paper Prison', '右键', 'Right-click'],
  ['middle', '纸手里剑', 'Paper Shuriken', '中键', 'Middle-click'],
  ['charge', '聚起爆符', 'Gather Tags', '长按左键', 'Hold 0.42 s'],
  ['release', '连环起爆', 'Chain Reaction', '蓄力松开', 'Release'],
  ['double', '纸蝶分身', 'Butterfly Swarm', '双击', 'Double-click'],
  ['combo', '五重花阵', 'Five Roses', '连续点击三次', 'Triple click'],
  ['hover', '纸蝶追迹', 'Scouting Wings', '移动鼠标', 'Move'],
  ['dwell', '蝶栖花心', 'A Quiet Landing', '停留片刻', 'Rest the pointer'],
  ['flick', '纸枪突刺', 'Paper Lance', '快速划过', 'Flick'],
  ['stroke', '折痕成刃', 'Crease Blade', '拖过空白处', 'Drag on empty space'],
  ['wheel', '骤雨翻纸', 'Rain Squall', '滚动滚轮', 'Scroll'],
  ['arrival', '纸蝶迎雨', 'Into the Rain', '进入文档', 'Enter document'],
  ['departure', '赤纸归家', 'Red Paper Returns', '离开文档', 'Leave document'],
  ['selection', '纸笺留痕', 'A Folded Line', '选择文字', 'Select text'],
  ['all', '群蝶巡游', 'Paper Patrol', '全选', 'Select all'],
  ['task', '小小花信', 'Folding a Gift', '完成任务', 'Complete task'],
  ['save', '落纸为约', 'A Promise Kept', '保存', 'Save'],
  ['heading', '穿云信使', 'Messengers', '新建标题', 'New heading'],
  ['milestone', '雨后之约', 'After the Rain', '千字里程碑', 'Writing milestone'],
  ['focus', '无声雨滴', 'Silent Rain', '进入专注模式', 'Enter focus mode'],
  ['scene', '雨隐纸蝶', 'Rain Scouts', '点击题图 I', 'Cover I', 1],
  ['scene', '一纸花信', 'Paper Bouquet', '点击题图 II', 'Cover II', 2],
  ['scene', '式纸之舞', 'Dance of Paper', '点击题图 III', 'Cover III', 3],
  ['scene', '神之纸者', 'The Chasm', '点击题图 IV', 'Cover IV', 4],
  ['scene', '雨霁长虹', 'A Rainbow', '点击题图 V', 'Cover V', 5]
]

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const css = document.createElement('style')
  css.textContent = `
    * { box-sizing:border-box }
    dialog { width:100vw; height:100vh; max-width:none; max-height:none; margin:0; padding:0;
      border:0; color:#30416e; background:#f5f8ff; font:15px/1.5 system-ui,sans-serif }
    dialog[open] { display:grid; grid-template-columns:clamp(225px,26%,326px) 1fr; grid-template-rows:auto minmax(0,1fr) }
    header { grid-column:1/-1; display:flex; gap:14px; align-items:center; padding:16px 48px 16px 24px;
      border-bottom:1px solid #c9d5ed; background:linear-gradient(100deg,#e5edff,#fff9f4) }
    header img { width:38px }
    h1,h2 { font:700 22px/1.45 Georgia,'Noto Serif SC',serif; margin:0 }
    header span { color:#616b90; font-size:13px }
    button { cursor:pointer; color:inherit; background:transparent; font:inherit; border:none; padding:0 }
    button:focus-visible { outline:2px solid #6973ad; outline-offset:-3px }
    header button,footer button { margin-left:auto; background:#475b94; color:white; padding:7px 20px; border-radius:5px }
    nav { overflow:auto; background:#fdfdff; border-right:1px solid #d4dcef; scrollbar-color:#b8c2da transparent }
    nav button { display:flex; align-items:center; gap:8px; width:100%; padding:13px 14px; text-align:left;
      border-bottom:1px solid #e6ebf7; font-weight:600 }
    nav small { margin-left:auto; color:#657190; font-size:12px; font-weight:400; text-align:right }
    nav button:hover { background:#f1f5ff }
    nav button[aria-pressed=true] { color:#424887; background:linear-gradient(115deg,#dae6ff,#fff1e6); box-shadow:inset 4px 0 #676cad }
    section { display:grid; grid-template-rows:1fr auto; min-width:0 }
    article { position:relative; overflow:hidden; background:radial-gradient(ellipse at 50% 57%,#fffefa,#e8f0ff 58%,#ccddf7) }
    article img { position:absolute; bottom:0; right:0; width:100%; opacity:.62 }
    article::before { content:''; position:absolute; inset:0; background:repeating-linear-gradient(103deg,transparent 0 38px,#ffffff50 39px,transparent 40px 83px) }
    footer { display:flex; padding:16px 24px; align-items:center; border-top:1px solid #c9d5ed; background:white }
    footer small { color:#9b573b; letter-spacing:.12em }
    @media (max-width:600px) {
      dialog[open] { grid-template-columns:1fr; grid-template-rows:auto 1fr minmax(92px,28%); }
      nav { grid-row:3 } header { padding:8px 28px 8px 10px } header img,header span { display:none }
      h1,h2 { font-size:16px } footer { padding:8px }
    }
  `
  document.head.append(css)
  const dialog = document.createElement('dialog')
  dialog.innerHTML = `
    <header>
      <img alt="">
      <div><h1>${zh ? '小南 · 纸雨初晴' : 'Konan · Sunshower'}</h1>
      <span>${zh ? '特效画廊' : 'Effects gallery'} · ${entries.length}</span></div>
      <button>${zh ? '关闭' : 'Close'}</button>
    </header>
    <nav aria-label="${zh ? '手势与特效' : 'Gestures and effects'}"></nav>
    <section>
      <article><img alt=""></article>
      <footer><div aria-live="polite"><small></small><h2></h2></div>
      <button>${zh ? '再次播放' : 'Replay'}</button></footer>
    </section>`
  document.body.append(dialog)
  function element(selector: string) {
    const node = dialog.querySelector<HTMLElement>(selector)
    if (!node) throw new Error('Missing gallery control ' + selector)
    return node
  }
  const nav = element('nav')
  const area = element('article')
  element('header img').setAttribute('src', api.media['rose.svg'])
  element('article img').setAttribute('src', api.media['village.svg'])
  const playback = stage(area, true, true)
  let current = entries.find((item) => item[5] === api.slot && item[0] === 'scene') ?? entries[0]
  function show(entry: Entry) {
    current = entry
    const [kind, cn, en, how, gesture, slot] = entry
    const index = entries.indexOf(entry)
    for (const [i, button] of Array.from(nav.children).entries())
      button.setAttribute('aria-pressed', String(i === index))
    element('footer h2').textContent = zh ? cn : en
    element('footer small').textContent = zh ? how : gesture
    const curve = Array.from({ length: 30 }, (_, i) => ({
      x: (i - 15) * Math.min(13, area.clientWidth / 38),
      y: kind === 'selection' ? 0 : Math.sin(i * 0.22) * 53
    }))
    playback.play(kind, { x: area.clientWidth / 2, y: area.clientHeight / 2 }, { slot, path: curve })
  }
  for (const entry of entries) {
    const button = document.createElement('button')
    button.dataset.effect = entry[0]
    if (entry[5]) button.dataset.slot = String(entry[5])
    const hint = document.createElement('small')
    hint.textContent = zh ? entry[3] : entry[4]
    button.append(zh ? entry[1] : entry[2], hint)
    button.onclick = () => show(entry)
    nav.append(button)
  }
  element('header button').addEventListener('click', () => dialog.close())
  element('footer button').addEventListener('click', () => show(current))
  dialog.onclose = () => {
    playback.stop()
    api.send('close')
  }
  dialog.showModal()
  show(current)
  nav.children[entries.indexOf(current)].scrollIntoView({ block: 'nearest' })
  window.addEventListener('resize', () => show(current))
}
