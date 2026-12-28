import { api, reduced, resize, surface } from './api'
import { clamp, tau } from './crystal'
import { chapters, duration, paint, type Spell } from './spells'
import { ribbon, trim } from './trails'

type Demo = Spell | 'thread' | 'stroke' | 'selection'
type Entry = [string, Demo, string, string, string, string]

const entries: Entry[] = [
  ['clockwise', 'fracture', '冰破罗天', '顺时针画圈', 'Shattered Sky', 'Circle clockwise'],
  ['counterclockwise', 'enclosure', '闭神七封', '逆时针画圈', 'Seven Seals', 'Circle counterclockwise'],
  ['click', 'frost', '一指凝霜', '左键单击', 'Frost Blossom', 'Left click'],
  ['context', 'step', '缩地成寸', '右键单击', 'Spatial Step', 'Right click'],
  ['charge', 'gather', '七窍凝冰', '按住左键', 'Gathering Ice', 'Hold left button'],
  ['release', 'wings', '寒凤展翼', '蓄力后松开', 'Phoenix Wings', 'Release after holding'],
  ['middle', 'prison', '混元镜阵', '中键单击', 'Mirror Prison', 'Middle click'],
  ['hover', 'thread', '踏雪留痕', '移动鼠标', 'Frost Trail', 'Move the pointer'],
  ['stroke', 'stroke', '丹朱引魂', '在空白处拖绘', 'Vermilion Thread', 'Drag over open space'],
  ['arrival', 'open', '雪境初开', '进入文档', 'Ice Gate', 'Enter a document'],
  ['departure', 'close', '封山归寂', '离开文档', 'Closing the Pass', 'Leave a document'],
  ['double', 'vow', '一念梦云', '双击', 'A Promise', 'Double click'],
  ['wheel', 'drift', '霜羽流风', '滚动滚轮', 'Featherfall', 'Scroll'],
  ['flick', 'comet', '追星冰梭', '快速甩动', 'Ice Lances', 'Flick'],
  ['dwell', 'vigil', '七羽守心', '停留片刻', 'Seven Feathers', 'Rest the pointer'],
  ['selection', 'selection', '霜结字间', '选择文字', 'Frosted Lines', 'Select text'],
  ['save', 'seal', '寒凤落印', '保存文档', 'Phoenix Seal', 'Save the document'],
  ['scene', chapters[0], '寒星破晓', '点击卷一题图', 'First Light', 'Click cover 1'],
  ['scene', chapters[1], '闭神七封', '点击卷二题图', 'Seven Seals', 'Click cover 2'],
  ['scene', chapters[2], '缩地成寸', '点击卷三题图', 'A Single Step', 'Click cover 3'],
  ['scene', chapters[3], '冰破罗天', '点击卷四题图', 'Shattered Sky', 'Click cover 4'],
  ['scene', chapters[4], '梦云之约', '点击卷五题图', 'The Promise', 'Click cover 5']
]

