import { api } from './api'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import { interact } from './interact'

document.documentElement.style.colorScheme = 'light'
const font = api.media['brush.woff2']
if (font && (api.layer === 'gallery' || api.layer === 'interaction')) {
  const brush = new FontFace('Qingshui', 'url(' + font + ')')
  document.fonts.add(brush)
  void brush.load()
}

switch (api.layer) {
  case 'interaction':
    interact()
    break
  case 'gallery':
    gallery()
    break
  default: atmosphere()
}
