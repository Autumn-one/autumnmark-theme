import { api } from './api'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import { interact } from './interact'

document.documentElement.style.colorScheme = 'light'

switch (api.layer) {
  case 'interaction':
    interact()
    break
  case 'gallery':
    gallery()
    break
  default: atmosphere()
}
