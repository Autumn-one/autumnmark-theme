import { api, reduced, resize, surface } from './api'
import { clamp, tau } from './jade'
import { chapters, duration, paint, type Spell } from './spells'
import { ribbon, trim } from './trails'

type Demo = Spell | 'thread' | 'stroke' | 'selection'
type Entry = [string, Demo, string, string, string, string]

const entries: Entry[] = [
  ['clockwise', 'compass', '罗盘开府', '顺时针画圈', 'Palace of the Compass', 'Circle clockwise'],
  ['counterclockwise', 'rebirth', '双血还魂', '逆时针画圈', 'Soul Reforged', 'Circle counterclockwise'],
  ['click', 'butterfly', '指上血蝶', '单击左键', 'Scarlet Butterfly', 'Left click'],
  ['context', 'bind', '碎玉成衣', '单击右键', 'Scarlet Binding', 'Right click'],
  ['charge', 'gather', '七符聚灵', '按住左键', 'Seven Seals', 'Hold the left button'],
  ['release', 'volley', '血玉齐发', '蓄力后松开', 'Jade Volley', 'Release after charging'],
  ['middle', 'throne', '血晶王座', '单击中键', 'Crystal Throne', 'Middle click'],
  ['hover', 'thread', '金丝引蝶', '移动鼠标', 'Gilded Trail', 'Move the pointer'],
  ['stroke', 'stroke', '双血留痕', '在空白处拖绘', 'Two Streams', 'Drag over open space'],
  ['arrival', 'open', '启封入境', '进入文档', 'Opening the Gate', 'Enter a document'],
  ['departure', 'close', '封魂归玉', '离开文档', 'The Gate Closes', 'Leave a document'],
  ['double', 'twins', '丹影成双', '双击左键', 'Twin Elixirs', 'Double click'],
  ['combo', 'triad', '三符叠印', '连续点击三次', 'Triple Seal', 'Triple click'],
  ['wheel', 'surge', '蝶潮过卷', '滚动滚轮', 'Butterfly Tide', 'Scroll'],
  ['flick', 'slash', '血玉飞梭', '快速甩动鼠标', 'Jade Streak', 'Flick the pointer'],
  ['dwell', 'oracle', '六丹问路', '停留片刻或完成任务', 'Six Pearls', 'Rest the pointer or finish a task'],
  ['selection', 'selection', '金线点朱', '选择文字', 'Gilt Thread', 'Select text'],
  ['all', 'covenant', '万符归一', '全选文档', 'Seal the Scroll', 'Select all'],
  ['writing', 'spark', '一点丹砂', '关闭输入暂停后书写', 'Cinnabar', 'Type with pause disabled'],
  ['save', 'stamp', '血玉落印', '保存文档', 'Jade Signet', 'Save a document'],
  ['scene', chapters[0], '朝曦蝶群', '点击卷一题图或连点五次', 'Dawn Flight', 'Click cover 1 or click five times'],
  ['scene', chapters[1], '盘针合月', '点击卷二题图', 'Lunar Alignment', 'Click cover 2'],
  ['scene', chapters[2], '玉符列阵', '点击卷三题图', 'Fan of Jade', 'Click cover 3'],
  ['scene', chapters[3], '蜡裂见真', '点击卷四题图', 'Broken Wax', 'Click cover 4'],
  ['scene', chapters[4], '还魂化蝶', '点击卷五题图', 'A Soul Takes Wing', 'Click cover 5']
]

