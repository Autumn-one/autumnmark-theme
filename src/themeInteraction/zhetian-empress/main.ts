import { gallery } from './gallery'
import { interaction } from './input'
import { atmosphere } from './motion'
import type { Plugin } from './host'

export function mount(api: Plugin) {
  // Chromium needs matching color schemes for the editor to show through the frame.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') {
    gallery(api)
    return
  }
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  if (api.layer === 'interaction') interaction(api, pane)
  else atmosphere(api, pane)
}
