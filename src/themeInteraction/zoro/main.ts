import type { Api } from './api'
import { gallery } from './gallery'
import { interaction } from './interaction'
import { motion } from './motion'

export function mount(api: Api) {
  // Chromium paints an opaque canvas when an embedded page disagrees with its host's color scheme.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') gallery(api)
  else if (api.layer === 'interaction') interaction(api)
  else motion(api)
}
