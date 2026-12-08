# 博客技术文档

> 项目：`D:\personal-blog` · 站点：<https://blog.zelaiysi.com/>
> Hugo v0.171.1（Windows amd64，非 extended）· 纯静态 · 零运行时依赖
> 文档版本：2026-12-07 · 对应仓库提交 `0c867e5` 之后

本文档面向**站点维护者（你）**，覆盖：架构、配置、内容模型、模板系统、样式系统、构建与部署、SEO、扩展与维护。部署的逐步操作另见 [DEPLOY.md](DEPLOY.md)。

---

## 1. 项目概览

### 1.1 是什么

一个自建的静态个人博客：Markdown 写内容，Hugo 在构建时渲染成纯 HTML/CSS，托管在 EdgeOne Pages（或任意静态托管），通过自己的域名访问。

### 1.2 核心特性

| 特性 | 实现方式 | 位置 |
| --- | --- | --- |
| 按年份归档的首页 | `.Pages.GroupByDate "2006"` | `layouts/index.html` + `layouts/partials/archive-list.html` |
| 文章页（含目录） | `.TableOfContents`（h2–h3） | `layouts/_default/single.html` |
| 上一篇/下一篇 | `.PrevInSection` / `.NextInSection` | 同上 |
| 标签聚合 | Hugo taxonomies（只保留 tags） | `hugo.toml` `[taxonomies]` |
| RSS | 内置输出格式 `HTML/RSS` | `hugo.toml` `[outputs]` |
| 归档交互 | 排序（倒序/正序）、标签筛选、排除标签、只看有标签、按年份折叠；渐进增强 | `layouts/_default/list.html`、`static/js/archive-controls.js` |
| 深浅色自动切换 | CSS 变量 + `prefers-color-scheme` | `static/css/style.css` |
| 代码高亮 | Chroma class 模式 + 两套配色 | `hugo.toml` `[markup.highlight]`、`static/css/chroma-*.css` |
| SEO | canonical / og / sitemap / robots | `layouts/partials/head.html`、Hugo 内置 |
| 404 页 | 自定义模板 | `layouts/404.html` |

### 1.3 非目标（有意的取舍）

- **没有评论**：文章归档定位，动态功能会引入第三方依赖与隐私问题；
- **没有站内搜索**：文章量小，浏览器 Ctrl+F 加标签页足够；
- **几乎零 JavaScript**：除归档页的排序/筛选/折叠外不使用 JS（约 130 行渐进增强脚本，禁用 JS 时仍按默认倒序展示），换取最快加载和最低维护成本；
- **不使用外部主题**：不引入 git submodule 和主题升级负担，样式完全自持；
- **没有数据库/后台**：内容即文件，Git 即版本库。

### 1.4 技术栈与版本

| 组件 | 版本 | 说明 |
| --- | --- | --- |
| Hugo | 0.171.1 | 单二进制，位于 `.tools\hugo-bin\hugo.exe`，不入库 |
| 主题 | 自带布局 | 无外部依赖 |
| Node.js / npm | 不需要 | 构建链路里没有 Node |
| Git | 2.56.0 | 本地已初始化，分支 `main` |

---

## 2. 架构

### 2.1 构建时数据流

```text
content/*.md ──┐
hugo.toml ─────┼──> Hugo（本地或 CI）──> public/（纯静态文件）
layouts/ ──────┤                          ├── index.html
static/ ───────┘                          ├── posts/<slug>/index.html
                                          ├── tags/…、index.xml、sitemap.xml、robots.txt
                                          └── css/、favicon.svg
```

Hugo 的职责是**模板 + 内容 → 静态 HTML**，运行时没有任何服务端逻辑。

### 2.2 运行时访问链路

```text
读者浏览器
   │ HTTPS
   ▼
DNS: blog.zelaiysi.com ──CNAME──> EdgeOne Pages 分配的加速域名
   │
   ▼
EdgeOne 边缘节点（CDN 缓存）──> 静态文件
```

页面里所有内部链接由 `relURL` / `RelPermalink` 生成相对站根的地址，所以域名更换只影响 SEO 绝对地址（canonical/RSS/sitemap），不影响页面间跳转。

### 2.3 仓库与部署的分工

| 层 | 职责 | 变化频率 |
| --- | --- | --- |
| 本地目录 `D:\personal-blog` | 写作、预览、构建 | 每天 |
| GitHub / Gitee 仓库 | 版本历史、备份、部署触发源 | 每次发布 |
| EdgeOne Pages | 构建、CDN 托管、证书 | 每次发布自动 |
| 域名 / DNS | 访问入口 | 极少 |

---

## 3. 仓库结构

