import { api } from './api'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import { interact } from './interaction'

document.documentElement.style.colorScheme = 'light'

switch (api.layer) {
  case 'interaction':
    interact()
    break
  case 'motion':
  case 'background':
    atmosphere()
    break
  case 'gallery':
    gallery()
    break
}
