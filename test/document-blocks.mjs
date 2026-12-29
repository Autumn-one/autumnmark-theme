import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { parse } from 'postcss'

const json = path => JSON.parse(readFileSync(path, 'utf8'))
const hash = data => createHash('sha256').update(data).digest('hex')
const surfaces = [['still', 'moving'], ['band', 'corner'], ['mark', 'end'], ['seal', 'landscape']]
const patterns = surfaces.map(() => new Set())
let checked = 0

for (const entry of json('plugins.json').plugins) {
  const { id, revision } = entry
  if (!existsSync(`collection/${id}/document.ts`)) continue
  const manifest = json(entry.manifest.path)
  const css = manifest.styles.at(-1)
  parse(css)
  assert.match(css, /\[data-motion-theme\]/)
  assert.match(css, /prefers-reduced-motion: no-preference/)
  assert.match(css, /data-motion-paused/)
  assert(!css.includes('url('))
  const images = new Map()
  for (const [, key, name] of css.matchAll(/am-file\((document\/([a-z]+)\.svg)\)/g)) {
    const media = manifest.files[key]
    assert.equal(media.path, `plugins/${id}/${revision}/${key}`)
    const source = readFileSync(media.path, 'utf8')
    assert.equal(hash(source), media.sha256, media.path)
    assert.match(source, /^<svg [^>]+>.+<\/svg>$/)
    assert(!/<script|<image|foreignObject|undefined|NaN/i.test(source), media.path)
    images.set(name, source.replace(/^<svg[^>]+>/, ''))
  }
  checked++
  if (!images.has('still')) {
    assert.deepEqual([...images.keys()].sort(), ['band', 'moving'])
    assert(!css.includes('.mu-thematic-break:not(.mu-active)::before'))
    assert(css.includes('height: max(2.5em, 42px)'))
    continue
  }
  assert.equal(images.size, 9, id)
  for (const [i, names] of surfaces.entries()) {
    assert(names.every(name => images.has(name)), id)
    const signature = names.map(name => images.get(name)).join('/')
    assert(!patterns[i].has(signature), id + ' duplicates ' + names.join('/'))
    patterns[i].add(signature)
  }
}

for (const entry of json('catalog.json').themes) {
  const file = readFileSync(entry.path)
  assert.equal(hash(file), entry.sha256)
  const theme = JSON.parse(file)
  assert.equal(theme.base, entry.base)
  if (entry.id !== 'moss-trail') continue
  parse(theme.css)
  assert(!/url\(|@import|am-file\(/i.test(theme.css))
  for (const block of ['.mu-thematic-break', '.mu-table-inner', '.mu-content-tab', '.toc-container']) {
    assert(theme.css.includes(block), block)
  }
}
console.log('Verified document layers in ' + checked + ' plugins and the CSS-only catalogue')
