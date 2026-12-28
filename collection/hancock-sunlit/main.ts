import { api } from './api'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import { interaction } from './interaction'

document.documentElement.style.colorScheme = 'light'
if (api.layer === 'gallery') gallery()
else if (api.layer === 'interaction') interaction()
else atmosphere()
