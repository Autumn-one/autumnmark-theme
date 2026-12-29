import type { Plugin } from './api'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import { interaction } from './interaction'

declare global {
  interface Window {
    themePlugin: Plugin
  }
}

const api = window.themePlugin
document.documentElement.style.colorScheme = 'light'
if (api.layer === 'gallery') gallery(api)
else if (api.layer === 'interaction') interaction(api)
else atmosphere(api)
