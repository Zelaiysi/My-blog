# 我的博客

一个零成本、纯静态的个人博客：Markdown 写文章，Hugo 构建，静态平台托管。没有数据库、没有后台、没有服务器要维护。

- **项目位置**：`D:\personal-blog`
- **构建工具**：Hugo（单个可执行文件，无需 Node.js），本目录 `.tools\hugo-bin\hugo.exe`
- **主题**：本项目自带的最小布局（`layouts/` + `static/css/style.css`），不依赖任何外部主题
- **功能**：按年份归档的首页、文章页（自动目录 / 上下篇）、标签页、RSS、浅色/深色自动切换、移动端适配
- **年度成本**：0 元（托管用免费额度；域名可选）

> 技术细节见 [TECH.md](TECH.md)，部署步骤见 [DEPLOY.md](DEPLOY.md)。

## 快速开始

### 1. 本地预览

双击 `preview.cmd`，或在项目目录执行：

```powershell
cd D:\personal-blog
.\preview.cmd
```

浏览器打开 <http://localhost:1313>，改 Markdown 或样式后自动刷新。

### 2. 构建

```powershell
.\build.cmd
```

产物在 `public\`，是一堆纯 HTML/CSS 文件，可以直接上传到任何静态托管。

### 3. 换电脑时安装 Hugo

> 完整迁移步骤（克隆仓库、重装 Hugo、配置 SSH、迁移验收）：见 [DEPLOY.md](DEPLOY.md) 第 11 节。

本目录 `.tools\hugo-bin\hugo.exe` 是当前电脑上的 Hugo v0.171.1（不在 Git 仓库里，换电脑需重装）。安装方式任选一种：

```powershell
winget install Hugo.Hugo.Extended   # Windows 包管理器
# 或到 https://github.com/gohugoio/hugo/releases 下载 hugo_*_windows-amd64.zip
# 解压后把 hugo.exe 放到 PATH，或者放到本目录的 .tools\hugo-bin\ 下
```

只用了 Hugo 基础功能，**不需要 extended 版本**。

## 写文章

```powershell
cd D:\personal-blog
.\tools\hugo-bin\hugo.exe new content posts/2026-12-10-my-post.md
```

或直接用编辑器在 `content\posts\` 下新建 `.md` 文件。新文章默认 `draft: true`（草稿，`hugo server -D` 可见，正式构建不输出）。写完把 `draft` 改成 `false` 或删掉该行。

文章头部（front matter）示例：

```yaml
---
title: "标题"
date: 2026-12-10T20:00:00+08:00
tags: ["Hugo", "建站"]
draft: false
---
```

- `date` 记得带 `+08:00`，否则按 UTC 计算，归档日期可能差一天；
- `tags` 会生成 `/tags/xxx/` 页面；
- 想固定链接，可加 `slug: "custom-url"`。

图片放 `static\images\`，正文用 `![说明](/images/foo.png)` 引用。

## 目录结构

```text
D:\personal-blog\
├── hugo.toml              # 站点配置：标题、描述、菜单、分类
├── content\
│   ├── _index.md          # 首页文案
│   ├── about.md           # 关于页
│   ├── posts\             # 所有文章
│   ├── posts\_index.md    # 「归档」页文案
│   └── tags\_index.md     # 「标签」页文案
├── layouts\
│   ├── index.html         # 首页（按年份归档）
│   ├── 404.html
│   ├── _default\          # baseof / list / single / term / terms
│   └── partials\          # head、footer、归档列表
├── static\
│   ├── css\style.css      # 全站样式
│   ├── css\chroma-*.css   # 代码高亮配色（浅色 / 深色）
│   └── favicon.svg
├── .tools\hugo-bin\       # 本地 Hugo 可执行文件（已在 .gitignore 中，不提交）
├── preview.cmd            # 本地预览
├── build.cmd              # 构建
└── public\                # 构建产物，已被 .gitignore 忽略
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

菜单在 `[[menus.main]]` 里增删；配色改 `static\css\style.css` 开头的 `:root` 变量（`--accent` 是主色）。

## 推送到 GitHub / Gitee

项目已经是一个本地 Git 仓库（含首次提交，分支 `main`），只差一个远程仓库地址。下面两条路选一条即可。

### 0. 先设置提交身份（只需一次）