const css = `
  * { box-sizing: border-box }
  dialog { position: fixed; inset: 0; margin: 0; width: 100%; height: 100%; max-height: none; max-width: none;
    border: 0; border-radius: 12px; overflow: hidden; background: #f8fcfe; color: #17475d; padding: 0;
    display: grid; grid-template-columns: clamp(194px, 23vw, 290px) minmax(0,1fr);
    grid-template-rows: auto 1fr auto; font: 14px/1.5 system-ui, sans-serif }
  header { display: flex; align-items: center; padding: 14px 48px 14px 22px; gap: 12px;
    border-bottom: 1px solid #c8e0e7; grid-column: 1/-1; background: linear-gradient(90deg,#eff9fd,#fffbf5) }
  header img { width: 34px }
  header b, h1, nav b { font-family: STKaiti, KaiTi, 'Songti SC', serif }
  header b { font-size: 20px; letter-spacing: .09em }
  button { color: inherit; border: 1px solid transparent; background: none; font: inherit; cursor: pointer; padding: 6px 11px }
  button:hover { background: #e2f2f7 }
  button:focus-visible { outline: 2px solid #ad4656; outline-offset: -3px }
  nav { overflow: auto; min-height: 0; grid-row: 2/4; scrollbar-width: thin; scrollbar-color: #abc8d5 transparent;
    border-right: 1px solid #cadae0; padding: 8px 0 }
  nav button { display: grid; grid-template-columns: 2.2em 1fr; width: 100%; text-align: left; min-height: 60px; padding: 9px 12px }
  nav span { grid-row: 1/3; align-self: center; color: #93633a; font: 15px Georgia, serif }
  nav b { font-size: 17px }
  nav small { font-size: 12px; color: #536c7a }
  nav button[aria-pressed="true"] { background: linear-gradient(90deg,#fcebea,#fff9f1); color: #a23950; box-shadow: inset 3px 0 #b94459 }
  section { position: relative; background: #eef9ff center / cover; text-align: center; min-height: 0 }
  h1 { margin: 4vh 0 .12em; font-size: clamp(23px,4.1vw,48px); line-height: 1.1; letter-spacing: .08em; text-shadow: 0 1px 6px white }
  p { color: #7c4050; margin: .65em 1em 0; text-shadow: 0 1px 2px white }
  footer { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 13px 18px; border-top: 1px solid #c5dfe6 }
  footer button { border-radius: 5px; border-color: #c4dae4 }
  footer button:first-child { background: #116379; color: white; border-color: #116379; min-width: 66px }
  footer input { flex: 1; min-width: 60px; accent-color: #116379 }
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
  const text = (cn: string, en: string) => zh ? cn : en
  const dialog = document.createElement('dialog')
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  dialog.innerHTML = `
    <header><img alt=""><b>${text('寒凤照雪 · 术法图录', 'Frost Phoenix · Arts')}</b></header>
    <nav></nav>
    <section><h1></h1><p></p></section>
    <footer>
      <button></button><button>${text('重播', 'Replay')}</button>
      <input type="range" min="0" max="1000" value="0" aria-label="${text('播放进度', 'Progress')}">
      <output></output><button>1×</button><button>${text('关闭', 'Close')}</button>
    </footer>`
  document.body.append(dialog)
  element(dialog, 'img').src = api.media['crest.svg']
  const nav = element(dialog, 'nav')
  const stage = element(dialog, 'section')
  stage.style.backgroundImage = 'url("' + api.media['lake.webp'] + '")'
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
    const size = Math.min(w, h * .83)
    c.clearRect(0, 0, w, h)
    c.save()
    c.translate(w / 2, h * .575)
    const fraction = clamp(elapsed / length)
    if (design === 'selection') {
      c.fillStyle = '#17475d'
      c.font = '20px KaiTi, serif'
      const line = text('雪落寒冰星，犹记梦云。', 'Two lights in the snow.')
      const width = c.measureText(line).width
      c.fillText(line, -width / 2, 0)
      trim(c, [[-width / 2, -20, width * clamp(fraction * 1.45), 28]])
    } else if (design === 'thread' || design === 'stroke') {
      const samples = Array.from({ length: 92 }, (_, i) => {
        const u = fraction - (91 - i) * .004
        return { x: (u - .5) * size * .91, y: Math.sin(u * tau) * size * .24, time: u * length }
      })
      ribbon(c, samples, elapsed, design === 'stroke')
    } else paint(c, design, elapsed, size * .425)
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
    elapsed = reduced.matches ? length * .45 : 0
    element(stage, 'h1').textContent = text(cn, en)
    element(stage, 'p').textContent = text(trigger, gesture)
    for (const [i, el] of Array.from(nav.children).entries()) el.setAttribute('aria-pressed', String(index === i))
    nav.children[index].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    run(!reduced.matches)
  }
  entries.forEach(([key, , cn, trigger, en, gesture], i) => {
    const button = document.createElement('button')
    button.dataset.effect = key
    button.innerHTML = '<span>' + String(i + 1).padStart(2, '0') + '</span><b>' + text(cn, en) + '</b><small>' + text(trigger, gesture) + '</small>'
    button.onclick = () => choose(i)
    nav.append(button)
  })
  slider.oninput = () => {
    elapsed = Number(slider.value) / 1000 * length
    run(false)
  }
  play.onclick = () => run(!playing)
  replay.onclick = () => {
    elapsed = 0
    run(true)
  }
  speed.onclick = () => {
    rate = rate === 1 ? .5 : rate === .5 ? .25 : 1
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
  choose(api.slot > 1 ? entries.length - chapters.length + api.slot - 1 : 0)
}
