---
title: "用 Hugo 搭一个零成本的静态博客"
date: 2026-12-01T10:30:00+08:00
tags: ["Hugo", "建站"]
---

目标很明确：不买服务器、不付订阅费、国内能打开、以后只用 Markdown 写文章。下面是我实际采用的方案。

## 为什么选 Hugo

对比过几个静态生成器：

| 工具 | 构建速度 | 依赖 | 适合 |
| --- | --- | --- | --- |
| Hugo | 极快（毫秒级） | 单个二进制 | 想省心、文章多 |
| Hexo | 中等 | Node.js + npm | 中文生态熟悉 |
| Astro | 中等 | Node.js + npm | 想用组件写页面 |

选 Hugo 的决定性理由：它是**一个可执行文件**，不需要 Node 环境和几百兆的依赖树。换电脑时把 `hugo.exe` 复制过去就能继续写。

## 本地写作流程

```bash
# 新建一篇文章（草稿状态）
hugo new content posts/my-new-post.md

# 本地预览，包含草稿
hugo server -D

# 构建正式站点到 public/
hugo --minify
```

浏览器打开 <http://localhost:1313> 就能看到效果，保存 Markdown 后页面会自动刷新。

## 目录怎么组织

```text
personal-blog/
├── hugo.toml          # 站点配置：标题、菜单、描述
├── content/
│   ├── posts/         # 所有文章，一篇一个 .md
│   ├── about.md       # 关于页
│   └── _index.md      # 首页文案
├── layouts/           # 页面模板（本主题为自带最小布局）
├── static/css/        # 样式，想改配色就改这里
└── public/            # 构建产物，不提交到 Git
```

## 部署思路

构建产物是一堆纯 HTML/CSS，任何静态托管都能放：

1. 代码推到 GitHub 或 Gitee；
2. 在托管平台导入仓库，构建命令 `hugo --minify`，输出目录 `public`；
3. 绑定域名（可选），之后每次 `git push` 自动重新发布。

国内访问速度是唯一需要重点考虑的地方，具体见站点的部署说明。

## 一点提醒

静态博客不适合所有人：如果你需要在手机上随时写、需要评论区和会员功能、或者完全不想碰命令行，那么 WordPress 或托管博客服务会更合适。工具没有优劣，只有匹配。
