import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve, dirname } from 'node:path'
import { build } from 'esbuild'
import { compile } from './compile.mjs'
import assert from 'node:assert/strict'

process.chdir(import.meta.dirname)
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
const json = file => JSON.parse(read(file))
const hash = data => createHash('sha256').update(data).digest('hex')
const check = process.argv.includes('--check')
const ids = json('collection.json')
assert.equal(new Set(ids).size, ids.length)
for (const id of ids) assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))
const plugins = []
const output = (path, value) => {
  const bytes = typeof value === 'string' ? Buffer.from(value) : Buffer.from(JSON.stringify(value, null, 2) + '\n')
  if (check) assert(readFileSync(path).equals(bytes), 'Stale output ' + path)
  else {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, bytes)
  }
  return fileInfo(path)
}
const fileInfo = path => {
  const bytes = readFileSync(path)
  assert(bytes.length > 0 && bytes.length <= 8 * 1024 ** 2, path)
  return { path, bytes: bytes.length, sha256: hash(bytes) }
}

const usesTemplates = ids.some(id => existsSync('collection/' + id + '/source.json'))
const result = usesTemplates ? await build({
  absWorkingDir: import.meta.dirname,
  entryPoints: ['src/themeCovers/library.ts'], write: false, bundle: true, format: 'esm',
  plugins: [{ name: 'templates', setup(b) {
    b.onResolve({ filter: /@shared\/themeExperience/ }, () => ({ path: resolve('src/experience.ts') }))
    b.onResolve({ filter: /\?raw$/ }, args => ({ path: resolve(args.resolveDir, args.path.slice(0, -4)) }))
  } }], loader: { '.css': 'text' }
}) : null
const templates = result && await import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64'))

// Document drawings are build inputs only. An installed plugin needs just its own CSS and revisioned SVGs.
const illustrated = ids.filter(id => existsSync(`collection/${id}/document.ts`))
const documents = new Map()
if (illustrated.length) {
  const compiled = await build({
    absWorkingDir: import.meta.dirname, write: false, bundle: true, format: 'esm',
    stdin: {
      resolveDir: import.meta.dirname,
      contents: [
        "export { renderDocument } from './src/documentBlocks/render.ts'",
        ...illustrated.map((id, i) => `export { default as art${i} } from './collection/${id}/document.ts'`)
      ].join('\n')
    }
  })
  const drawings = await import('data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64'))
  const blocks = read('src/documentBlocks/blocks.css')
  const feedback = read('src/documentBlocks/feedback.css')
  illustrated.forEach((id, i) => {
    documents.set(id, write => drawings.renderDocument(drawings['art' + i], write, blocks, feedback))
  })
}

const tabStyles = read('src/documentBlocks/tabs.css')

