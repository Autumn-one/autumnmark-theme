import type { API } from './api'
import { gallery } from './gallery'
import { interact } from './interaction'
import { atmosphere } from './motion'

export function mount(api: API) {
  // The editor must remain visible through Chromium's transparent plugin frames.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') gallery(api)
  else if (api.layer === 'interaction') interact(api)
  else atmosphere(api)
}