```text
D:\personal-blog\
├── hugo.toml                    # 站点级配置（唯一配置文件）
├── content/
│   ├── _index.md                # 首页文案（标题、欢迎语）
│   ├── about.md                 # 关于页
│   ├── posts/
│   │   ├── _index.md            # /posts/ 列表页文案（「归档」）
│   │   ├── why-blog-again.md    # 示例文章 1
│   │   └── hugo-static-blog.md  # 示例文章 2
│   └── tags/_index.md           # /tags/ 列表页文案（「标签」）
├── layouts/
│   ├── index.html               # 首页模板（首页是独立 kind，不走 list.html）
│   ├── 404.html                 # 404 模板
│   ├── _default/
│   │   ├── baseof.html          # 所有页面的骨架（header/main/footer）
│   │   ├── list.html            # section 列表页（/posts/）
│   │   ├── term.html            # 标签详情页（/tags/hugo/）
│   │   ├── terms.html           # 标签总览页（/tags/）
│   │   └── single.html          # 文章 / 单页（/posts/xxx/、/about/）
│   └── partials/
│       ├── head.html            # <head>：title/description/canonical/og/css/rss
│       ├── footer.html          # 页脚
│       └── archive-list.html    # 年份分组的文章列表（首页与列表页共用）
├── static/
│   ├── css/
│   │   ├── style.css            # 全站样式（约 700 行，CSS 变量驱动）
│   │   ├── chroma-light.css     # 代码高亮·浅色（Hugo gen 生成）
│   │   └── chroma-dark.css      # 代码高亮·深色（外层包了 media 查询）
│   ├── fonts/                   # 自托管字体（霞鹜文楷、思源宋体子集）
│   ├── js/archive-controls.js   # 归档页排序/筛选/折叠（渐进增强）
│   └── favicon.svg              # 站点图标
├── archetypes/default.md        # `hugo new` 的文章模板
├── .tools/hugo-bin/hugo.exe     # 本地 Hugo（.gitignore 忽略，不入库）
├── preview.cmd                  # 本地预览（hugo server -D）
├── build.cmd                    # 构建（hugo --minify）
├── README.md                    # 使用者手册：写作、构建、推送、部署
├── DEPLOY.md                    # 部署手册：GitHub→EdgeOne→域名/备案
├── TECH.md                      # 本文档：技术细节与维护
├── .gitignore                   # 忽略 public/、.tools/ 等
└── public/                      # 构建产物（忽略，不入库）
```

### 3.1 各文件职责速查

| 文件 | 改动频率 | 改它会发生什么 |
| --- | --- | --- |
| `hugo.toml` | 低 | 站点名、域名、菜单、分类、Markdown 渲染行为 |
| `content/posts/*.md` | 高 | 新增/修改文章 |
| `content/_index.md` | 低 | 首页标题下的介绍文字 |
| `static/css/style.css` | 中 | 全站视觉 |
| `static/js/archive-controls.js` | 中 | 归档页排序、筛选、折叠 |
| `layouts/**` | 低 | 页面结构 |
| `preview.cmd` / `build.cmd` | 极低 | 本地命令入口 |
| `.gitignore` | 极低 | 哪些文件不进仓库 |

---

## 4. 配置详解：`hugo.toml`

TOML 格式，逐段说明（当前实际内容）：

### 4.1 站点基础

```toml
baseURL = "https://blog.zelaiysi.com/"
locale = "zh-CN"
defaultContentLanguage = "zh-cn"
title = "我的博客"
enableRobotsTXT = true
```

| 键 | 作用 | 注意 |
| --- | --- | --- |
| `baseURL` | 站点根地址，用于 canonical、RSS、sitemap、og:url 等**绝对地址** | 必须 https、以 `/` 结尾；本地 `hugo server` 会自动临时覆盖成本地地址 |
| `locale` | 站点的语言/地区设置（新配置项，替代旧的 `languageCode`） | 影响日期本地化等；本项目日期用 ISO 格式，故影响有限 |
| `defaultContentLanguage` | 默认内容语言，**必须全小写** | 写成 `zh-CN` 会直接构建失败 |
| `title` | 站点名，出现在浏览器标题、页头、RSS | 换站点名只改这里 |
| `enableRobotsTXT` | 生成 `robots.txt` | 静态站建议保持开启 |

> 提示：所有文本文件统一保存为 **UTF-8 无 BOM**。Hugo 0.171 能容忍 `hugo.toml` 的 BOM，但旧版本（如 Cloudflare 构建镜像默认的 0.147）会直接报 `toml: invalid character at start of key: ï` 构建失败。项目文件已全部去掉 BOM；用 VS Code 编辑时注意右下角编码显示，不要保存成「UTF-8 with BOM」。

### 4.2 站点参数

```toml
[params]
  description = "记录技术笔记与日常思考，按时间归档。"
  author = "泽莱斯"
  tagline = "写下来，才算真正想过。"
```

| 键 | 用途 | 引用位置 |
| --- | --- | --- |
| `description` | 非文章页的 `<meta name="description">`、og 描述 | `head.html` |
| `author` | `<meta name="author">` | `head.html` |
| `tagline` | 首页标题下的副标题 | `index.html` |

### 4.3 导航菜单

