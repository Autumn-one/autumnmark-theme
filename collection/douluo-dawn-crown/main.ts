import { api } from './api'
import { atmosphere } from './atmosphere'
import { interaction } from './interaction'
import { gallery } from './gallery'

document.documentElement.style.colorScheme = 'light'
switch (api.layer) {
  case 'background':
  case 'motion':
    atmosphere()
    break
  case 'interaction':
    interaction()
    break
  case 'gallery':
    gallery()
    break
}
