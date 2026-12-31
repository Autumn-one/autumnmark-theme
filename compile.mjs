import { existsSync, readFileSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { build } from 'esbuild'
import { compileScript, parse } from '@vue/compiler-sfc'
import ts from 'typescript'
import postcss from 'postcss'

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
const pathOf = path => relative(resolve('src'), path).replaceAll('\\', '/')
const ids = JSON.parse(read(resolve(import.meta.dirname, 'collection.json')))
const groups = {
  anime: ['bleach', 'attack-on-titan', 'inuyasha'], boneSpurs: ['kimimaro'],
  heaven: ['xianni-heaven'], moon: ['xianni-moon'], danxin: ['xianni-danxin'], teng: ['xianni-teng'],
  mar: ['mar-heaven'], geass: ['code-geass'], huang: ['huang-tiandi'], willow: ['willow-god'],
  fireMulberry: ['huo-linger'], marineford: ['marineford-embers'], tianya: ['tianya-dance'],
  namek: ['namek-awakening'], valley: ['valley-scar', 'valley-rift', 'valley-reunion'],
  valleyScar: ['valley-scar'], storm: ['valley-scar'], hinataInk: ['hinata'], pineInk: [],
  'akatsuki-night': ['akatsuki-night'], 'after-school': ['shonan-summer', 'august-story', 'merry-voyage'],
  xianni: ids.filter(id => id.startsWith('xianni-'))
}
const belongs = (name, id) => {
  const member = groups[name] ?? [name.replace(/[A-Z]/g, c => '-' + c.toLowerCase())]
  return member.includes(id)
}
const table = new Map()
function sourceTree(file) {
  if (!table.has(file)) table.set(file, ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true))
  return table.get(file)
}