```toml
[[menus.main]]
name = "归档"
url = "/posts/"
weight = 2
```

- `url` 用站根绝对路径（以 `/` 开头），不要写完整域名；
- `weight` 决定顺序，数字越小越靠前；
- 当前高亮由模板里的 `$.IsMenuCurrent "main" .` 判断（href 与当前页一致时加 `active` 类）。

新增页面（例如「友链」）的流程：建 `content/links.md` → 菜单加一项 `url = "/links/"`。

### 4.4 分类法与 Markdown 渲染

```toml
[taxonomies]
  tag = "tags"

[markup]
  [markup.goldmark]
    [markup.goldmark.renderer]
      unsafe = true
  [markup.tableOfContents]
    startLevel = 2
    endLevel = 3
  [markup.highlight]
    noClasses = false
```

| 配置 | 效果 |
| --- | --- |
| `tag = "tags"` | 只保留标签分类，不生成空的 `/categories/` 页面 |
| `unsafe = true` | 允许 Markdown 里直接写 HTML（嵌入 iframe、`<details>` 等），注意只对可信内容开启 |
| `startLevel/endLevel` | 文章目录只收录 h2、h3 |
| `noClasses = false` | 代码高亮输出 `class="chroma ..."` 而非内联样式，使配色可被外部 CSS 覆盖（名字有迷惑性，`false` 才是 class 模式） |

### 4.5 输出格式

```toml
[outputs]
  home = ["HTML", "RSS"]
  section = ["HTML", "RSS"]
```

首页与 section（`/posts/`）额外生成 `index.xml`。文章页默认也带 RSS 与 sitemap，无需额外配置。

---

## 5. 内容模型

### 5.1 Front matter 字段

文章统一放在 `content/posts/`，使用 YAML front matter：

```yaml
---
title: "标题"
date: 2026-12-10T20:00:00+08:00
tags: ["Hugo", "建站"]
draft: false
description: "可选，列表页与搜索摘要"
slug: "custom-url"        # 可选，自定义 URL 末段
---
```

| 字段 | 必填 | 作用 |
| --- | --- | --- |
| `title` | 是 | 页面标题、归档列表文字、RSS |
| `date` | 是 | 排序与年份归档依据；**必须带时区** `+08:00`，否则按 UTC 计算可能差一天 |
| `tags` | 否 | 生成标签页与标签链接 |
| `draft` | 否 | `true` 时仅在 `hugo server -D` 可见，正式构建不输出；发布前改为 `false` 或删除 |
| `description` | 否 | 优先于自动摘要作为 meta description |
| `slug` | 否 | 覆盖默认 URL 末段 |

### 5.2 URL 生成规则

| 内容文件 | 生成页面 |
| --- | --- |
| `content/posts/why-blog-again.md` | `/posts/why-blog-again/` |
| `content/posts/why-blog-again.md` + `slug: "why"` | `/posts/why/` |
| `content/about.md` | `/about/` |
| `content/posts/_index.md` | `/posts/`（列表页，不生成独立文章） |
| `content/tags/_index.md` | `/tags/` |
| 标签 `Hugo` | `/tags/hugo/`（`urlize` 小写化） |

URL 由文件名决定，**改文件名 = 改 URL**，已发布的文章改名会导致旧链接 404，必要时加 Hugo 的 `aliases`：

```yaml
aliases: ["/posts/old-url/"]
```

### 5.3 摘要与列表展示

- 列表页不显示摘要，只显示「日期 + 标题 + 标签」（`archive-list.html`）；
- `<meta name="description">` 与 og 描述：优先 `description`，否则取 `.Summary`（Hugo 默认取开头约 70 个词，中文约一百多字）；
- 想手动控制摘要边界，在正文插入 `<!--more-->`，`.Summary` 会截止在该标记处。

### 5.4 图片

- 放 `static/images/`，正文用 `![说明](/images/foo.png)`；
- 图片原样发布，Hugo 不做压缩/缩放（`static/` 不参与资源处理）；
- 需要自动压缩/响应式图片时，改用 page bundle（`content/posts/xxx/index.md` + 同目录图片）配 Hugo Pipes，见第 12 节。

### 5.5 草稿工作流

```powershell
hugo new content posts/draft-name.md   # 生成 draft: true 的骨架
.\preview.cmd                          # 本地可见草稿
# 完成后把 draft 改为 false，再构建/推送
```

---

## 6. 模板系统

### 6.1 Hugo 模板查找顺序（本项目相关）

| 请求 | 使用的模板 | 回退 |
| --- | --- | --- |
| `/`（首页） | `layouts/index.html` | 内置首页模板 |
| `/posts/`（section 列表） | `layouts/_default/list.html` | 内置 |
| `/tags/`（分类总览） | `layouts/_default/terms.html` | list.html |
| `/tags/hugo/`（分类详情） | `layouts/_default/term.html` | list.html |
| 任意文章/单页 | `layouts/_default/single.html` | 内置 |
| 404 | `layouts/404.html` | 默认样式 |
| `/index.xml`、`/sitemap.xml`、`/robots.txt` | Hugo 内置模板 | 不可改（除非覆盖同名文件） |

