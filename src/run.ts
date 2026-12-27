import { attachInteraction } from './themeInteraction'
import { attachThemeMotion } from './themeMotion'
import translations from 'plugin-labels'

const api = window.themePlugin
const { layer, id, settings, media, send } = api
const strings = translations[api.locale] ?? translations[api.locale?.split('-')[0]] ?? translations.en
api.translate = (key: string) => key.split('.').reduce((item, name) => item?.[name], strings) ?? key
api.state = {
  getItem: () => api.linked ? 'landed' : null,
  setItem: () => send('link', true),
  removeItem: () => send('link', false)
}
const sheet = document.createElement('style')
sheet.textContent = api.css.replace(/am-file\(([\w./-]+)\)/g, (_, file) => 'url("' + media[file] + '")') + `
  html,body,#pane,.mu-container{inset:0;width:100%;height:100%;margin:0!important;padding:0!important;overflow:hidden!important;background:transparent!important}
  #pane,.mu-container{position:absolute;pointer-events:none}
  #pane .mu-container > *{position:absolute!important;border:0!important;padding:0!important;margin:0!important;opacity:0!important;min-height:0!important}
  #pane .mu-container > h1::before{content:"";position:absolute;left:var(--left)!important;top:var(--top)!important;width:var(--width)!important;height:var(--height)!important}
  #pane .mu-container .mu-content{position:absolute!important;transform:none!important}
  .mu-container>h1:first-of-type{anchor-name:--am-title}
  body{--editorColor:${api.dark ? '#ddd' : '#222'};}
`
document.head.append(sheet)
if (layer !== 'gallery') mount()

function mount() {
  const pane = document.createElement('div')
  pane.id = 'pane'
  pane.className = 'editor-wrapper document-body'
  const editor = document.createElement('div')
  editor.className = 'mu-container'
  pane.append(editor)
  document.body.append(pane)
  const filler = document.createElement('p')
  filler.append(document.createTextNode(' '))
  editor.append(filler)
  let selected = [new DOMRect()]
  let collapsed = true
  let focused = true
  const anchor = filler.firstChild
  // The adapter projects only geometry. No text from the real selection is available.
  const range = {
    commonAncestorContainer: anchor, startContainer: anchor, endContainer: anchor, startOffset: 0, endOffset: 1,
    getClientRects: () => selected, getBoundingClientRect: () => selected[0] ?? new DOMRect(),
    cloneRange: () => range, collapsed
  }
  document.getSelection = () => ({
    rangeCount: selected.length ? 1 : 0, isCollapsed: collapsed, anchorNode: anchor, focusNode: anchor,
    anchorOffset: 0, focusOffset: 1, getRangeAt: () => range
  })
  const motion = layer === 'motion' || layer === 'background' ? attachThemeMotion(pane, id, settings, pane, api.preview) : undefined
  const effect = layer === 'interaction' ? attachInteraction(pane, id, settings, cue => send('cue', cue),
    settings.reduce, settings.pause, () => focused) : undefined
  const headings: HTMLElement[] = []
  const hidden = document.createElement('div')
  hidden.style.display = 'none'
  pane.append(hidden)
  const targets = new Map<string, HTMLElement>()
  function place(node: HTMLElement, [x,y,w,h]: number[]) {
    Object.assign(node.style,{ left:x+'px', top:y+'px', width:w+'px', height:h+'px' })
  }
  function layout(value) {
    document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
    pane.toggleAttribute('data-haku-wind-only', value.wind)
    while (headings.length > value.headings.length) headings.pop()?.remove()
    value.headings.forEach(({box, art, text, slot}, i) => {
      let heading = headings[i]
      if (!heading) {
        heading = document.createElement('h1')
        heading.className='mu-atx-heading'
        const span = document.createElement('span')
        span.className = 'mu-content'
        heading.append(span)
        editor.insertBefore(heading, filler)
        headings.push(heading)
      }
      place(heading, box)
      place(heading.firstChild,[text[0]-box[0],text[1]-box[1],text[2],text[3]])
      heading.style.setProperty('--am-slot', String(slot))
      for(const [i,name] of ['left','top','width','height'].entries()) {
        heading.style.setProperty('--'+name, (art[i] - (i<2 ? box[i] : 0))+'px')
      }
    })
  }
  function dispatch(item) {
    focused = item.active
    let target = pane
    const {kind, box, x, y, name} = item
    if (kind === 'H1') {
      target = headings.find(el => Math.abs(el.getBoundingClientRect().top - box[1])<2) ?? pane
    } else if (['H2','H3','H4','H5','H6','BLOCKQUOTE','INPUT'].includes(kind)) {
      if (!targets.has(kind)) {
        const el = document.createElement(kind)
        if(kind === 'INPUT') {
          el.type = 'checkbox'
          el.className = 'mu-task-list-checkbox'
          const ul=document.createElement('ul')
          const li=document.createElement('li')
          li.append(el)
          ul.append(li)
          editor.append(ul)
        } else {
          if (kind === 'BLOCKQUOTE') el.className = 'mu-block-quote'
          editor.append(el)
        }
        targets.set(kind, el)
      }
      target = targets.get(kind)
      if(kind === 'INPUT') target.checked = !item.checked && name === 'click' || item.checked && name !== 'click'
      place(target,box)
    }
    const ctor = name.startsWith('pointer') ? PointerEvent : name === 'wheel' ? WheelEvent :
      ['input','beforeinput','change','compositionstart','compositionend'].includes(name) ? Event : MouseEvent
    const event = new ctor(name, {
      clientX:x,clientY:y,button:item.button,buttons:item.buttons,detail:item.detail,
      pointerType:item.device, isPrimary:true, pointerId:1, ctrlKey:item.modified, shiftKey:item.shift,
      bubbles:true, deltaX:item.dx,deltaY:item.dy
    })
    target.dispatchEvent(event)
  }
  api.listen(({type,value}) => {
    switch(type) {
      case 'layout': layout(value);break
      case 'event': dispatch(value);break
      case 'scroll': document.dispatchEvent(new Event('scroll'));break
      case 'blur': window.dispatchEvent(new Event('blur'));break
      case 'selection':
        selected = value.rows.map(row => new DOMRect(...row))
        collapsed = range.collapsed = value.collapsed
        document.dispatchEvent(new Event('selectionchange'))
        break
      case 'active': motion?.setActive(value);effect?.setActive(value);break
      case 'document': motion?.changeDocument();effect?.changeDocument(value.previous,value.slot);break
      case 'celebrate': effect?.celebrate(value);break
      case 'focus': effect?.focus();break
      case 'progress': effect?.bufferedScroll?.(value);break
    }
  })
}
