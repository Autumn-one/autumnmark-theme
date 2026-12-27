import { durations, paint, type Move } from './effects'
import type { Plugin } from './layers'

const techniques: [Move, string, string, string, string, number][] = [
  ['volley', '俘虏之箭', '顺时针画圈', 'Slave Arrow', 'Circle clockwise', 0.34],
  ['fracture', '石心崩裂', '逆时针画圈', 'Shattered Heart', 'Circle counterclockwise', 0.47],
  ['mellow', '甜甜甘风', '长按左键后松开', 'Mero Mero Mellow', 'Hold and release', 0.32],
  ['kiss', '吻枪', '单击左键', 'Pistol Kiss', 'Left click', 0.4],
  ['kick', '芳香脚', '单击右键', 'Perfume Femur', 'Right click', 0.37],
  ['haki', '霸王色霸气', '单击中键', 'Conqueror’s Haki', 'Middle click', 0.39],
  ['arrival', '九蛇归港', '进入文档', 'Kuja Homecoming', 'Enter a document', 0.47],
  ['departure', '石像散落', '离开文档', 'Falling Stone', 'Leave a document', 0.61],
  ['wheel', '落英随潮', '滚动滚轮', 'Petal Tide', 'Scroll', 0.49]
]

const sheet = `
  * { box-sizing:border-box }
  dialog { position:fixed; inset:0; margin:auto; padding:0; width:min(1080px,95vw); height:min(730px,94vh);
    font:15px system-ui,sans-serif; color:#ffebd2; background:#1e1120; border:1px solid #915031; border-radius:14px }
  dialog[open] { display:grid; grid-template-columns: minmax(196px,30%) 1fr }
  nav { padding:24px 13px 14px; overflow:auto; background:linear-gradient(#381529,#180d17); border-right:1px solid #824437 }
  header { margin:0 12px 20px; font:600 23px Georgia,SimSun,serif; letter-spacing:.08em }
  small { color:#f3b26b; font:600 11px Georgia,serif; letter-spacing:.23em; display:block; margin-bottom:8px }
  button { border:1px solid transparent; padding:9px 12px; cursor:pointer; font:inherit; color:inherit; background:none; border-radius:6px }
  nav button { display:block; width:100%; text-align:left; margin-bottom:4px }
  button[aria-pressed=true] { background:#782344; border-color:#da8167 }
  button:hover { background:#562439 }
  button:focus-visible { outline:2px solid #ffdc98 }
  span { display:block; font-size:12px; color:#e7b9be; margin-top:3px }
  section { position:relative; display:grid; grid-template-rows:auto minmax(0,1fr) auto;
    background:radial-gradient(ellipse at center,#3a132d,#160d19 72%); padding:24px 0; min-width:0; text-align:center }
  h2 { margin:8px 8px 0; color:#ffdfac; font:600 clamp(22px,3vw,34px) Georgia,SimSun,serif; letter-spacing:.08em }
  canvas { width:100%; height:100%; min-height:0; cursor:pointer }
  footer button { border:1px solid #c88559; color:#ffd698; padding:8px 28px }
  @media (width < 590px) {
    dialog[open] { grid-template-columns:1fr; grid-template-rows:minmax(0,1fr) auto }
    section { grid-row:1; padding:12px 0 }
    nav { display:flex; padding:8px; border-top:1px solid #824437 }
    nav button { flex:none; width:auto; margin:0 }
    header { display:none }
  }
`

export function gallery(api: Plugin) {
  const chinese = api.locale?.startsWith('zh')
  const style = document.createElement('style')
  style.textContent = sheet
  document.head.append(style)
  const dialog = document.createElement('dialog')
  const nav = document.createElement('nav')
  const title = document.createElement('header')
  const kicker = document.createElement('small')
  kicker.textContent = 'AMAZON LILY'
  title.append(kicker, chinese ? '九蛇秘技' : 'Kuja Arts')
  nav.append(title)
  const section = document.createElement('section')
  const label = document.createElement('h2')
  const footer = document.createElement('footer')
  const replay = document.createElement('button')
  replay.textContent = chinese ? '再次演示' : 'Replay'
  footer.append(replay)
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) {
    api.send('close')
    return
  }
  const c = context
  section.append(label, canvas, footer)
  dialog.append(nav, section)
  document.body.append(dialog)
  let ticket = 0
  let index = [0, 2, 0, 4, 1][api.slot - 1] ?? 0
  const buttons = techniques.map((item, i) => {
    const button = document.createElement('button')
    const hint = document.createElement('span')
    hint.textContent = item[chinese ? 2 : 4]
    button.append(item[chinese ? 1 : 3], hint)
    button.addEventListener('click', () => {
      index = i
      play()
    })
    nav.append(button)
    return button
  })

  function play(still = false) {
    cancelAnimationFrame(ticket)
    const [move, name, , english, , phase] = techniques[index]
    canvas.dataset.move = move
    label.textContent = chinese ? name : english
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    const ratio = Math.min(2, devicePixelRatio)
    canvas.width = canvas.clientWidth * ratio
    canvas.height = canvas.clientHeight * ratio
    const reach = ['kiss', 'wheel', 'departure', 'kick', 'arrival'].includes(move) ? 440 : 720
    const scale = Math.min(canvas.width, canvas.height) / reach
    const start = performance.now()
    const charge = move === 'mellow' ? 1050 : 0
    function draw(now: number) {
      const ms = Math.max(0, now - start) - charge
      const done = still || ms >= durations[move]
      c.clearRect(0, 0, canvas.width, canvas.height)
      c.save()
      c.translate(canvas.width / 2, canvas.height / 2)
      c.scale(scale, scale)
      if (done) paint(c, move, phase * durations[move])
      else if (ms < 0) paint(c, 'charge', ms + charge)
      else paint(c, move, ms)
      c.restore()
      if (!done) ticket = requestAnimationFrame(draw)
    }
    draw(start)
  }
  replay.addEventListener('click', () => play())
  canvas.addEventListener('click', () => play())
  dialog.addEventListener('close', () => api.send('close'))
  window.addEventListener('resize', () => play(true))
  dialog.show()
  play(matchMedia('(prefers-reduced-motion: reduce)').matches)
}
