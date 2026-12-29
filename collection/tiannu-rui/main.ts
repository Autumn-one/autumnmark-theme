import { api } from './api'
import { bindGestures } from './gestures'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'

document.documentElement.style.colorScheme = 'light'
document.body.style.height = '100vh'
if (api.layer === 'gallery') gallery()
else if (api.layer === 'interaction') {
  document.body.id = 'pane'
  bindGestures()
} else atmosphere()