### 6.2 模板调用关系

```text
baseof.html
├── partials/head.html        （<head> 全部标签）
├── block "main"             ← 各页面模板填充
│   ├── index.html           （首页）
│   ├── _default/list.html   （/posts/）
│   ├── _default/term.html   （/tags/x/）
│   ├── _default/terms.html  （/tags/）
│   └── _default/single.html （文章、关于）
└── partials/footer.html
```

`archive-list.html` 是唯一被多个页面复用的内容 partial，入参是一组 Page（`.Pages` 或 `site.RegularPages` 过滤结果）。

### 6.3 各模板关键变量

| 模板 | 关键变量 | 说明 |
| --- | --- | --- |
| `baseof.html` | `site.Menus.main`、`block "main"` | 骨架与导航 |
| `head.html` | `.IsHome`、`.Kind`、`.IsPage`、`.Title`、`.Permalink`、`.Description`、`.Summary` | 标题回退链见 8.1 |
| `index.html` | `.Title`、`.Content`、`site.Params.tagline`、`site.RegularPages` | 首页文案来自 `content/_index.md` |
| `archive-list.html` | `.GroupByDate "2006"`、`.Key`、`.Pages` | 年份分组 |
| `_default/list.html` | `.Title`、`.Content`、`.Pages` | `/posts/` 文案来自 `_index.md` |
| `_default/single.html` | `.Section`、`.TableOfContents`、`.PrevInSection`、`.NextInSection` | `.Section` 用于只对文章显示日期/标签/上下篇 |
| `_default/terms.html` | `.Data.Terms.Alphabetical`、`.Page`、`.Count` | 标签云 |
| `404.html` | — | 静态文案 |

### 6.4 排错用模板技巧

- 查看某页面可用变量：临时插入 `{{ debug.Dump . }}` 或用 `hugo --logLevel debug`；
- 模板报错信息会给出模板文件与行号，改完保存，`hugo server` 会自动重建；
- 变量作用域：`range` / `with` 内部要用 `$` 访问根作用域（如 `$.IsMenuCurrent`）。

---

## 7. 样式系统

### 7.1 设计常量（CSS 变量）

`static/css/style.css` 顶部 `:root` 定义，深浅色各一套：

| 变量 | 浅色 | 深色 | 用途 |
| --- | --- | --- | --- |
| `--bg` | `#faf9f6` | `#191919` | 页面底色 |
| `--bg-soft` | `#f1efe9` | `#232323` | 目录块、表头 |
| `--text` | `#1f2328` | `#e6e4df` | 正文 |
| `--text-muted` | `#6b6f76` | `#9a9a94` | 次要文字 |
| `--border` | `#e3e0d8` | `#333331` | 分隔线 |
| `--accent` | `#0f6b5c` | `#6cc4b2` | 链接、标签、强调 |
| `--code-bg` | `#f2f0ea` | `#242423` | 行内/块级代码底 |
| `--max-width` | `760px` | 同 | 内容最大宽度 |

改主色只需改 `--accent`（两处：浅色与深色媒体查询内）。

### 7.2 深浅色机制

```css
@media (prefers-color-scheme: dark) {
  :root { --bg: #191919; --text: #e6e4df; /* … */ }
}
```

- 完全跟随操作系统设置，没有手动切换按钮（保持零 JS）；
- `<meta name="theme-color">` 也按媒体查询给了两套，移动端地址栏颜色随主题变化；
- 若以后想加手动切换，需要一个极小的内联脚本 + `data-theme` 属性覆盖变量。

### 7.3 响应式

- 唯一断点 `max-width: 600px`；
- 移动端：页头改为纵向、文章列表的标签换行、上下篇纵向排列；
- 正文宽度 `clamp()` 控制大标题字号（`clamp(1.8rem, 4vw, 2.3rem)`）。

### 7.4 代码高亮（Chroma）

两层样式协作：

1. `hugo.toml` 里 `noClasses = false` → 输出 `<pre class="chroma">` + 语义化 class；
2. `static/css/chroma-light.css` 常驻加载；`chroma-dark.css` 通过 `<link media="(prefers-color-scheme: dark)">` 加载，文件内部再包一层同名 `@media`（双保险）；
3. 代码块底色统一走 `.post-body pre { background: var(--code-bg) }`（特异性高于 `.chroma`，所以亮暗两套 token 色都落在同一底色上）。

重新生成配色（换风格时）：

```powershell
.\.tools\hugo-bin\hugo.exe gen chromastyles --style=github > static\css\chroma-light.css
.\.tools\hugo-bin\hugo.exe gen chromastyles --style=github-dark > static\css\chroma-dark.css
# 再把 chroma-dark.css 整体包进 @media (prefers-color-scheme: dark) { … }
```

---

### 7.5 字体系统

