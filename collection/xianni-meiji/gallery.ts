import { api, reduced, resize, surface } from './api'
import { clamp, tau } from './ornament'
import { chapters, duration, paint, type Spell } from './spells'
import { ribbon, trim } from './trails'

type Demo = Spell | 'thread' | 'stroke' | 'selection'
type Entry = [string, Demo, string, string, string, string]

const entries: Entry[] = [
  ['clockwise', 'bestiary', '符兽图谱 · 龙虎出卷', '顺时针画圈', 'Scroll of the Spirit Beasts', 'Circle clockwise'],
  ['counterclockwise', 'enchant', '惑心之眼 · 万镜归一', '逆时针画圈', 'Eye of Enchantment', 'Circle counterclockwise'],
  ['click', 'bloom', '眉心花印', '左键单击', 'The Golden Crest', 'Left click'],
  ['context', 'split', '意境分魂', '右键单击', 'Soul Divide', 'Right click'],
  ['charge', 'gather', '九叶聚灵', '长按左键', 'Gather Nine Leaves', 'Hold the left button'],
  ['release', 'burst', '九叶破印', '蓄力后松开', 'Break the Seal', 'Release after holding'],
  ['middle', 'wheel', '封魂法轮', '中键单击', 'Wheel of Binding', 'Middle click'],
  ['hover', 'thread', '紫绫牵魂', '移动鼠标', 'Silken Wake', 'Move the pointer'],
  ['stroke', 'stroke', '凌空书咒', '在空白处拖绘', 'Write a Spell', 'Drag in open space'],
  ['arrival', 'open', '仙遗开卷', '进入文档', 'Unroll the Scroll', 'Enter a document'],
  ['departure', 'close', '残魂归印', '离开文档', 'Return to the Seal', 'Leave a document'],
  ['double', 'echo', '双生花印', '双击', 'Twin Crests', 'Double click'],
  ['combo', 'vines', '三灵逐影', '快速连击三次', 'Three Shadows', 'Triple click'],
  ['wheel', 'wind', '风卷符叶', '滚动滚轮', 'Windborne Leaves', 'Scroll'],
  ['flick', 'slash', '飞叶穿空', '快速甩动', 'Leaf Blades', 'Flick the pointer'],
  ['dwell', 'orbit', '暗香浮动', '停留片刻', 'Drifting Fragrance', 'Rest the pointer'],
  ['selection', 'selection', '咒丝缀行', '选择文字', 'Threads of Gold', 'Select text'],
  ['all', 'bind', '祖灵结界', '全选文档或连击五次', 'Spirit Enclosure', 'Select all or click five times'],
  ['save', 'seal', '金篆落款', '保存文档', 'Golden Seal', 'Save the document'],
  ['task', 'vow', '叶成一愿', '完成任务或里程碑', 'A Wish Fulfilled', 'Complete a task or milestone'],
  ['scene', chapters[0], '紫雾初逢', '点击卷一题图', 'A Veil of Violet', 'Click cover 1'],
  ['scene', chapters[1], '九叶通灵', '点击卷二题图', 'Nine Leaves', 'Click cover 2'],
  ['scene', chapters[2], '一缕分魂', '点击卷三题图', 'Soul and Shadow', 'Click cover 3'],
  ['scene', chapters[3], '蛟龙出卷', '点击卷四题图', 'The Ink Dragon', 'Click cover 4'],
  ['scene', chapters[4], '白虎啸林', '点击卷五题图', 'The White Tiger', 'Click cover 5']
]

const css = `
  * { box-sizing: border-box }
  dialog { position: fixed; inset: 0; margin: 0; width: 100%; height: 100%; max-height: none; max-width: none;
    border: 0; border-radius: 12px; overflow: hidden; background: #fffbfc; color: #57234d; padding: 0;
    display: grid; grid-template-columns: clamp(224px, 26vw, 310px) minmax(0,1fr);
    grid-template-rows: auto 1fr auto; font: 14px/1.5 system-ui, sans-serif }
  header { display: flex; align-items: center; padding: 14px 48px 14px 22px; gap: 12px;
    border-bottom: 1px solid #e2c3d8; grid-column: 1/-1; background: linear-gradient(90deg,#f5e0ef,#fff3db) }
  header img { width: 34px }
  header b, h1, nav b { font-family: STKaiti, KaiTi, 'Songti SC', serif }
  header b { font-size: 20px; letter-spacing: .09em }
  button { color: inherit; border: 1px solid transparent; background: none; font: inherit; cursor: pointer; padding: 6px 11px }
  button:hover { background: #f4e4ee }
  button:focus-visible { outline: 2px solid #ad4656; outline-offset: -3px }
  nav { overflow: auto; min-height: 0; grid-row: 2/4; scrollbar-width: thin; scrollbar-color: #cd99b9 transparent;
    border-right: 1px solid #e9d6dd; padding: 8px 0 }
  nav button { display: grid; grid-template-columns: 2.2em 1fr; width: 100%; text-align: left; min-height: 60px; padding: 9px 12px }
  nav span { grid-row: 1/3; align-self: center; color: #93633a; font: 15px Georgia, serif }
  nav b { font-size: 16px }
  nav small { font-size: 12px; color: #795369 }
  nav button[aria-pressed="true"] { background: linear-gradient(90deg,#f1d3ea,#fff5e5); color: #792553; box-shadow: inset 3px 0 #a95776 }
  section { position: relative; background: #fff6fb center / cover; text-align: center; min-height: 0 }
  h1 { margin: 4vh 0 .12em; font-size: clamp(23px,4.1vw,48px); line-height: 1.1; letter-spacing: .08em; text-shadow: 0 1px 6px white }
  p { color: #8e485a; margin: .65em 1em 0; text-shadow: 0 1px 2px white }
  footer { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 13px 18px; border-top: 1px solid #e7d3da }
  footer button { border-radius: 5px; border-color: #e0c2d2 }
  footer button:first-child { background: #773168; color: white; border-color: #773168; min-width: 66px }
  footer input { flex: 1; min-width: 60px; accent-color: #773168 }
  footer output { font: 13px ui-monospace, monospace; min-width: 4em; text-align: right }
  @media (max-width: 670px) {
    dialog { grid-template-columns: 1fr; grid-template-rows: auto auto 1fr auto }
    nav { grid-row: 2; display: flex; padding: 0 }
    nav button { min-width: 201px; padding: 7px }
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
    <header><img alt=""><b>${text('九叶惑心 · 术法图录', 'Nine Leaves · Arts')}</b></header>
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
  stage.style.backgroundImage = 'radial-gradient(ellipse at 50% 51%, #fffdf6 5%, #fff8f9 52%, #eddbf1)'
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
      c.fillStyle = '#57234d'
      c.font = '20px KaiTi, serif'
      const line = text('金叶入梦，紫雾牵魂。', 'Nine leaves in the mist.')
      const width = c.measureText(line).width
      c.fillText(line, -width / 2, 0)
      trim(c, [[-width / 2, -20, width * clamp(fraction * 1.45), 28]])
    } else if (design === 'thread' || design === 'stroke') {
      const samples = Array.from({ length: 92 }, (_, i) => {
        const u = fraction - (91 - i) * .004
        return { x: (u - .5) * size * .91, y: Math.sin(u * tau) * size * .24, time: u * length }
      })
      ribbon(c, samples, elapsed, design === 'stroke')
    } else paint(c, design, elapsed, size * .382)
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
  choose(api.slot > 1 && api.slot <= chapters.length ? entries.length - chapters.length + api.slot - 1 : 0)
}
