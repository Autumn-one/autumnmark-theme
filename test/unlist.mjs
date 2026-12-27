import { mkdtempSync, cpSync, readFileSync, rmSync, existsSync, realpathSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const root = realpathSync(resolve(import.meta.dirname, '..'))
const dir = mkdtempSync(join(root, '.unlist-test-'))
const read = (name, location = dir) => JSON.parse(readFileSync(join(location, name)))
const run = (...args) => execFileSync(process.execPath, args, { cwd: dir, windowsHide: true, stdio: 'inherit' })
try {
  for (const name of ['plugins.json', 'collection.json', 'unlist.mjs', 'build.mjs', 'compile.mjs', 'src', 'plugins', 'collection']) {
    cpSync(join(root, name), join(dir, name), { recursive: true })
  }
  const before = read('plugins.json')
  const first = before.plugins.find(item => item.id === 'youji') ?? before.plugins[0]
  if (first) {
    run('unlist.mjs', first.id)
    const expected = before.plugins.filter(item => item.id !== first.id)
    assert.deepEqual(read('plugins.json').plugins, expected)
    assert.deepEqual(read('collection.json'), expected.map(item => item.id))
    assert.deepEqual(read('plugins.json', root), before)
    assert(existsSync(join(dir, first.manifest.path)))
    run('unlist.mjs', '--purge', first.id)
    assert(!existsSync(join(dir, 'collection', first.id)))
    assert(!existsSync(join(dir, 'plugins', first.id)))
    if (first.id === 'youji') {
      assert(!existsSync(join(dir, 'src/themeInteraction/youji/index.ts')))
      assert(!existsSync(join(dir, 'src/assets/themes/youji.theme.css')))
      assert(!existsSync(join(dir, 'src/themeCovers/art/youji-2.webp')))
      if (expected.length) assert(existsSync(join(dir, 'src/themeAudio/sounds/chime.ogg')))
    }
    run('build.mjs', '--check')
    const more = expected.map(item => item.id).filter(id => !['haku', 'monv', 'gear-fourth'].includes(id))
    if (more.length) {
      run('unlist.mjs', '--purge', ...more)
      run('build.mjs', '--check')
    }
    const last = read('collection.json')
    if (last.length) {
      run('unlist.mjs', '--purge', ...last)
      run('build.mjs', '--check')
      assert.equal(read('plugins.json').plugins.length, 0)
    }
  }
  console.log('Verified withdrawal and source cleanup in an isolated catalog')
} finally {
  assert.equal(dirname(realpathSync(dir)), root)
  rmSync(dir, { recursive: true, force: true })
}
