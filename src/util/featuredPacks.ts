const media = Object.fromEntries(Object.entries(window.themePlugin.media).map(([key, url]) => [
  key.replace(/^assets\/themes\//, ''), url
]))
const pack = { revision: 1, media }
export const featuredPack = async () => pack
export const cachedPack = () => pack
export const onFeaturedUpdate = () => {}