| 用途 | 字体 | 来源 | 文件 / 加载方式 | 体积 |
| --- | --- | --- | --- | --- |
| 正文 | 霞鹜文楷（LXGW WenKai） | 自托管 | `static/fonts/lxgw-wenkai.woff2` | 约 0.84 MB（常用字子集） |
| 标题 / 站点名 | 京华老宋体（KingHwa_OldSong） | 中文网字计划 CDN | 远程 `result.css`，按 unicode-range 分包、`media="print"` 异步加载 | 按需下载分片 |
| 缺字兜底 | 思源宋体（Source Han Serif CN） | 自托管 | `static/fonts/source-han-serif.woff2` | 约 1.34 MB |

**加载策略**

- 正文字体 `font-display: swap`，先显示系统字体再替换，不阻塞首屏；
- 京华老宋体通过 `<link media="print" onload="this.media='all'">` 异步加载，不进入关键渲染路径；CDN 不可用时标题自动回退到霞鹜文楷；
- 思源宋体只在霞鹜文楷缺字时才被浏览器下载（正文缺字兜底），绝大多数页面不会请求它；
- `<head>` 中预加载了正文字体，并 `preconnect` 到字体 CDN。

**子集化流程（换字或改字表时用）**

1. 生成字符集：GB2312 常用字 + ASCII + 站内文案字符；
2. 用 harfbuzz（npm 包 `subset-font`）子集化并转 woff2；
3. 输出到 `static/fonts/*.woff2`，CSS 里的 `@font-face` 指向它。

**授权说明**

- 霞鹜文楷：SIL OFL 许可，可自由使用、修改、分发；
- 思源宋体：SIL OFL 许可；
- 京华老宋体：作者声明免费商用、可嵌入网页/软件，但不可修改字形、不可单独出售字体文件——本项目通过 CDN 引用，未修改分发字体文件。

**换字体时改哪里**

1. 替换 `static/fonts/` 下的 woff2（保持文件名或同步改 CSS）；
2. 改 `static/css/style.css` 顶部 `@font-face` 的 `font-family`；
3. 全局搜索 `font-family`，调整正文字族与标题字族；
4. 中文全量字体会拖慢首屏，务必子集化或使用分包 CDN。

### 7.6 归档页交互（渐进增强）

归档页 `/posts/` 的交互由 `static/js/archive-controls.js`（约 180 行原生 JS，无依赖）实现：

| 功能 | 行为 |
| --- | --- |
| 排序 | 标题右侧按钮切换「时间 ↓ 倒序」/「时间 ↑ 正序」，按 `<time datetime>` 重排年份组与组内文章 |
| 标签筛选（多选） | 点击标签胶囊多选，显示**包含任一选中标签**的文章；再次点击取消 |
| 排除标签（多选） | 点击排除区胶囊多选，隐藏**包含任一选中标签**的文章；与"标签筛选"可叠加 |
| 只看有标签 | 切换按钮，只显示至少有一个标签的文章 |
| 按年份折叠 | 点击年份标题折叠/展开该年列表 |
| 清除筛选 | 有筛选条件时出现，一键恢复全部 |

实现细节：

- 模板：标签与排除均来自 `site.Taxonomies.tags`，渲染为带 `data-tag` 的胶囊按钮，并显示文章数；文章项带 `data-tags`（urlize 后的标签），年份组带 `data-year`；
- 状态：两个标签集合（包含/排除）+ 一个布尔（只看有标签）；同一标签不能同时出现在包含与排除中，选中一侧会自动从另一侧移除；
- 排序选择写入 `localStorage` 的 `archive-order`；筛选条件不持久化；
- 支持 URL 参数：`?tags=hugo,建站`（包含）、`?exclude=随笔`（排除），可与 `?sort=asc` 组合，便于分享筛选结果；
- 筛选时自动展开有结果的年份组；无匹配时显示空状态提示；
- **渐进增强**：工具栏与排序按钮默认 `hidden`，JS 初始化后显示；禁用 JS 时按服务端默认倒序展示全部文章；
- 脚本仅在 section 列表页加载，首页与标签页零 JS。

**移除方式**：删除 `layouts/_default/list.html` 中的工具栏与 `data-archive` 容器、`layouts/partials/head.html` 中的脚本引用、`static/js/archive-controls.js`，并移除 `archive-list.html` 中的 `data-tags` 属性。
## 8. SEO 与元数据

### 8.1 `<title>` 与 description 回退链

| 页面 | title | description |
| --- | --- | --- |
| 首页 | `站点 title` | `params.description` |
| 文章 | `文章 title · 站点 title` | `front matter description` → `.Summary`（截断 120 字符） |
| 列表/标签页 | `页面 title · 站点 title` | 页面 `description` → `params.description` |
| 404 | `页面不存在 · 站点 title` | `params.description` |

### 8.2 其他元数据

