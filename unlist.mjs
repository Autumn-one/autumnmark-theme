import { readFileSync, writeFileSync, renameSync, existsSync, readdirSync, lstatSync, realpathSync, unlinkSync, rmdirSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import assert from 'node:assert/strict'

const root = realpathSync(import.meta.dirname)
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const read = file => JSON.parse(readFileSync(file, 'utf8'))
const collection = join(root, 'collection.json')
const index = join(root, 'plugins.json')
const ids = read(collection)
const data = read(index)
const purge = process.argv.includes('--purge')
const remove = new Set(process.argv.slice(2).filter(arg => arg !== '--purge'))
assert(remove.size > 0, 'Pass the plugin IDs to unlist')
for (const id of remove) {
  assert(idPattern.test(id), 'Invalid ID')
  assert(ids.includes(id) || (purge && existsSync(join(root, 'collection', id))), 'Unknown plugin ' + id)
}

function checkedPath(relative) {
  const path = resolve(root, relative)
  assert(path.startsWith(root + sep) && realpathSync(path) === path, 'Refusing an external or linked path ' + relative)
  assert(!lstatSync(path).isSymbolicLink(), 'Refusing a symbolic link')
  return path
}

function allFiles(folder, result = []) {
  for (const name of readdirSync(checkedPath(folder))) {
    const path = folder + '/' + name
    const entry = lstatSync(checkedPath(path))
    if (entry.isDirectory()) allFiles(path, result)
    else {
      assert(entry.isFile())
      result.push(path)
    }
  }
  result.push(folder)
  return result
}

function planPurge() {
  const owned = new Set()
  const retained = new Set()
  const folders = []
  const record = (id, source) => {
    assert(/^src\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(?:vue|ts|css|webp|svg|png|avif|ttf|woff2|ogg)$/.test(source))
    if (remove.has(id)) owned.add(source)
    else retained.add(source)
  }
  const authors = readdirSync(checkedPath('collection'))
  for (const id of ids) assert(authors.includes(id), 'Missing source ' + id)
  for (const id of authors) {
    assert(idPattern.test(id))
    const dir = 'collection/' + id
    if (!existsSync(join(root, dir, 'plugin.json')) || !existsSync(join(root, dir, 'main.js'))) {
      for (const path of read(checkedPath(dir + '/inputs.json'))) record(id, path)
    }
    if (remove.has(id)) folders.push(dir)
  }
  for (const id of readdirSync(checkedPath('plugins'))) {
    assert(idPattern.test(id))
    const dir = 'plugins/' + id
    for (const revision of readdirSync(checkedPath(dir))) {
      assert(/^[1-9]\d*$/.test(revision))
      const manifest = read(checkedPath(dir + '/' + revision + '/manifest.json'))
      assert.equal(id, manifest.id)
      for (const file of Object.values(manifest.files)) {
        if (file.path.startsWith('src/')) record(id, file.path)
        else assert(file.path.startsWith(dir + '/') || file.path.startsWith('collection/' + id + '/'))
      }
    }
    if (remove.has(id)) folders.push(dir)
  }
  const targets = new Set(folders.flatMap(dir => allFiles(dir)))
  for (const file of owned) {
    if (!retained.has(file)) targets.add(file)
  }
  return [...targets].map(checkedPath).sort((a, b) => b.length - a.length)
}

const targets = purge ? planPurge() : []
function save(file, json) {
  writeFileSync(file + '.tmp', JSON.stringify(json, null, 2) + '\n', { flag: 'wx' })
  renameSync(file + '.tmp', file)
}
save(collection, ids.filter(id => !remove.has(id)))
save(index, { ...data, plugins: data.plugins.filter(item => !remove.has(item.id)) })
for (const target of targets) {
  if (lstatSync(target).isDirectory()) rmdirSync(target)
  else unlinkSync(target)
}
console.log('Unlisted', [...remove].join(', '), 'Removed paths', targets.length)
console.log('No history was rewritten. Rebuild, verify and review the diff before publishing.')
