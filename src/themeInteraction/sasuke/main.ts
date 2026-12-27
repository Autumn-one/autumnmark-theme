import type { Plugin } from './api'
import { atmosphere } from './atmosphere'
import { interaction } from './interaction'
import { gallery } from './gallery'

export function mount(api: Plugin) {
  // Chromium paints an opaque canvas if the frame and its dark parent disagree on color scheme.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') {
    gallery(api)
    return
  }
  const pane = document.createElement('div')
  pane.id = 'pane'
  pane.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none'
  document.body.append(pane)
  if (api.layer === 'interaction') interaction(api, pane)
  else atmosphere(api, pane)
}
