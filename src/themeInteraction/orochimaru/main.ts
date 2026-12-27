import type { Plugin } from './api'
import { gallery } from './gallery'
import { interaction } from './interaction'
import { motion } from './motion'

export function mount(api: Plugin) {
  // Chromium only composites transparent frames over a host with a matching color scheme.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') {
    gallery(api)
    return
  }
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  if (api.layer === 'interaction') interaction(api, pane)
  else motion(api, pane)
}