// Specialize the original dispatch tables before bundling so unrelated artwork and methods never enter the graph.
function specialize(file, { id, scene }) {
  const root = sourceTree(file)
  const edits = []
  const replace = (n, text) => edits.push([n.getStart(root), n.end, text])
  const key = pathOf(file)
  const shared = /^(?:themeInteraction\/[^/]+\.ts|themeMotion\/(?:index|scene|coverMotion)\.ts)$/.test(key)
  // Even dead branches change esbuild's identifier frequencies and invalidate other published bundles.
  const foreignEffect = test => {
    if (!ts.isBinaryExpression(test)) return false
    if (test.operatorToken.kind === ts.SyntaxKind.BarBarToken) return foreignEffect(test.left) && foreignEffect(test.right)
    return test.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken &&
      test.left.getText(root) === 'scene.effect' && ts.isStringLiteral(test.right) && test.right.text !== scene.effect
  }
  const visit = n => {
    if (shared && ts.isIfStatement(n) && ts.isBlock(n.parent) && !n.elseStatement && foreignEffect(n.expression)) {
      replace(n, '')
      return
    }
    if (shared && ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.BarBarToken &&
      ts.isIdentifier(n.right) && foreignEffect(n.left)) {
      replace(n, n.right.getText(root))
      return
    }
    if (ts.isVariableStatement(n) && /^themeInteraction\/designs\/(?:legends|winter|blades|valley|summer)\.ts$/.test(key) &&
      n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) {
      const first = n.declarationList.declarations[0].name.getText(root)
      if (first !== id.replace(/-(\w)/g, (_, c) => c.toUpperCase())) {
        replace(n, '')
        return
      }
    }
    if (ts.isVariableDeclaration(n) && n.initializer) {
      let table = n.initializer
      while (ts.isAsExpression(table) || ts.isSatisfiesExpression(table)) table = table.expression
      const owner = n.name.getText(root)
      if (['accents', 'reactions', 'designs', 'duels'].includes(owner) || (owner === 'durations' && key === 'themeInteraction/anime/response.ts') || (owner === 'scenes' && key !== 'themeMotion/storm.ts')) {
        const target = owner === 'reactions' ? scene.effect : id
        const members = table.properties.filter(prop => prop.name?.getText(root).replace(/['"]/g, '') === target)
        replace(n.initializer, '{' + members.map(prop => prop.getText(root)).join(',') + '}')
        return
      }
    }
    if (ts.isSwitchStatement(n) && key === 'themeMotion/scene.ts') {
      const options = n.caseBlock.clauses
      const from = options.findIndex(c => c.expression?.text === id)
      let to = from
      while (to >= 0 && options[to] && !options[to].statements.length) to++
      replace(n.caseBlock, from < 0 ? '{}' : '{' + options[to].getText(root).replace(/^case '[^']+':/, `case '${id}':`) + '}')
      return
    }
    if ((shared || key.startsWith('themeInteraction/anime/')) && ts.isBinaryExpression(n) && ts.isStringLiteral(n.right) &&
      [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(n.operatorToken.kind)) {
      const name = n.left.getText(root)
      const value = ['scene.effect', 'preset.effect', 'effect'].includes(name) ? scene.effect :
        ['id', 'theme', 'base'].includes(name) ? id : undefined
      if (value !== undefined) {
        replace(n, String((value === n.right.text) === (n.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken)))
        return
      }
    }
    if (key === 'themeInteraction/designs/winter.ts' && ts.isExportDeclaration(n) && id !== 'kimimaro') {
      replace(n, '')
      return
    }
    if (ts.isImportDeclaration(n) && n.moduleSpecifier.text.startsWith('../akatsukiNight/') && id !== 'akatsuki-night') {
      replace(n, '')
      return
    }
    if (ts.isImportDeclaration(n) && (shared || key === 'themeInteraction/designs/winter.ts' &&
      /(?:themeMotion\/fujihana|\/sunward)$/.test(n.moduleSpecifier.text))) {
      const dest = n.moduleSpecifier.text.replace(/^\.\.\/\.\.\//, '../')
      const base = dest.endsWith('/sunward') ? 'hinata' : dest.match(/^(?:\.\/|\.\.\/(?:themeInteraction|themeMotion)\/)([\w-]+)/)?.[1]
      if (base && !['arcs','canvas','sprite','designs','pointer','pointerArt','pointerPath','selection','hoverTrail',
        'paint','scene','coverMotion','preferences','motion','duelGallery'].includes(base) && !belongs(base, id)) {
        const imports = n.importClause?.namedBindings?.elements?.filter(e => !e.isTypeOnly) ?? []
        replace(n, imports.map(e => {
          const name = e.name.text
          const empty = name === 'moves' ? '{click:{},double:{},context:{},save:{},reward:{},chapter:{}}' : '{}'
          return 'const ' + name + '=' + empty + '\n'
        }).join(''))
        return
      }
    }
    ts.forEachChild(n, visit)
  }
  visit(root)
  let text = root.text
  for (const [start, end, replacement] of edits.reverse()) text = text.slice(0, start) + replacement + text.slice(end)
  return text.replaceAll('sessionStorage.', 'window.themePlugin.state.')
}

function motionCss(text, id) {
  const root = postcss.parse(text)
  root.walkRules(rule => {
    const selectors = rule.selectors.filter(selector =>
      [...selector.matchAll(/data-(?:motion-theme|sidebar-motion)=['"]([^'"]+)/g)].every(m => m[1] === id))
    if (selectors.length) rule.selectors = selectors
    else rule.remove()
  })
  return root.toString()
}

const components = new Map()
function component(path) {
  if (!components.has(path)) {
    const { descriptor } = parse(read(path), { filename: path })
    const { content } = compileScript(descriptor, { id: 'gallery', inlineTemplate: true })
    components.set(path, { content, style: descriptor.styles.map(s => s.content).join('\n') })
  }
  return components.get(path)
}

export async function compile(source, media) {
  const { id, gallery } = source
  const runtime = source.runtime ?? './run'
  const entry = gallery === 'compare' ? 'bijuuGallery' : 'effectGallery'
  const styles = []
  const result = await build({
    absWorkingDir: import.meta.dirname,
    inject: [resolve('src/selectionClip.ts')],
    stdin: {
      resolveDir: resolve('src'), loader: 'ts',
      contents: source.standalone ? `import { mount } from './themeInteraction/${id}/main'
        mount(window.themePlugin)` : `import ${JSON.stringify(runtime)}
      ${gallery ? `import { createApp } from 'vue'
      import Gallery from './themeCovers/${entry}.vue'
      if (window.themePlugin.layer === 'gallery') {
        const gallery = createApp(Gallery, {base: '${id}'}).mount('#gallery')
        document.addEventListener('close', () => window.themePlugin.send('close'), true)
        gallery.open(window.themePlugin.slot, window.themePlugin.compare)
      }` : ''}`
    },
    define: { 'process.env.NODE_ENV': '"production"', __VUE_OPTIONS_API__: 'false', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' },
    format: 'iife', target: 'chrome130', treeShaking: true, minify: true, legalComments: 'inline',
    bundle: true, metafile: true, write: false, logLevel: 'silent',
    plugins: [{ name: 'collection', setup(b) {
      b.onResolve({ filter: /^\.\.?\// }, args => {
        if (!args.resolveDir || !args.importer || args.path === runtime || args.path.includes('?')) return
        const base = resolve(args.resolveDir, args.path)
        if (!base.startsWith(resolve('src'))) return
        const path = [base + '.ts', resolve(base, 'index.ts')].find(existsSync)
        if (path) return {path,sideEffects:false}
      })
      b.onResolve({ filter: /^plugin-labels$/ }, () => ({path:resolve('collection',id,'strings.json')}))
      b.onResolve({ filter: /^(@shared\/themeExperience|common\/theme|vue-i18n)$/ }, args => ({ path: args.path, namespace: 'api' }))
      b.onLoad({ filter: /.*/, namespace: 'api' }, ({path}) => ({
        contents: path === 'vue-i18n' ? 'export function useI18n(){return {t:window.themePlugin.translate}}' :
          path === 'common/theme' ? `export const featuredThemes=[{id:'${id}'}], isDarkThemeId=()=>${source.dark},isFeaturedTheme=()=>true` :
          `export const gestureKeys=['charge','wheel','flick','circle','dwell','stroke','middle','arrival','departure','combo','selection'];export const isAnimeTheme=()=>${belongs('anime', id)}`
      }))
      b.onResolve({filter: /\?(?:raw|inline|url)$/}, a => ({ path: resolve(a.resolveDir, a.path.split('?')[0]), namespace:'asset' }))
      b.onLoad({filter: /.*/,namespace:'asset'}, a => {
        const file = pathOf(a.path)
        if (file.endsWith('.css')) return {contents:read(a.path),loader:'text'}
        if (file.endsWith('.svg')) return {contents:read(a.path),loader:'text'}
        if (file.startsWith('themeInteraction/') && !belongs(file.split('/')[1], id)) return {contents:'export default null'}
        media(file)
        return {contents:'export default window.themePlugin.media[' + JSON.stringify(file) + ']'}
      })
      b.onLoad({filter:/\.css$/}, a => {
        const css = motionCss(read(a.path), id)
        styles.push([pathOf(a.path),css])
        return {contents:'',loader:'js'}
      })
      b.onLoad({filter:/\.vue$/}, a => {
        const { content, style } = component(a.path)
        const own = postcss.parse(style)
        own.walkRules(rule => {
          const owner = /\.([\w-]+)-gallery\b/.exec(rule.selector)?.[1]
          if (owner && owner !== id && owner !== 'effect') rule.remove()
        })
        const scoped = content.replace(/^import .*? from ['"]\.\.\/themeInteraction\/([\w-]+).*?['"]\s*$/gm,
          (statement, name) => name === 'duelGallery' || name === 'pointerPath' || belongs(name, id) ? statement : '')
        let code = scoped.replace(/(?:__props|props|base|_ctx)\.?base\s*===\s*'([^']+)'/g, (_, value) => String(value === id))
          .replace(/\bbase\s*===\s*'([^']+)'/g, (_, value) => String(value === id))
        code = code.replace(/\b(?:__props|props|\$props|_ctx|__props\.base)\.base\s*(!==|===)\s*['"]([^'"]+)['"]/g,
          (_, op, value) => String((id === value) === (op === '===')))
        code = code.replace(/const group = (\{[^\n]+\})\[base\]/, () => 'const group = ' + JSON.stringify(source.hint?.replace('Hint', 'Effects')))
        if (id !== 'youji') {
          code = code.replace(/if \(trace\) \{/g, 'if (false) {')
            .replace(/function drawCircle\([^]*?(?=function pause\()/, 'function drawCircle() {}\n')
        }
        if (id !== 'tempest') code = code.replace(/return tempestEffects\.map\([^]*?(?=\n\})/, 'return []')
        if (id !== 'xianni-danxin') code = code.replace(/\.\.\.timing, charge: timing.charge \+ timing.release, scene: 2120/, '')
        if (id !== 'youji') code = code.replace('comparing.value ? compareCircles', 'false ? compareCircles')
        const addSheet = `const sheet=document.createElement("style");sheet.textContent=${JSON.stringify(own.toString())};document.head.append(sheet);`
        // Gallery canvas sizing would also shrink the editor's pointer and background layers.
        const install = `if(window.themePlugin.layer==="gallery"){${addSheet}}`
        return {contents:install+'\n'+code,loader:'ts'}
      })
      b.onLoad({filter:/\.ts$/}, a => ({contents:specialize(a.path,source), loader:'ts'}))
    }}]
  })
  const modules = Object.entries(Object.values(result.metafile.outputs)[0].inputs)
    .filter(([file, info]) => info.bytesInOutput > 0 && /^src\/.*\.(ts|vue)$/.test(file))
    .map(([file]) => file)
  for (const [file] of styles) modules.push('src/' + file)
  return {modules,js:result.outputFiles[0].text,styles:styles.sort(([a],[b])=>a<b?-1:1).map(([,text])=>text)}
}