```powershell
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

### 方式 A：推送到 GitHub

1. 打开 <https://github.com/new> 新建仓库：名称如 `my-blog`，**不要**勾选 “Add a README / .gitignore / license”（本地已有），Public 或 Private 都行；
2. 在项目目录执行：

   ```powershell
   cd D:\personal-blog
   git remote add origin https://github.com/<你的用户名>/my-blog.git
   git push -u origin main
   ```

3. 认证方式二选一：
   - **HTTPS + Token（最简单）**：GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → 生成一个带 `repo` 权限的 token，`git push` 提示密码时粘贴 token（不是登录密码）；
   - **SSH（一劳永逸）**：

     ```powershell
     ssh-keygen -t ed25519 -C "你的邮箱"        # 一路回车
     Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub   # 复制输出
     ```

     把公钥粘贴到 GitHub → Settings → SSH and GPG keys → New SSH key，然后把远程地址改成 SSH：

     ```powershell
     git remote set-url origin git@github.com:<你的用户名>/my-blog.git
     ```

### 方式 B：推送到 Gitee（国内更快）

1. 打开 <https://gitee.com/projects/new> 新建仓库（同样不要初始化 README），公开仓库需完成实名认证；
2. 执行：

   ```powershell
   cd D:\personal-blog
   git remote add origin https://gitee.com/<你的用户名>/my-blog.git
   git push -u origin main
   ```

3. 认证：HTTPS 用 Gitee 账号密码或「设置 → 私人令牌」；SSH 与 GitHub 类似，把公钥加到 Gitee → 设置 → SSH 公钥，地址用 `git@gitee.com:<用户名>/my-blog.git`。

### 之后每次发布

```powershell
cd D:\personal-blog
git add -A
git commit -m "新文章：标题"
git push
```

推到 GitHub 很慢时，可临时走代理（端口按自己的代理软件改）：

```powershell
git config --global http.https://github.com.proxy http://127.0.0.1:7890
```

或者：**Gitee 作主仓库 + GitHub 作镜像**（`git remote add github ...` 后 `git push github main`），国内拉取和备份两不误。

## 部署

构建产物是纯静态文件，国内读者优先选带国内节点的免费平台。

### 方案 A：腾讯云 EdgeOne Pages（推荐，国内访问快）

> 从零开始的完整步骤（含 GitHub 推送、备案、域名绑定、上线检查、排错）：[DEPLOY.md](DEPLOY.md)

1. 把仓库推到 GitHub 或 Gitee（见上一节）；
2. 打开 [EdgeOne Pages 控制台](https://edgeone.ai/products/pages)，导入仓库；
3. 构建配置：
   - 构建命令：`hugo --minify`
   - 输出目录：`public`
   - Hugo 版本：若平台默认版本旧，尝试设环境变量 `HUGO_VERSION=0.171.1`（各平台支持不同，以控制台为准）；
4. 保存后自动构建，平台分配默认域名，可直接访问。

免费额度、默认域名与流量限制以官网当前政策为准。**绑定自己的域名并走中国大陆节点加速，域名需要 ICP 备案。**

### 方案 B：Cloudflare Pages（免费，国内速度一般）

导入仓库，构建命令 `hugo --minify`、输出目录 `public`，加环境变量 `HUGO_VERSION=0.171.1`。免费无限流量，国内访问不稳定，适合有境外读者的站。

### 方案 C：GitHub Pages

适合只求免费、不太在意国内速度。用 GitHub Actions 构建后发布，或本地 `build.cmd` 后把 `public\` 推到 `gh-pages` 分支。

### 方案 D：自有服务器

`public\` 丢给 Nginx 即可。成本约 100–300 元/年，需自己管系统更新、证书和备案，与“零预算”冲突，不推荐起步。

## 域名与备案

- 不买域名也能上线：用平台分配的二级域名（如 `xxx.edgeone.app`），无需备案；
- 想用自己的域名：约 30–60 元/年；
- **域名指向中国大陆服务器或大陆加速节点时必须 ICP 备案**（免费，但需实名与审核时间）；用境外托管则不需要。

## 之后想加功能

| 需求 | 方案 | 成本 |
| --- | --- | --- |
| 评论 | Giscus（基于 GitHub Discussions） | 免费 |
| 站内搜索 | Pagefind（构建后生成索引） | 免费 |
| 访问统计 | 自建 Umami / 51LA | 免费或有免费额度 |
| 图片托管 | 平台自带 / 对象存储 | 0～几元/月 |

## 常见问题

**页面中文乱码？** 确认文件是 UTF-8 编码（VS Code 右下角可切换）。

**改了文章但线上没更新？** 确认 `git push` 了、文章 `draft` 为 `false`，并等平台自动构建完成。

**文章日期少一天？** front matter 的 `date` 加 `+08:00` 时区。

**`git push` 报 `remote origin already exists`？**

```powershell
git remote set-url origin <新的仓库地址>
```

**`git push` 报 `failed to push some refs`？** 远程仓库初始化过 README 导致的，拉一下再推：

```powershell
git pull --rebase origin main
git push -u origin main
```

**构建报错找不到 hugo？** 确认 `hugo.exe` 在 PATH，或用 `preview.cmd` / `build.cmd`（会自动回退到 `.tools\hugo-bin\hugo.exe`）。

**想换主题？** 现在用的是自带布局；换主题需在 `hugo.toml` 加 `theme = "xxx"` 并安装主题，或继续改 `layouts\` 与 `static\css\style.css`。
