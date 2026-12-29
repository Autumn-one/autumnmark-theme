import { api } from './api'
import { interaction } from './interaction'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'

document.documentElement.style.colorScheme = 'light'
if (api.layer === 'gallery') gallery()
else if (api.layer === 'interaction') interaction()
else atmosphere()