- `canonical`：每页输出 `.Permalink`，避免重复收录；
- `og:type / og:title / og:description / og:url`：分享到社交平台时的卡片信息；
- `theme-color`：两套，按系统主题；
- `RSS`：`/index.xml`，首页与各 section 均生成；
- `sitemap.xml`：Hugo 内置，包含所有页面；
- `robots.txt`：`User-agent: *` 允许抓取，指向 sitemap（Hugo 默认模板）。

### 8.3 验证方法

```powershell
# 检查 canonical 是否是正式域名
(Invoke-WebRequest https://blog.zelaiysi.com/ -UseBasicParsing).Content -match 'rel="canonical" href="https://blog.zelaiysi.com/"'

# 检查 sitemap 中是否残留 example.com
(Invoke-WebRequest https://blog.zelaiysi.com/sitemap.xml -UseBasicParsing).Content -match 'example\.com'
```

`baseURL` 未正确设置时的典型症状：RSS 阅读器里的文章链接跳去 `example.com`、搜索结果标题错乱、sitemap 域名不对。

---

## 9. 构建与本地运行

### 9.1 Hugo 二进制

| 项 | 值 |
| --- | --- |
| 路径 | `D:\personal-blog\.tools\hugo-bin\hugo.exe` |
| 版本 | `v0.171.1`（windows/amd64，非 extended） |
| 来源 | 官方 GitHub Release，已用官方 `checksums.txt` 校验 SHA256 |
| 是否入库 | 否（`.tools/` 在 `.gitignore` 中，约 60MB） |

不需要 extended 版本：项目没有用 SCSS/SASS 资源管道；`--minify` 与 Chroma 高亮普通版都支持。

### 9.2 脚本逻辑

`preview.cmd`：

```bat
set "HUGO=hugo"
where hugo >nul 2>nul
if errorlevel 1 set "HUGO=%~dp0.tools\hugo-bin\hugo.exe"
"%HUGO%" server -D --bind 127.0.0.1 --port 1313
```

- 优先用 PATH 里的 Hugo，没有则回退到项目内 `.tools`；
- `-D` 表示渲染草稿；`--bind 127.0.0.1` 只允许本机访问，避免局域网暴露。

`build.cmd`：

```bat
"%HUGO%" --minify --cleanDestinationDir
```

- `--minify` 压缩 HTML/CSS/JS/XML；
- `--cleanDestinationDir` 先清空再生成，避免删文章后残留旧页面；
- 产物固定 `public\`。

### 9.3 本机构建速度与结果

- 20 个页面，构建约 **50–100ms**；
- 产物约 24 个文件（含 3 个 CSS、favicon、robots、sitemap、RSS）；
- 构建产物不入库，由平台重新构建生成。

### 9.4 构建失败的常见原因

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `failed to acquire a build lock` | `.hugo_build.lock` 被占用/无写权限（常见于沙箱或并发运行） | 关闭其他 Hugo 进程；确认对项目目录有写权限 |
| `language name "zh-CN" is invalid` | `defaultContentLanguage` 必须全小写 | 改成 `zh-cn` |
| `failed to decode ... toml` | `hugo.toml` 语法错误（缺引号、BOM 被其他工具拒绝） | 检查最近改动；另存 UTF-8 无 BOM |
| 页面空白/404 | 输出目录不是 `public` 或草稿未发布 | 检查 `draft` 与输出目录 |

---

## 10. 部署架构

### 10.1 链路

```text
git push（main）──> GitHub/Gitee 仓库
                        │ 平台导入仓库（Makers 项目）
                        ▼
                 EdgeOne Pages 构建
                 hugo --minify → public/
                        │
                        ▼
             CDN 节点（大陆或全球，按项目加速区域）
                        │
                        ▼
             https://blog.zelaiysi.com/