function addDocument(id, directory, files, styles) {
  styles.unshift(tabStyles)
  const render = documents.get(id)
  if (!render) return
  const layer = render((key, svg) => {
    assert(/^document\/[a-z]+\.svg$/.test(key) && !files[key], key)
    files[key] = output(directory + '/' + key, svg)
  })
  assert(layer.length <= 65536 && !/url\(|@import|<\/style|https?:|undefined/i.test(layer), id)
  for (const [, key] of layer.matchAll(/am-file\(([\w./-]+)\)/g)) assert(files[key], id + ': ' + key)
  styles.push(layer)
}

function covers(id, { fullWidth = id === 'monv', rotateAll = id === 'bijuu', fitTitles }) {
  if (!templates.hasCovers(id)) return
  const slots = templates.availableSlots(id).map(slot => {
    const rule = templates.coverRules({ order: [slot], pins: {} }, [{ key: 'a' }], id)
    const [item, ...rest] = rule.split(/\n(?=\.(?:mu-container|mu-editor))/)
    return { item, after: rest.filter(line => line.includes(':nth-child')).join('\n'),
      first: rest.filter(line => !line.includes(':nth-child')).join('\n') }
  })
  const title = text => templates.titleLayoutRules(id, [{ title: text }])
  const lettering = templates.coverLettering(id)
  const names = id === 'gear-fourth' ? ['四档', '大猿王枪', '坦克人', '蛇人', '王蛇'] :
    id === 'shanks' ? [lettering, '神避'] : lettering ? [lettering] : []
  const limit = Array.from({ length: 12 }, (_, i) => i).find(i => title('a'.repeat(i)))
  const fit = fitTitles ?? ['gear-fourth', 'double-pupils', 'bijuu', 'yun-xi'].includes(id)
  return {
    slots, lettering, all: rotateAll, fullWidth,
    matches: names.map(name => ({ name, rule: title(name) })),
    fit, limit: fit ? undefined : limit, long: fit ? '' : title('a'.repeat(12)),
    vertical: id === 'seven-gods' ? title('山河日月') : '',
    wind: id === 'haku', paper: id === 'tempest' ? read('src/assets/themes/tempest-paper.css') : ''
  }
}

async function publish(id) {
  const home = 'collection/' + id
  const source = json(home + '/source.json')
  const { revision, name, keywords, dark, background, author, scene, gallery, sidebar, hint, writing } = source
  assert.equal(source.id, id)
  const entry = { id, revision, api: 1, minAppVersion: '0.32.16', name, author, dark, background, keywords }
  const directory = 'plugins/' + id + '/' + revision
  const files = {}
  // Keep the keys used by CSS stable while earlier manifests still point to the original artwork.
  const asset = (key, fallback) => {
    const override = source.assetOverrides?.[key]
    return fileInfo(override ? home + '/' + override : fallback)
  }
  const media = key => {
    if (!files[key]) files[key] = asset(key, 'src/' + key)
    return 'am-file(' + key + ')'
  }
  const styles = []
  const style = (css, prefix = 'assets/themes') => {
    css = css.replace(/url\(\s*['"]\.\/([\w/-]+\.(?:svg|webp|woff2|ttf))\?inline['"]\s*\)/g,
      (_, file) => media(prefix + '/' + file))
    css = css.replace(/url\("data:image\/svg\+xml,([^"\\]*)"\)/gi, (_, encoded) => {
      const path = directory + '/art-' + hash(encoded).slice(0, 16) + '.svg'
      files[path] = output(path, decodeURIComponent(encoded))
      return 'am-file(' + path + ')'
    })
    assert(!/url\(|@import|<\/style/i.test(css), id + ' unresolved CSS')
    assert(css.length < 65536, id)
    styles.push(css)
  }
  if (existsSync(home + '/preview.svg')) files['preview.svg'] = fileInfo(home + '/preview.svg')
  const preview = asset('preview.png', home + '/preview.png')
  files['preview.png'] = preview
  for (const key of source.media) media(key)
  const tracks = new Set([...source.audio, 'paper', 'chime', 'pines', 'spring', 'orbit', 'flight', 'midnight', 'theatre', 'rift', 'reunion'])
  for (const key of tracks) media('themeAudio/sounds/' + key + '.ogg')
  const cover = covers(id, source)
  for (const key of source.styles) style(read('src/assets/themes/' + key + '.css'))
  if (cover) {
    style(read('src/assets/themes/covers.css'))
    const vars = Object.fromEntries(source.media.map(key => [key.replace(/^assets\/themes\//, ''), media(key)]))
    style(templates.coverImages(id, vars).replace(/url\("(am-file\([^)]+\))"\)/g, '$1'))
    const side = vars['anime/' + id + '-side.webp']
    if (side) style(':root{--scene-side:' + side + '}')
  } else if (existsSync(home + '/preview.svg')) {
    style(':root{--sidebar-landscape:am-file(preview.svg)}')
  }
  if (id === 'kimimaro') style(read('src/themeMotion/kimimaro.css'), 'themeMotion')
  const code = await compile(source, media)
  for (const other of ids) {
    if (other === id) continue
    assert(!code.js.includes(JSON.stringify(other)), id + ' imports another plugin: ' + other)
    assert(!Object.keys(files).some(path => path.startsWith('themeCovers/art/' + other + '-')), id + ' includes foreign cover art')
  }
  const inputs = new Set(code.modules)
  for (const key of source.styles) inputs.add('src/assets/themes/' + key + '.css')
  if (cover) inputs.add('src/assets/themes/covers.css')
  if (id === 'kimimaro') inputs.add('src/themeMotion/kimimaro.css')
  if (id === 'tempest') inputs.add('src/assets/themes/tempest-paper.css')
  if (id === 'akatsuki-night') inputs.add('src/assets/themes/akatsuki-night.svg')
  output(home + '/inputs.json', [...inputs].sort())
  files['main.js'] = output(directory + '/main.js', code.js)
  for (const text of code.styles) style(text)
  addDocument(id, directory, files, styles)
  const strings = json(home + '/strings.json')
  const labels = Object.fromEntries(Object.entries(strings).map(([lang, data]) => [lang, {
    scores: data.scores, hint: data.experience[hint], names: data.covers[id], compare: data.experience.bijuu?.compare
  }]))
  const samples = { en: read(home + '/en.md'), zh: read(home + '/zh.md') }
  const options = { gallery, sidebar, illustratedSample: id === 'sand-bone', writing, cover, labels, samples, scene, reset: id === 'kimimaro' ? 'am-bone-' : undefined,
    link: id.startsWith('valley-') ? 'valley' : undefined,
    cues: id === 'seven-gods' ? { wheel: 'skyfall', circle: 'altar', middle: 'shatter' } : source.cues }
  const manifest = output(directory + '/manifest.json', { id, api: 1, revision, options, styles, files: Object.fromEntries(Object.entries(files).sort(([a],[b]) => a < b ? -1 : 1)) })
  assert(manifest.bytes <= 1024 ** 2 && Object.keys(files).length <= 512)
  assert(Object.values(files).reduce((size, item) => size + item.bytes, manifest.bytes) <= 32 * 1024 ** 2)
  return { ...entry, manifest, preview }
}
for (const id of ids) {
  const home = 'collection/' + id
  if (existsSync(home + '/plugin.json')) {
    const { entry, styles, options, media, audio = [], assetOverrides } = json(home + '/plugin.json')
    assert.equal(entry.id, id)
    const directory = 'plugins/' + id + '/' + entry.revision
    const typed = !existsSync(home + '/main.js') && existsSync(home + '/main.ts')
    const local = typed ? ['preview.png', ...media] : ['main.js', 'preview.png', ...media]
    const files = Object.fromEntries(local.map(key => [key, fileInfo(home + '/' + (assetOverrides?.[key] ?? key))]))
    if (typed) {
      const result = await build({
        entryPoints: [home + '/main.ts'], inject: [resolve('src/selectionClip.ts')], bundle: true, format: 'iife', target: 'chrome130',
        minify: true, metafile: true, write: false
      })
      files['main.js'] = output(directory + '/main.js', result.outputFiles[0].text)
      const inputs = Object.keys(result.metafile.inputs).filter(path => path.startsWith('src/'))
      output(home + '/inputs.json', inputs.sort())
    }
    if (!styles.length && existsSync(home + '/theme.css')) styles.push(read(home + '/theme.css'))
    addDocument(id, directory, files, styles)
    for (const track of audio) {
      const key = 'themeAudio/sounds/' + track + '.ogg'
      files[key] = fileInfo('src/' + key)
    }
    const manifest = output(directory + '/manifest.json', { id, api: 1, revision: entry.revision, options, styles, files })
    plugins.push({ ...entry, api: 1, manifest, preview: files['preview.png'] })
  } else plugins.push(await publish(id))
}
const index = output('plugins.json', { version: 1, plugins })
assert(index.bytes < 1024 ** 2)
console.log((check ? 'Verified ' : 'Built ') + plugins.length + ' plugins')