const css = `
  * { box-sizing: border-box }
  dialog { position: fixed; inset: 0; margin: 0; width: 100%; height: 100%; max-height: none; max-width: none;
    border: 0; border-radius: 12px; overflow: hidden; background: #fffbf5; color: #76223a; padding: 0;
    display: grid; grid-template-columns: clamp(194px, 23vw, 290px) minmax(0,1fr);
    grid-template-rows: auto 1fr auto; font: 14px/1.5 system-ui, sans-serif }
  header { display: flex; align-items: center; padding: 14px 48px 14px 22px; gap: 12px;
    border-bottom: 1px solid #e8cbb7; grid-column: 1/-1; background: linear-gradient(90deg,#fae4db,#fffbf5) }
  header img { width: 39px }
  header b, h1, nav b { font-family: STKaiti, KaiTi, 'Songti SC', serif }
  header b { font-size: 20px; letter-spacing: .09em }
  button { color: inherit; border: 1px solid transparent; background: none; font: inherit; cursor: pointer; padding: 6px 11px }
  button:hover { background: #f7e9df }
  button:focus-visible { outline: 2px solid #a42746; outline-offset: -3px }
  nav { overflow: auto; min-height: 0; grid-row: 2/4; scrollbar-width: thin; scrollbar-color: #d5a586 transparent;
    border-right: 1px solid #edd5be; padding: 8px 0 }
  nav button { display: grid; grid-template-columns: 2.2em 1fr; width: 100%; text-align: left; min-height: 60px; padding: 9px 12px }
  nav span { grid-row: 1/3; align-self: center; color: #93633a; font: 15px Georgia, serif }
  nav b { font-size: 17px }
  nav small { font-size: 12px; color: #775255 }
  nav button[aria-pressed="true"] { background: linear-gradient(90deg,#ffdfd1,#fff9f1); color: #91203a; box-shadow: inset 3px 0 #b94459 }
  section { position: relative; background: #fff4ed center / cover; text-align: center; min-height: 0 }
  h1 { margin: 4vh 0 .12em; font-size: clamp(23px,4.1vw,48px); line-height: 1.1; letter-spacing: .08em; text-shadow: 0 1px 6px white }
  p { color: #7c4050; margin: .65em 1em 0; text-shadow: 0 1px 2px white }
  footer { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 13px 18px; border-top: 1px solid #e5ccba }
  footer button { border-radius: 5px; border-color: #e0c1a8 }
  footer button:first-child { background: #9a2341; color: white; border-color: #9a2341; min-width: 66px }
  footer input { flex: 1; min-width: 60px; accent-color: #9a2341 }
  footer output { font: 13px ui-monospace, monospace; min-width: 4em; text-align: right }
  @media (max-width: 670px) {
    dialog { grid-template-columns: 1fr; grid-template-rows: auto auto 1fr auto }
    nav { grid-row: 2; display: flex; padding: 0 }
    nav button { min-width: 145px; padding: 7px }
    h1 { margin-top: 12px }
    footer { padding: 7px }
    footer input { order: -1; flex: auto; width: 100% }
    header { padding: 7px 40px 7px 10px }
    header b { font-size: 16px }
  }
`

