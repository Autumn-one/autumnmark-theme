import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { parse } from 'postcss'

const json = path => JSON.parse(readFileSync(path, 'utf8'))
const hash = data => createHash('sha256').update(data).digest('hex')
const surfaces = [['still', 'moving'], ['band', 'corner'], ['mark', 'end'], ['seal', 'landscape']]
const patterns = surfaces.map(() => new Set())
const tabMetrics = /^(?:padding.*|margin.*|font(?:-.*)?|line-height|letter-spacing|border(?:-(?:top|right|bottom|left|inline|block))?(?:-width)?|transform|translate|clip-path)$/
let checked = 0

function checkTabStyles(id, css) {
  const sheet = parse(css)
  const active = []
  sheet.walkRules(rule => {
    const selector = rule.selector
    if (!/mu-content-tab\b|mu-content-tabs-(bar|source)|mu-export-tablist/.test(selector)) return
    if (!/aria-selected|aria-pressed|:hover|:focus/.test(selector)) return
    if (/::(before|after)/.test(selector)) {
      const generated = rule.some(node => node.prop === 'content' && node.value !== 'none')
      if (generated) {
        assert(rule.some(node => node.prop === 'position' && node.value === 'absolute'), id + ' ' + selector)
        assert(rule.some(node => node.prop === 'pointer-events' && node.value === 'none'), id + ' ' + selector)
      }
      return
    }
    if (selector.includes('aria-selected')) active.push(selector)
    rule.walkDecls(decl => {
      assert.doesNotMatch(decl.prop, tabMetrics, id + ' ' + selector + ' changes ' + decl.prop)
    })
  })
  assert(active.some(selector => selector.includes('.mu-content-tab')), id + ' editor tab')
  assert(active.some(selector => selector.includes('.mu-export-tablist')), id + ' exported tab')
}

for (const entry of json('plugins.json').plugins) {
  const { id, revision } = entry
  const manifest = json(entry.manifest.path)
  checkTabStyles(id, manifest.styles.join('\n'))
  if (!existsSync(`collection/${id}/document.ts`)) continue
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
  checkTabStyles(entry.id, theme.css)
  assert(!/url\(|@import|am-file\(/i.test(theme.css))
  for (const block of ['.mu-thematic-break', '.mu-table-inner', '.mu-content-tab', '.toc-container']) {
    assert(theme.css.includes(block), block)
  }
}
console.log('Verified tab styles in all plugins, document layers in ' + checked + ' plugins and the CSS-only catalogue')
