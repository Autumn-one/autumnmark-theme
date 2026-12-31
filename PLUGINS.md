# 独立主题插件

`catalog.json` 继续提供普通主题。支持插件 API 1 的桌面客户端在打开在线主题时还读取 `plugins.json`。每一项都能单独安装、更新或下架。没有安装时只显示静态预览。

## 维护现有主题

在仓库根目录用 Node 22.12 或更高版本和 pnpm 运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm test
```

`collection.json` 决定上架的 ID。`collection/<id>/source.json` 包含版本、色彩、音轨、样式层和素材清单。同目录还有两种语言的示例、预览和文案。修改已发布的主题时提高其 `revision`。如果修改共用文件，检查受影响的所有主题并一起提高版本。构建后检查 `plugins.json` 以及 `plugins/<id>/<revision>/` 的变更，将它们与引用的源文件放在同一次提交中。

`src/` 保存绘制和交互的 TypeScript 源码。`compile.mjs` 按主题选择入口和绘制表。素材直接引用仓库内的文件，插件清单记录大小和 SHA-256。`pnpm test` 重新构建并比较清单和发布文件。

选区的前景色和背景色由编辑器的 `::selection` 样式配对设置。构建时，`src/selectionClip.ts` 为交互层留出选中文字的区域，避免光晕和多层画布遮住字形。绘制下划线或图案时，请从选区矩形下沿 `y + height` 开始，尽量控制在下方 5 个 CSS 像素内。画廊不受此裁剪影响。

桌面端构建后，运行 `node test/desktop.mjs ../autumnmark --selection` 可逐款检查带加粗文字的选区和取消选中后的恢复效果。命令末尾可追加主题 ID。

替换已发布的封面时，请保留原文件，旧版清单仍会按原路径和哈希下载它。将新文件放在主题目录的版本子目录下，在 `source.json` 或 `plugin.json` 顶层写入 `"assetOverrides": { "preview.png": "2/preview.png", "rain.webp": "2/rain.webp" }`。这样 CSS 和脚本可以继续使用原素材名。

在本机有已安装依赖并已构建的桌面仓库时，可运行 `node test/desktop.mjs ../autumnmark`。追加主题 ID 可以缩小检查范围。该测试使用一次性用户目录，加载本地插件，检查编辑器、封面、点击和画廊。`test/legacy` 保留原客户端内置主题时期的测试用例，供核对历史交互细节。它们依赖旧的桌面目录和 DOM，当前测试命令不会直接执行它们。

## 文档区装饰

构建时会将 `src/documentBlocks/tabs.css` 放在每个插件的样式之前。它统一设置文内选项卡、改名输入框和工具按钮的行高及上下留白。主题可用 `padding-inline` 给两侧图案留位，避免用 `padding` 覆盖上下留白。切换选中态时保持文字和按钮尺寸不变。

每款主题可以在自己的 `collection/<id>/document.ts` 中定义分割线、表格、文内选项卡和目录的样式。已有完整样式的主题可以继续只用 `theme.css`。需要点缀原画时，参考 `collection/xianni-qing-shui/document.ts`。需要四个区域的整套样式时，参考 `collection/kimimaro/document.ts`。

构建时，`src/documentBlocks/` 将每款主题的图案写到该修订版下的 `document/*.svg`，再把样式追加到当前清单。每个包只引用自己的文件。桌面端通过插件 API 1 加载，安装后可离线使用。修改共用绘制代码时，请先检查哪些已发布的图案或样式会变化，并为受影响的主题提高修订号。原有修订的清单和文件需继续可用。

## 独立编写新插件

沿用 `source.json`、封面轮换和素材打包的主题也可以直接使用 API 1。在 `source.json` 中设置 `"standalone": true`，从 `src/themeInteraction/<id>/main.ts` 导出 `mount(api)`。该入口接管背景、封面、交互和画廊四层。深色主题应让各层的 `color-scheme` 与编辑器一致，避免透明画布遮住正文。可参考清漪插件，在桌面仓库构建后运行 `node test/qingyi.mjs ../autumnmark` 验证封面、双向画圈和特效画廊。

新插件可直接使用 API 1，无须加入旧主题的构建逻辑。创建 `collection/comet-station/` 并把 `comet-station` 加入 `collection.json`。该目录至少包含 `preview.png`、`plugin.json` 和 `main.js`。`plugin.json` 的最小示例如下。

```json
{
  "entry": {
    "id": "comet-station",
    "name": "Comet Station",
    "author": "Studio",
    "revision": 1,
    "minAppVersion": "0.32.16",
    "dark": true,
    "background": "#182032"
  },
  "styles": [":root{--themeColor:#8ed0fa}"],
  "options": {},
  "media": []
}
```

也可以像 `collection/xianni-zhou-yi/` 一样用 `main.ts` 代替 `main.js`。构建时会将它及其依赖打包为发布目录里的 `main.js`，并把引用的共用源码记入 `inputs.json` 供下架时检查。将 `styles` 设为空数组后，可在同一目录放置 `theme.css`。`plugin.json` 顶层的可选 `audio` 数组按不含扩展名的文件名引用 `src/themeAudio/sounds/` 下的 Ogg 文件。

`main.js` 在与编辑器隔离的页面运行。每个图层有自己的 `window.themePlugin`。例如在用户单击处显示一个实心圆。

```js
const api = window.themePlugin
if (api.layer === 'interaction') {
  api.listen(({ type, value }) => {
    if (type !== 'event' || value.name !== 'click') return
    const circle = document.createElement('div')
    Object.assign(circle.style, {
      position: 'absolute', left: value.x + 'px', top: value.y + 'px',
      width: '12px', height: '12px', borderRadius: '50%', background: '#8ed0fa'
    })
    document.body.append(circle)
    setTimeout(() => circle.remove(), 500)
  })
}
```

- `layer` 为 `background`（正文下层）、`motion`（封面）、`interaction` 或 `gallery`。`id`、`settings` 和 `media` 分别提供主题 ID、动效选项和本地媒体数据地址。画廊还可读取 `locale`、`slot` 和 `compare`。
- `listen` 接收 `{type, value}`。`layout` 传递可见标题的矩形和封面序号，`selection` 传递选区矩形，`event` 传递指针、滚轮、任务和输入事件类型。输入事件不包含输入文本。`active`、`document`、`scroll`、`focus`、`celebrate` 和 `blur` 用于控制生命周期。
- 交互层以编辑区可视范围的左上角为原点，坐标和滚轮事件的 `dx`、`dy` 均使用 CSS 像素。`pointerenter` 和 `pointerleave` 只表示进入和离开编辑区。若特效跟随文档位置，可记录相邻两次 `progress` 的差值。进度从 0 到 1，分页文档使用全文进度。
- `send('cue', 'tap')` 请求宿主按用户设置播放声音。画廊通过 `send('close')` 退出。声明 `options.link` 的配套主题可以通过 `send('link', true)` 和 `linked` 共享本次窗口会话的一个布尔值。
- 在 `media` 中列出相对文件名，在样式中使用 `am-file(filename.webp)` 引用图片或字体。禁止外部链接、任意 URL 和导入。脚本只能访问自己的页面。应用不会提供文件路径、文档内容或 Electron 接口。
- 可选字段见桌面端 `shared/themePlugin.ts`。索引上限为 1 MiB，每个插件最多 512 个文件、32 MiB，单文件最多 8 MiB。预览 PNG 最多 2 MiB。单段样式最多 64 KiB。

## 下架

运行 `node unlist.mjs <id> [更多 ID]`，检查 `collection.json` 和 `plugins.json`，然后运行 `pnpm test` 并发布这两个文件。新的安装、更新和未安装时的预览需要在线索引确认。已安装的完整副本独立于在线目录，用户仍可离线使用和手动卸载。

如果还要从当前分支删除资源，先确认本地已提交需要保留的修改，运行 `node unlist.mjs --purge <id> [更多 ID]`。这个选项会删除对应的创作目录、全部发布版本及没有其他主题引用的独立源码和素材。工具会读取各版本的 manifest 以及构建生成的 inputs.json，保留共用文件。普通下架后仍然可以按 ID 执行清理。完成后运行 `pnpm test` 并审阅 Git 差异，确认只包含预期文件再发布。

公开历史、分叉、他人保留的副本及共用源码中的部分逻辑可能依然存在。该命令不会重写历史、修改桌面应用或远程删除用户本地文件。
