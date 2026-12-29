import { api } from './api'
import { gallery } from './gallery'
import { gestures } from './gestures'
import { breeze } from './breeze'

document.documentElement.style.colorScheme = 'light'
if (api.layer === 'interaction') gestures()
else if (api.layer === 'gallery') gallery()
else breeze()
