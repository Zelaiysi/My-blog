# 我的博客

一个零成本、纯静态的个人博客：Markdown 写文章，Hugo 构建，静态平台托管。没有数据库、没有后台、没有服务器要维护。

- **构建工具**：Hugo（单个可执行文件，无需 Node.js）
- **主题**：本项目自带的最小布局（`layouts/` + `static/css/style.css`），不依赖任何外部主题
- **功能**：按年份归档的首页、文章页（自动目录 / 上下篇）、标签页、RSS、浅色/深色自动切换、移动端适配
- **年度成本**：0 元（托管用免费额度；域名可选）

## 快速开始

### 1. 准备 Hugo

本机已经把 Hugo 放在 `D:\Workspace\.tools\hugo-bin\hugo.exe`，`preview.cmd` / `build.cmd` 会自动找到它。

如果换一台电脑，任选一种方式安装：

```powershell
winget install Hugo.Hugo.Extended   # Windows 包管理器
# 或者到 https://github.com/gohugoio/hugo/releases 下载 hugo_*_windows-amd64.zip，解压后把 hugo.exe 放进 PATH
```

> 本项目只用了 Hugo 的基础功能，**不需要 extended 版本**，普通版即可。

### 2. 本地预览

双击 `preview.cmd`，或在项目目录执行：

```bash
hugo server -D
```

打开 <http://localhost:1313>。改 Markdown 或样式后浏览器会自动刷新。

### 3. 构建

```bash
hugo --minify --cleanDestinationDir
```

产物在 `public/`，是一堆纯 HTML/CSS 文件，可以直接上传到任何静态托管。

## 写文章

```bash
hugo new content posts/2026-12-10-my-post.md
```

生成的文章默认是 `draft: true`（草稿，`hugo server -D` 可见，正式构建不输出）。写完把 `draft` 改成 `false`，或者直接删掉这一行。

文章头部（front matter）示例：

```yaml
---
title: "标题"
date: 2026-12-10T20:00:00+08:00
tags: ["Hugo", "建站"]
draft: false
---
```

- `date` 记得带 `+08:00`，否则会按 UTC 计算，归档日期可能差一天；
- `tags` 会生成 `/tags/xxx/` 页面并显示在文章底部；
- 想固定链接，可以加 `slug: "custom-url"`。

图片放在 `static/images/` 下，正文里用 `![说明](/images/foo.png)` 引用。

## 目录结构

```text
personal-blog/
├── hugo.toml              # 站点配置：标题、描述、菜单、分类
├── content/
│   ├── _index.md          # 首页文案
│   ├── about.md           # 关于页
│   ├── posts/             # 所有文章
│   ├── posts/_index.md    # 「归档」页文案
│   └── tags/_index.md     # 「标签」页文案
├── layouts/
│   ├── index.html         # 首页（按年份归档）
│   ├── 404.html
│   ├── _default/          # 基础模板：baseof / list / single / term / terms
│   └── partials/          # head、footer、归档列表
├── static/
│   ├── css/style.css      # 全站样式（配色、字体、间距）
│   ├── css/chroma-*.css   # 代码高亮配色（浅色 / 深色）
│   └── favicon.svg
├── preview.cmd            # 本地预览
├── build.cmd              # 构建
└── public/                # 构建产物，已被 .gitignore 忽略
```

## 修改站点信息

全部在 `hugo.toml` 顶部：

```toml
baseURL = "https://你的域名/"
title = "我的博客"

[params]
  description = "记录技术笔记与日常思考，按时间归档。"
  author = "你的名字"
  tagline = "写下来，才算真正想过。"
```

菜单在 `[[menus.main]]` 里增删。改配色就改 `static/css/style.css` 开头的 `:root` 变量（`--accent` 是主色）。

## 部署

构建产物是纯静态文件，国内读者优先选带国内节点的免费平台。

### 方案 A：腾讯云 EdgeOne Pages（推荐，国内访问快）

1. 把本目录推到 GitHub / Gitee 仓库；
2. 打开 [EdgeOne Pages 控制台](https://edgeone.ai/products/pages)，导入仓库；
3. 构建配置：
   - 构建命令：`hugo --minify`
   - 输出目录：`public`
   - Hugo 版本：若平台默认版本过旧，尝试设置环境变量 `HUGO_VERSION=0.171.1`（不同平台支持情况不同，以控制台为准）；
4. 保存后自动构建，平台会分配一个默认域名，可直接访问。

免费额度、默认域名和流量限制以官网当前政策为准。**如果要绑定自己的域名并走中国大陆节点加速，域名需要完成 ICP 备案。**

### 方案 B：Cloudflare Pages（免费，国内速度一般）

导入仓库后，构建命令 `hugo --minify`、输出目录 `public`，并添加环境变量 `HUGO_VERSION=0.171.1`。免费无限流量，但国内访问速度不稳定，适合有境外读者的站。

### 方案 C：GitHub Pages

适合只求免费、不太在意国内速度的场景。推荐用 GitHub Actions 构建后发布（仓库自带 Hugo 版本可控），也可以本地 `build.cmd` 后把 `public/` 推到 `gh-pages` 分支。

### 方案 D：自有服务器

`public/` 丢给 Nginx 即可。成本约 100–300 元/年（轻量云服务器），需要自己管系统更新、证书和备案，和"零预算"目标冲突，不推荐作为起步方案。

## 域名与备案

- 不买域名也能上线：用平台分配的二级域名（如 `xxx.edgeone.app`），无需备案；
- 想要自己的域名：约 30–60 元/年，`.com` / `.cn` / `.me` 都可以；
- **域名指向中国大陆服务器或大陆加速节点时必须 ICP 备案**（免费但需要实名与审核时间）；用境外托管则不需要备案。

## 之后想加功能

按需再加，都是第三方服务，不影响现在的静态结构：

| 需求 | 方案 | 成本 |
| --- | --- | --- |
| 评论 | Giscus（基于 GitHub Discussions） | 免费 |
| 站内搜索 | Pagefind（构建后生成索引） | 免费 |
| 访问统计 | 自建 Umami / 51LA | 免费或有免费额度 |
| 图片托管 | 平台自带 / 对象存储 | 0～几元/月 |

## 常见问题

**页面中文乱码？** 确认文件是 UTF-8 编码（VS Code 右下角可切换）。

**改了文章但线上没更新？** 检查是否 `git push`，以及文章 `draft` 是否为 `false`。

**文章日期少一天？** front matter 的 `date` 加上 `+08:00` 时区。

**想换主题？** 现在用的是自带布局，更换需要改 `hugo.toml` 加 `theme = "xxx"` 并安装主题，或者继续改 `layouts/` 与 `static/css/style.css`。

**构建报错找不到 hugo？** 确认 `hugo.exe` 在 PATH 中，或用项目根目录的 `preview.cmd` / `build.cmd`（会自动回退到 `D:\Workspace\.tools\hugo-bin\hugo.exe`）。