```

### 10.2 关键配置

| 项 | 值 |
| --- | --- |
| 构建命令 | `hugo --minify` |
| 输出目录 | `public` |
| 框架预设 | Hugo（EdgeOne 零配置识别） |
| 加速区域 | 大陆节点（需 ICP 备案）或「全球（不含中国大陆）」（免备案） |
| 自定义域名 | `blog.zelaiysi.com`（CNAME 到平台目标地址） |
| HTTPS | 平台免费证书，开启强制 HTTPS |

### 10.3 两种路线

| | 大陆区域 | 全球区域 |
| --- | --- | --- |
| 备案 | 必须 | 不需要 |
| 国内速度 | 快 | 一般 |
| 上线耗时 | 7–20 天（备案）+ 部署 | 十几分钟 |
| 代码差异 | 无 | 无 |

切换区域不需要改仓库任何文件，只改平台项目配置（必要时新建项目迁移域名）。详见 [DEPLOY.md](DEPLOY.md) 第 3.0 节。

### 10.4 发布时效、缓存与回滚

- push 后平台自动构建，通常 1–3 分钟上线；
- HTML 一般即时生效；若平台配置过 CDN 缓存规则，改版后可能需要刷新缓存；
- `head.html` 给 `style.css`、`chroma-*.css`、`archive-controls.js` 追加了内容哈希查询参数（`?v=<FNV32a>`），改样式/脚本后 URL 变化，浏览器与 CDN 会自动拉取新文件，无需手动清缓存；
- 回滚：平台「构建部署」列表里重新部署历史成功版本，或本地 `git revert` 后 push；
- 默认域名（`*.edgeone.app`）可用于上线前验收；页面 canonical 仍指向正式域名，属预期行为。

---

## 11. 测试与验收

### 11.1 构建级自检（每次发布前）

```powershell
cd D:\personal-blog
.\build.cmd
# 期望：Total in 100ms 左右、Pages 20、无 WARN/ERROR
```

### 11.2 路由级验收（本地或线上把 127.0.0.1:1313 换成正式域名）

```powershell
$base = "http://127.0.0.1:1313"
$routes = @('/', '/posts/', '/tags/', '/tags/hugo/', '/about/', '/index.xml', '/sitemap.xml', '/robots.txt', '/404.html', '/css/style.css')
foreach ($r in $routes) {
  try {
    $res = Invoke-WebRequest -Uri ($base + $r) -UseBasicParsing -TimeoutSec 8
    "{0} {1,7} {2}" -f [int]$res.StatusCode, $res.RawContentLength, $r
  } catch { "ERR {0} {1}" -f $r, $_.Exception.Message }
}
# 期望：全部 200，体积不为 0
```

### 11.3 内容级检查

- [ ] 首页按年份分组、年份倒序、组内日期倒序
- [ ] 每篇文章有日期、标签链接可点、目录可跳转
- [ ] 上一篇/下一篇只在文章间出现（关于页没有）
- [ ] `/tags/` 的标签数量与实际文章一致
- [ ] RSS 中文章链接域名正确
- [ ] 404 页返回自定义内容
- [ ] 手机窄屏（≤600px）无横向滚动
- [ ] 深色模式下文字对比度正常、代码块可读

### 11.4 已知现象（非 bug）

| 现象 | 说明 |
| --- | --- |
| RSS 里出现「关于」页 | 首页 RSS 默认收录所有普通页面；如需排除，可自定义 RSS 模板 |
| 默认域名下 canonical 指向正式域名 | 预期，绑定正式域名后一致 |
| `.hugo_build.lock` 出现在项目根目录 | Hugo 运行时的锁文件，已在 `.gitignore` 中 |

---

## 12. 扩展指南（按需）

| 需求 | 做法 | 改动点 |
| --- | --- | --- |
| 分页 | 用 `.Paginate` + `pagination` 配置 | `layouts/index.html`、`hugo.toml` |
| 评论 | Giscus（GitHub Discussions） | `single.html` 加一段 `<script>` |
| 站内搜索 | Pagefind（构建后生成索引，纯静态） | `build.cmd` 后执行 pagefind |
| 访问统计 | Umami / 51LA 脚本 | `footer.html` 或 `head.html` |
| 友链/项目页 | 新建 `content/links.md` + 菜单项 | `hugo.toml` |
| 阅读时长/字数 | `.ReadingTime` / `.WordCount` | `single.html`、`archive-list.html` |
| 图片自动压缩 | page bundle + `.Resize`/`.WebP` | 文章改为 `index.md` 结构 |
| 多语言 | `[languages.en]` + `content/en/` | `hugo.toml`、模板加语言切换 |
| 搜索/归档按标签分组 | `GroupBy "Params.tags"` | 新建模板 |
| 手动切换主题 | 内联 JS + `data-theme` 覆盖变量 | `baseof.html`、`style.css` |

扩展原则：**优先零 JS、优先静态**；新增第三方脚本前先确认其国内可访问性与隐私影响。

---

## 13. 维护手册

### 13.1 日常发布

```powershell
cd D:\personal-blog
hugo new content posts/新文章.md     # 或用编辑器直接新建
.\preview.cmd                        # 本地看效果
.\build.cmd                          # 构建自检
git add -A; git commit -m "新文章：标题"; git push
```

### 13.2 备份与迁移

- 每次 push 即完成远程备份；GitHub/Gitee 双远程更稳（`git remote add gitee …`）；
- 换电脑：`git clone` 仓库 → 下载 Hugo 到 `.tools\hugo-bin\`（或装到 PATH）→ 即可写作；
- 仅内容备份：`content/` 目录本身足以恢复全部文章。

### 13.3 升级 Hugo

1. 下载新版本 `hugo.exe` 替换 `.tools\hugo-bin\hugo.exe`（或更新 PATH 版本）；
2. `.\build.cmd` 与 `.\preview.cmd` 验证页面与日志；
3. 有配置弃用警告时按提示改名（如 `languageCode` → `locale`）；
4. 提交时不涉及代码变化，无需改仓库配置。

注意：平台构建环境可能使用与本地不同的 Hugo 版本；若平台构建报模板语法错误，优先在本地用相近版本复现，或把构建固定到已知版本（平台支持时）。

### 13.4 安全与隐私

- 不要把 token、密钥、私有笔记提交进仓库；`.gitignore` 已排除构建产物与本地二进制；
- 文章中的个人信息、截图元数据注意脱敏；
- `unsafe = true` 只对可信 Markdown 生效；若将来开放多人投稿，应改为 `false` 或做 HTML 过滤。

### 13.5 内容迁移（从其他平台迁入）

- 导出的 HTML → 转 Markdown（pandoc 或在线工具）→ 补 front matter（title/date/tags）；
- 图片下载到 `static/images/` 并替换链接；
- 批量改日期时区：`date` 统一加 `+08:00`。

---

## 14. 设计取舍与已知限制

| 决定 | 理由 | 代价 |
| --- | --- | --- |
| 自带布局而非外部主题 | 无 submodule、无升级冲突、样式可控 | 功能需自己加 |
| 几乎零 JavaScript | 仅归档页一段渐进增强脚本，无第三方依赖 | 归档排序/筛选依赖 JS，禁用时退回默认倒序 |
| 无评论/搜索 | 归档定位，避免第三方依赖 | 读者互动与检索能力弱 |
| `public/` 不入库 | 构建可重现，仓库干净 | 平台必须能构建（或手动上传） |
| Hugo 单二进制 | 换机、CI 都简单 | 无法复用 npm 生态主题 |
| RSS 含「关于」页 | 默认行为，未自定义 RSS 模板 | 订阅者会看到非文章条目 |

---

## 附录 A：完整文件清单（入库部分）

| 路径 | 说明 |
| --- | --- |
| `hugo.toml` | 站点配置 |
| `content/_index.md` | 首页文案 |
| `content/about.md` | 关于页 |
| `content/posts/_index.md` | 归档页文案 |
| `content/posts/why-blog-again.md` | 示例文章 |
| `content/posts/hugo-static-blog.md` | 示例文章 |
| `content/tags/_index.md` | 标签页文案 |
| `layouts/index.html` | 首页模板 |
| `layouts/404.html` | 404 |
| `layouts/_default/{baseof,list,single,term,terms}.html` | 基础模板 |
| `layouts/partials/{head,footer,archive-list}.html` | 局部模板 |
| `static/css/style.css` | 全站样式 |
| `static/css/chroma-{light,dark}.css` | 代码高亮配色 |
| `static/js/archive-controls.js` | 归档页排序/筛选/折叠（渐进增强） |
| `static/favicon.svg` | 图标 |
| `static/fonts/lxgw-wenkai.woff2` | 正文字体（霞鹜文楷，子集） |
| `static/fonts/source-han-serif.woff2` | 兜底字体（思源宋体，子集） |
| `archetypes/default.md` | 新建文章骨架 |
| `preview.cmd` / `build.cmd` | 命令脚本 |
| `README.md` / `DEPLOY.md` / `TECH.md` | 文档 |
| `.gitignore` | 忽略规则 |

## 附录 B：常用命令

```powershell
# 预览 / 构建
.\preview.cmd
.\build.cmd
.\.tools\hugo-bin\hugo.exe --minify --cleanDestinationDir

