import type { Plugin } from './api'
import { atmosphere } from './atmosphere'
import { interaction } from './interaction'
import { gallery } from './gallery'

const api = (window as Window & typeof globalThis & { themePlugin: Plugin }).themePlugin
document.documentElement.style.colorScheme = 'light'
document.body.style.height = '100vh'
if (api.layer === 'gallery') gallery(api)
else if (api.layer === 'interaction') interaction(api)
else atmosphere(api)
