import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import type { Plugin } from './host'
import { interaction } from './interaction'

export function mount(api: Plugin) {
  // Chromium paints an opaque canvas when an embedded document and its host use different color schemes.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') {
    gallery(api)
    return
  }
  const host = document.createElement('div')
  host.id = 'pane'
  document.body.append(host)
  if (api.layer === 'interaction') interaction(api, host)
  else atmosphere(api, host)
}