function element<K extends keyof HTMLElementTagNameMap>(root: HTMLElement, tag: K) {
  const found = root.querySelector(tag)
  if (!found) throw new Error('Missing gallery element ' + tag)
  return found
}

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const text = (cn: string, en: string) => (zh ? cn : en)
  const dialog = document.createElement('dialog')
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  dialog.innerHTML = `
    <header><img alt=""><b>${text('血玉朝曦 · 术法图录', 'Blood Jade · Arts')}</b></header>
    <nav></nav>
    <section><h1></h1><p></p></section>
    <footer>
      <button></button><button>${text('重播', 'Replay')}</button>
      <input type="range" min="0" max="1000" value="0" aria-label="${text('播放进度', 'Progress')}">
      <output></output><button>1×</button><button>${text('关闭', 'Close')}</button>
    </footer>`
  dialog.setAttribute('aria-label', text('术法图录', 'Arts gallery'))
  document.body.append(dialog)
  element(dialog, 'img').src = api.media['pendant.svg']
  const nav = element(dialog, 'nav')
  const stage = element(dialog, 'section')
  stage.style.backgroundImage = 'url("' + api.media['pond.webp'] + '")'
  const c = surface(stage, 'preview')
  const [play, replay, speed, close] = dialog.querySelectorAll<HTMLButtonElement>('footer button')
  const slider = element(dialog, 'input')
  const time = element(dialog, 'output')
  let entry = entries[0]
  let length = 0
  let elapsed = 0
  let previous = 0
  let rate = 1
  let playing = false
  let frame = 0

  function show() {
    const [, design] = entry
    const w = stage.clientWidth
    const h = stage.clientHeight
    const size = Math.min(w * 0.91, h * 0.76)
    c.clearRect(0, 0, w, h)
    c.save()
    c.translate(w / 2, h * 0.59)
    const fraction = clamp(elapsed / length)
    if (design === 'selection') {
      c.fillStyle = '#76223a'
      c.font = '20px KaiTi, serif'
      const line = text('一滴蓝，一滴红。', 'A drop of blue, a drop of red.')
      const width = c.measureText(line).width
      c.fillText(line, -width / 2, 0)
      trim(c, [[-width / 2, -20, width * clamp(fraction * 1.45), 28]])
    } else if (design === 'thread' || design === 'stroke') {
      const samples = Array.from({ length: 92 }, (_, i) => {
        const u = fraction - (91 - i) * 0.004
        return { x: (u - 0.5) * size * 0.91, y: Math.sin(u * tau) * size * 0.24, time: u * length }
      })
      ribbon(c, samples, elapsed, design === 'stroke')
    } else paint(c, design, elapsed, size * 0.425)
    c.restore()
    slider.value = String(Math.round(1000 * fraction))
    time.textContent = (elapsed / 1000).toFixed(2) + ' s'
  }

  function tick(now: number) {
    elapsed = (elapsed + Math.max(0, now - previous) * rate) % length
    previous = now
    show()
    frame = requestAnimationFrame(tick)
  }
  function run(next: boolean) {
    playing = next
    play.textContent = next ? text('暂停', 'Pause') : text('播放', 'Play')
    cancelAnimationFrame(frame)
    if (next) {
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    }
    show()
  }
  function choose(index: number) {
    entry = entries[index]
    const [key, design, cn, trigger, en, gesture] = entry
    c.canvas.dataset.response = key
    c.canvas.dataset.technique = design
    length = design === 'thread' || design === 'stroke' || design === 'selection' ? 1780 : duration[design]
    elapsed = reduced.matches ? length * 0.45 : 0
    element(stage, 'h1').textContent = text(cn, en)
    element(stage, 'p').textContent = text(trigger, gesture)
    for (const [i, el] of Array.from(nav.children).entries()) el.setAttribute('aria-pressed', String(index === i))
    nav.children[index].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    run(!reduced.matches)
  }
  entries.forEach(([key, , cn, trigger, en, gesture], i) => {
    const button = document.createElement('button')
    button.dataset.effect = key
    button.innerHTML =
      '<span>' +
      String(i + 1).padStart(2, '0') +
      '</span><b>' +
      text(cn, en) +
      '</b><small>' +
      text(trigger, gesture) +
      '</small>'
    button.onclick = () => choose(i)
    nav.append(button)
  })
  slider.oninput = () => {
    elapsed = (Number(slider.value) / 1000) * length
    run(false)
  }
  play.onclick = () => run(!playing)
  replay.onclick = () => {
    elapsed = 0
    run(true)
  }
  speed.onclick = () => {
    rate = rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1
    speed.textContent = rate + '×'
  }
  close.onclick = () => dialog.close()
  dialog.onclose = () => {
    cancelAnimationFrame(frame)
    api.send('close')
  }
  dialog.showModal()
  new ResizeObserver(() => {
    resize(c, stage.clientWidth, stage.clientHeight)
    show()
  }).observe(stage)
  choose(api.slot > 1 && api.slot <= chapters.length ? entries.length - chapters.length + api.slot - 1 : 0)
}
