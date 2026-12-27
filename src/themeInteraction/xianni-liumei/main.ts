import type { Plugin } from './api'
import { gallery } from './gallery'
import { interaction } from './interaction'
import { motion } from './motion'

export function mount(api: Plugin) {
  // Chromium gives cross-origin frames an opaque backing when their color scheme differs from the editor.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') gallery(api)
  else if (api.layer === 'interaction') {
    const host = document.createElement('div')
    host.id = 'pane'
    document.body.append(host)
    interaction(api, host)
  } else motion(api)
}