# 新建文章
.\.tools\hugo-bin\hugo.exe new content posts/名字.md

# 生成代码高亮配色
.\.tools\hugo-bin\hugo.exe gen chromastyles --style=github      > static\css\chroma-light.css
.\.tools\hugo-bin\hugo.exe gen chromastyles --style=github-dark > static\css\chroma-dark.css

# Git
git status
git log --oneline
git remote -v
git add -A; git commit -m "说明"; git push

# 线上检查
Invoke-WebRequest https://blog.zelaiysi.com/ -UseBasicParsing | Select-Object StatusCode
nslookup blog.zelaiysi.com
```

## 附录 C：术语

| 术语 | 含义 |
| --- | --- |
| SSG | 静态站点生成器（Static Site Generator），构建时生成 HTML |
| front matter | Markdown 文件头部的元数据（YAML/TOML/JSON） |
| archetype | `hugo new` 时套用的文件模板 |
| partial | 可复用模板片段 |
| taxonomy / term | 分类法 / 分类项，本站只有 tags |
| canonical | 告诉搜索引擎该页面的规范 URL |
| CDN | 内容分发网络，就近返回缓存内容 |
| CNAME | DNS 记录类型，把子域名指向另一个域名 |

## 附录 D：提交记录

| 提交 | 内容 |
| --- | --- |
| `7a2ca44` | 初始化站点（归档首页、文章页、标签、RSS） |
| `02eb3af` | 迁移到 `D:\personal-blog`，Hugo 随项目存放，补充推送说明 |
| `4869f8b` | `baseURL` 设为 `https://blog.zelaiysi.com/` |
| `6ccbdfd` | 新增 `DEPLOY.md` |
| `be59c0e` | 部署文档补充「不备案」路线 |
| `0c867e5` | 修正文档重复标题 |
