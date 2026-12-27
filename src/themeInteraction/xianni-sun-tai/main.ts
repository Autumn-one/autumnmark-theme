import type { Plugin } from './api'
import { ambient } from './ambient'
import { gallery } from './gallery'
import { interact } from './interaction'

export function mount(api: Plugin) {
  // Chromium paints an opaque canvas when a sandboxed frame and its host use different color schemes.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') gallery(api)
  else if (api.layer === 'interaction') interact(api)
  else ambient(api)
}
