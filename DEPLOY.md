# 部署完整步骤（EdgeOne Pages / Cloudflare Pages）

> 适用项目：`D:\personal-blog`（Hugo 静态站）
> 目标地址：`https://blog.zelaiysi.com/`
> 最终链路：本地目录 → GitHub 仓库 → 托管平台构建 → CDN → 你的域名
> 托管平台二选一：EdgeOne Pages（第 2–4 节）或 Cloudflare Pages（第 10 节，免备案）

本文按顺序执行即可，每一步都给了验证方法。遇到问题先看第 7 节「排错」。

---

## 0. 开始之前：准备清单

| 需要准备 | 说明 |
| --- | --- |
| GitHub 账号 | 没有就注册，邮箱验证一下 |
| 腾讯云 / EdgeOne 账号 | 需要**实名认证**（个人身份证），否则无法创建项目和备案 |
| 域名 `zelaiysi.com` | 已购买并完成**域名实名认证**（国内注册商 5 天内必须实名） |
| 本地项目 | `D:\personal-blog`，Hugo 在 `.tools\hugo-bin\hugo.exe` |
| 站点地址 | 已写入 `hugo.toml`：`baseURL = "https://blog.zelaiysi.com/"` |

两个决策先定下来，后面步骤会分叉：

- **加速区域**：选「中国大陆」→ 访问快，但自定义域名**必须 ICP 备案**；选「全球（不含中国大陆）」→ 自定义域名免备案，但大陆节点不生效、速度一般。

**不打算备案？** 创建项目时直接选「全球（不含中国大陆）」，然后跳过第 3 节、直接做第 4 节绑定域名（不需要填备案号），详见 3.0。
- **主域名**：本文以子域名 `blog.zelaiysi.com` 为主；裸域 `zelaiysi.com` 建议做 301 跳转到 `blog.`，不要两份内容并存。

---

## 1. 阶段一：把代码推送到 GitHub

### 1.1 设置 Git 提交身份（只做一次）

打开 PowerShell：

```powershell
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

验证：`git config --global --list` 能看到这两项。

### 1.2 在 GitHub 创建空仓库

1. 打开 <https://github.com/new>；
2. Repository name 填 `my-blog`（可自定）；
3. **不要勾选** "Add a README file"、"Add .gitignore"、"Choose a license"——本地项目已经有了，勾选会导致首次推送冲突；
4. 可见性选 **Private** 或 **Public** 都行（对备案、速度无影响）；
5. 点 **Create repository**。

创建成功后页面会显示仓库地址，形如：

```text
https://github.com/<你的用户名>/my-blog.git
```

### 1.3 关联远程仓库并推送

```powershell
cd D:\personal-blog
git remote add origin https://github.com/<你的用户名>/my-blog.git
git push -u origin main
```

> 本地仓库已经初始化过（分支 `main`，已有提交），**不要**再执行 `git init`。

### 1.4 认证方式（二选一）

**方式 A：HTTPS + Personal Access Token（最简单）**

1. GitHub 右上角头像 → **Settings** → 左侧最下 **Developer settings** → **Personal access tokens** → **Tokens (classic)** → **Generate new token (classic)**；
2. Note 随便写（如 `blog-push`），Expiration 选 90 天或自定义，勾选 **`repo`** 权限，生成；
3. 复制生成的 token（页面只显示一次）；
4. 回到终端执行 `git push -u origin main`，提示 `Username` 填 GitHub 用户名，`Password` **粘贴 token**（不是账号密码）。

**方式 B：SSH（配一次，以后免认证）**

```powershell
ssh-keygen -t ed25519 -C "你的邮箱"        # 一路回车，密码可留空
Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub   # 复制输出的整行公钥
```

把公钥粘贴到 GitHub → **Settings** → **SSH and GPG keys** → **New SSH key**，然后：

```powershell
cd D:\personal-blog
git remote set-url origin git@github.com:<你的用户名>/my-blog.git
git push -u origin main
```

### 1.5 验证推送成功

1. 刷新 GitHub 仓库页面，应能看到 `hugo.toml`、`content/`、`layouts/` 等文件；
2. 确认**没有**上传：`public/`、`.tools/`（已在 `.gitignore` 中忽略）；
3. 本地 `git status` 应显示 `working tree clean`。

### 1.6 推送常见错误

| 报错 | 原因 | 解决 |
| --- | --- | --- |
| `remote origin already exists` | 已配过远程地址 | `git remote set-url origin <新地址>` |
| `failed to push some refs` / `non-fast-forward` | 远程仓库初始化过文件 | `git pull --rebase origin main` 后再 push |
| `Authentication failed` | 用了账号密码而非 token | 改用 Personal Access Token |
| `Support for password authentication was removed` | GitHub 已禁用密码 | 同上，用 token 或 SSH |
| `src refspec main does not match any` | 本地分支不叫 main | `git branch -M main` 后重试 |
| 推送很慢/超时 | 网络问题 | 配代理：`git config --global http.https://github.com.proxy http://127.0.0.1:7890`（端口按自己的代理改） |

---

## 2. 阶段二：EdgeOne Pages 创建项目并首次部署

### 2.1 登录控制台

1. 打开 <https://console.tencentcloud.com/edgeone>（或从 [edgeone.ai](https://edgeone.ai) 点「控制台」进入）；
2. 首次使用需完成**实名认证**；个人实名按提示上传身份证并人脸核验，一般几分钟到一天。

### 2.2 创建项目

1. 进入控制台后切到 **Makers / Pages** 标签页；
2. 点 **创建项目**；
3. 创建方式选 **导入 Git 仓库**。

> 其他两种方式了解一下即可：**从模板开始**（用官方模板起新站）、**直接上传**（本地 `build.cmd` 后拖 `public\` 上去，无需 Git，但之后不能切回自动部署）。你的项目用「导入 Git 仓库」。

### 2.3 授权并选择仓库

1. 点 **GitHub**，在弹出页授权 **EO Makers**（可只授权单个仓库，更安全）；
2. 回到创建页，选择仓库 `my-blog`，分支选 `main`。

### 2.4 填写构建配置

| 配置项 | 填写值 | 说明 |
| --- | --- | --- |
| 框架预设 | Hugo | EdgeOne 对 Hugo 有零配置预设，能自动识别构建命令与输出目录 |
| 构建命令 | `hugo --minify` | 若预设已自动填对就不用改 |
| 输出目录 | `public` | Hugo 默认产物目录，同上 |
| 加速区域 | 中国大陆（需备案）或全球（免备案） | 与第 3 节备案强相关 |
| 项目名称 | `my-blog` | 仅展示用 |

补充说明：

- 平台一般自带 Hugo 运行环境，无需在仓库里装 Hugo；
- 你的 `.tools/` 目录不会上传到仓库，平台构建不依赖它；
- 如果构建日志提示 Hugo 版本差异导致模板报错，优先看日志定位，实在不行改用「直接上传 `public\`」兜底（会失去自动部署）。

### 2.5 开始部署并看日志

1. 点 **开始部署**；
2. 等待状态从「构建中」变为「成功」，首次通常 1–3 分钟；
3. 构建失败时点开日志：常见是构建命令写错（如写成 `npm run build`）、输出目录填错、Hugo 版本不兼容。

### 2.6 用默认域名验证

部署成功后平台会给一个默认访问地址（形如 `xxx.edgeone.app` 或预览链接）。逐项检查：

- [ ] 首页能打开，文章列表按年份分组
- [ ] 点进任意文章，CSS 样式正常、代码块有高亮、目录能跳转
- [ ] `/tags/` 标签页可访问，点标签能看到文章
- [ ] `/index.xml` 能打开（RSS）
- [ ] `/sitemap.xml` 能打开，里面的地址是 `https://blog.zelaiysi.com/...`
- [ ] 随便输一个不存在的地址，显示 404 页面
- [ ] 手机浏览器打开，排版不挤

> 注意：默认域名下页面里的 canonical 指向 `blog.zelaiysi.com`，这是预期现象，绑定正式域名后即一致。

---

## 3. 阶段三：ICP 备案（选大陆加速才需要）

### 3.0 不打算备案：走「全球（不含中国大陆）」

1. 创建项目时**加速区域**选「全球（不含中国大陆）」，绑定自定义域名时无需备案号；
2. 跳过 3.1–3.4，直接做第 4 节；
3. 域名 DNS 继续用 DNSPod / 阿里云解析也没问题——备案针对的是**服务器/加速节点**，不是 DNS 服务商；
4. 代价：大陆节点不生效，国内访问速度一般，个别时段会波动；
5. 以后想加速再备案：备案号下来后把项目加速区域改为「中国大陆」（或新建大陆区域项目、迁移域名），**代码和配置都不用改**。

> 如果创建时已经选了「中国大陆」想改：先看项目设置里能否切换加速区域；若平台不允许切换，就新建一个「全球（不含中国大陆）」项目、导入同一个仓库，把域名迁移过去，再删除旧项目。

> 一句话：**域名解析到中国大陆加速节点，必须备案；只走境外节点不需要。** 备案免费，但需要时间（一般 7–20 天）。

### 3.1 前提条件

- 域名 `zelaiysi.com` 在**国内注册商**（阿里云 / 腾讯云等）购买，并完成**域名实名认证**；国外注册商买的域名需先转入国内注册商才能备案；
- 你有腾讯云账号并完成个人实名；
- 网站内容合规：个人博客不能涉及经营性内容。

### 3.2 提交备案

1. 进入腾讯云 **ICP 备案**控制台（腾讯云官网搜索「备案」）；
2. 选「首次备案」→ 填写主体信息（身份证、手机号、应急联系方式）；
3. 填写网站信息：
   - 网站名称建议写「XX 的博客」，不要写公司/品牌类敏感词；
   - 域名填 `zelaiysi.com`（备案是按域名，子域名 `blog.` 不用单独备案）；
   - 服务内容选「博客 / 个人网站」；
4. 按提示做**人脸核验 / 幕布拍照**，提交初审；
5. 初审通过后由腾讯云提交管局，管局审核期间**可能电话核验**，保持手机畅通；
6. 审核通过后拿到**备案号**（形如 `粤ICP备XXXXXXXX号-1`）。

### 3.3 等待期间怎么办

- 站点先用平台默认域名正常上线、照常更新，备案不影响构建；
- 备案通过后再做第 4 节绑定自有域名；
- 备案信息变更（换手机号等）要及时更新，否则可能被注销。

### 3.4 备案号展示

备案成功后，网站底部需要有备案号并链接到 `https://beian.miit.gov.cn/`。本项目可以改 `layouts/partials/footer.html` 增加一行：

```html
<a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">粤ICP备XXXXXXXX号-1</a>
```

改完 `build.cmd` 重新构建、提交推送即可。

---

## 4. 阶段四：绑定自定义域名 `blog.zelaiysi.com`

### 4.1 在 EdgeOne 添加域名

1. 进入项目 → **域名管理** → **自定义域名** → 添加域名；
2. 填写 `blog.zelaiysi.com`；
3. 若项目加速区域是「中国大陆」，此时要求填写**备案号**；选「全球（不含中国大陆）」则不需要备案号，直接下一步；
4. 保存后平台会显示一条 **CNAME 目标地址**（如 `xxx.edgeone.app` 或类似），复制它。

### 4.2 到 DNS 控制台加解析

到 `zelaiysi.com` 的域名解析控制台（阿里云/腾讯云/DNSPod/Cloudflare 等）添加：

| 主机记录 | 类型 | 记录值 | TTL |
| --- | --- | --- | --- |
| `blog` | CNAME | 平台上复制的 CNAME 目标地址 | 600（10 分钟） |

注意事项：

- **用 Cloudflare 管 DNS**：这条记录要设为 **DNS only（灰云）**，橙云会改写 CNAME、和平台证书校验冲突；
- 不要同时给 `blog` 配 A 记录，会和 CNAME 冲突；
- 主域名 `zelaiysi.com` 如需跳转，用平台或 DNS 的 301 规则跳到 `https://blog.zelaiysi.com/`，不要配置成另一份站点。

### 4.3 验证解析生效

```powershell
nslookup blog.zelaiysi.com
Resolve-DnsName blog.zelaiysi.com
```

- 能返回 CNAME 目标地址即解析生效；
- 刚加完一般 1–10 分钟生效，最长不超过 TTL；
- 若返回「不存在」，检查主机记录是否只填了 `blog`（不要填完整域名）、记录值是否复制完整。

### 4.4 配置 HTTPS

1. 域名管理里为 `blog.zelaiysi.com` **申请免费证书**（或使用 SSL 托管证书），等待签发（几分钟到几小时）；
2. 证书生效后，开启 **强制 HTTPS**（HTTP 自动 301 到 HTTPS）；
3. 浏览器访问 `https://blog.zelaiysi.com/`，地址栏显示锁形图标即成功。

### 4.5 上线后最终检查

- [ ] `https://blog.zelaiysi.com/` 打开正常，无证书警告
- [ ] 页面内链接、CSS、favicon 都正常加载
- [ ] `https://blog.zelaiysi.com/index.xml` 里文章链接都是新域名
- [ ] `https://blog.zelaiysi.com/sitemap.xml` 里全是新域名
- [ ] 手机 4G/5G 网络下访问也正常
- [ ] 底部备案号（如已备案）显示并链接到工信部

---

## 5. 阶段五：日常发布流程

```powershell
cd D:\personal-blog

# 1) 新建文章（草稿）
.\.tools\hugo-bin\hugo.exe new content posts/2026-12-20-my-post.md

# 2) 本地预览（含草稿）
.\preview.cmd            # 浏览器打开 http://localhost:1313

# 3) 写完，把 front matter 里 draft 改成 false

# 4) 本地构建自检（可选，但建议）
.\build.cmd

# 5) 提交并推送
git add -A
git commit -m "新文章：标题"
git push
```

push 后 EdgeOne 会自动拉取、构建、发布，通常 1–3 分钟上线。到项目「构建部署」页面能看到本次部署记录。

> 静态 HTML 一般即时生效；如果你后续在平台配置了 CDN 缓存规则，改完内容可能需要手动**刷新缓存**，具体看平台缓存配置。

---

## 6. 回滚与多环境

- **回滚**：项目 →「构建部署」→ 找到历史成功部署 → 重新部署该版本；或本地 `git revert` 后 push；
- **预览环境**：平台支持把某次部署发布到隔离的预览环境，适合大改版先验收再上线；
- **多分支**：主分支 `main` 对应生产；想试新主题可开分支，合并回 main 才发布。

---

## 7. 排错指南

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| 构建失败：`hugo: command not found` | 框架预设没识别成 Hugo | 在项目设置里把构建命令改成 `hugo --minify`，或重新选框架预设 |
| 构建成功但访问 404 | 输出目录填错 | 确认是 `public`（不是 `dist`、`build`） |
| 页面没样式 | CSS 路径或 baseURL 问题 | 检查 `hugo.toml` 的 `baseURL` 是否以 `/` 结尾；查看页面源码里 CSS 是否 404 |
| 链接跳到 `example.com` | baseURL 没改 | 改 `hugo.toml` 第一行并重新构建（本项目已设置为你的域名） |
| 域名一直「待验证」 | CNAME 没生效 / 填错 | `nslookup` 检查；确认主机记录为 `blog`、目标地址完整；Cloudflare 设为灰云 |
| 证书一直签发中 | 解析未生效 / 备案信息不一致 | 解析生效后再申请；大陆加速必须已备案 |
| 备案被驳回 | 网站名称/内容不合规、电话没接 | 按短信提示修改，常见是把个人博客写成「XX 平台/公司」 |
| 自定义域名打不开但默认域名正常 | DNS 或证书未就绪 | 先等解析生效，再看证书状态 |
| 推送后线上没更新 | 构建未触发 / 构建失败 | 看「构建部署」最新记录；确认推的是 `main` 分支 |
| 页面中文乱码 | 文件不是 UTF-8 | 编辑器另存为 UTF-8 |

---

## 8. 成本与限制

- 托管：EdgeOne Pages 免费版有额度限制（构建次数、流量、自定义域名数量等），以[官网定价页](https://edgeone.ai/zh/pricing)当前政策为准；
- 域名：`zelaiysi.com` 每年续费约 30–90 元；
- 备案：免费；
- 证书：平台免费证书；
- 超出免费额度会提示升级，个人博客正常写作量一般用不完。

## 9. 官方文档

- 快速部署：<https://edgeone.ai/zh/document/70404>
- Hugo 框架指南（零配置）：<https://pages.edgeone.ai/zh/document/hugo>
- 自定义域名：<https://edgeone.ai/document/175201436224495616>
- 免费/付费套餐：<https://edgeone.ai/zh/pricing>

---

---

## 10. 备选平台：Cloudflare Pages（免备案）

> 适用场景：不想备案、想多一个免费托管；与 EdgeOne 可随时切换，代码一行不用改。
> 官方文档：[Hugo 指南](https://developers.cloudflare.com/pages/framework-guides/deploy-a-hugo-site/) · [自定义域名](https://developers.cloudflare.com/pages/configuration/custom-domains/)

### 10.1 和 EdgeOne 的差异

| 项 | Cloudflare Pages | EdgeOne Pages（全球区域） |
| --- | --- | --- |
| 备案 | 不需要 | 不需要 |
| 国内速度 | 一般（无大陆节点） | 一般 |
| 免费额度 | 500 次构建/月，静态带宽不限 | 有免费套餐，以官网为准 |
| 私有仓库 | 支持 | 支持（需授权） |
| 域名 DNS | 可留在原解析商，加 CNAME 即可 | 同上 |

### 10.2 接入步骤

1. 打开 <https://dash.cloudflare.com> 注册/登录（免费版不需要绑卡）；
2. 左侧 **Workers & Pages** → **Create application**；若出现新引导页，点底部的 **Continue to Pages**（别误入 Workers Static Assets）；
3. 选 **Import an existing Git repository** → **Connect GitHub**；
4. GitHub 授权时**只勾选 `My-blog` 这个仓库**（私有仓库必须授权）→ Install；
5. 选中 `Zelaiysi/My-blog` → **Begin setup**；
6. 填写构建配置（见 10.3）→ **Save and Deploy**；
7. 等 1–2 分钟，拿到 `https://my-blog.pages.dev`，先按 2.6 的清单验收；
8. 绑定正式域名（见 10.4）。

### 10.3 构建配置

| 配置项 | 填写值 |
| --- | --- |
| Project name | `my-blog`（决定 `*.pages.dev` 前缀） |
| Production branch | `main` |
| Framework preset | Hugo（可选） |
| Build command | `hugo --minify` |
| Build output directory | `public` |
| Root directory | 留空 |

环境变量（**Settings → Variables and Secrets**）：

```text
HUGO_VERSION = 0.171.1
```

- Cloudflare 构建镜像自带 Hugo，但默认版本可能较旧，指定 0.171.1 与本地一致，避免模板/配置差异导致构建失败；
- **不要**按官方示例改成 `hugo -b $CF_PAGES_URL`：你的 `baseURL` 已固定为 `https://blog.zelaiysi.com/`，加 `-b` 会让 canonical/RSS/sitemap 指向 `*.pages.dev` 预览地址。

### 10.4 绑定域名 `blog.zelaiysi.com`

1. 项目 → **Custom domains** → **Set up a custom domain** → 输入 `blog.zelaiysi.com`；
2. 若域名 DNS 已托管在 Cloudflare：会自动创建 CNAME，确认即可；
3. 若 DNS 在阿里云/腾讯云等：到解析控制台加记录：

   ```text
   主机记录  类型    记录值
   blog      CNAME   my-blog.pages.dev
   ```

4. 等待状态从 `Initializing` 变为 `Active`，证书自动签发；
5. 域名在 Cloudflare 托管时，到 **SSL/TLS → Edge Certificates** 打开 **Always Use HTTPS**。

> 不需要把整个域名的 NS 迁到 Cloudflare，只加一条 CNAME 即可。

### 10.5 日常与回滚

- `git push` 到 `main` → 自动构建部署，1–2 分钟上线；
- 其他分支/PR 会生成预览部署；
- 回滚：**Deployments** → 选历史成功版本 → **Rollback to this deployment**；
- 免费额度：500 次构建/月、单次部署最多 2 万个文件，静态请求与带宽不计量。

### 10.6 排错

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `hugo: not found` / 版本报错 | 未指定 Hugo 版本 | 加 `HUGO_VERSION=0.171.1`，重试部署 |
| 构建成功但访问 404 | 输出目录填错 | Build output directory 改为 `public` |
| 页面没样式 | baseURL 写错 | 确认 `hugo.toml` 的 `baseURL` 以 `/` 结尾 |
| 域名一直 `Initializing` | CNAME 未生效/记录值错 | `nslookup blog.zelaiysi.com` 检查是否指向 `my-blog.pages.dev` |
| 私有仓库选不到 | GitHub App 未授权该仓库 | GitHub → Settings → Applications → Cloudflare Pages → 加上 `My-blog` |
| push 后没构建 | 推的不是 `main` | 确认分支，或改 Production branch |

---

## 11. 换电脑迁移清单

> 一句话结论：新电脑只需要三样东西——**仓库代码（git clone）、Hugo 可执行文件、GitHub 认证（SSH 私钥或 token）**。文章在 `content/` 里跟着仓库走，域名和托管都在云端，都不用搬。

### 11.1 推荐方式：从 GitHub 重新克隆

```bat
:: 1) 新电脑装 Git（如果还没有）
winget install --id Git.Git -e

:: 2) 生成 SSH 密钥（每台设备单独一把，不要共用）
ssh-keygen -t ed25519 -C "你的邮箱"
type %USERPROFILE%\.ssh\id_ed25519.pub
```

把公钥贴到 GitHub → Settings → SSH and GPG keys → New SSH key。

```bat
:: 3) 克隆仓库（注意：仓库里不含 public/ 和 .tools/）
git clone git@github.com:Zelaiysi/My-blog.git D:\personal-blog
cd /d D:\personal-blog

:: 4) 装 Hugo（二选一）
winget install --id Hugo.Hugo -e
:: 或到 https://github.com/gohugoio/hugo/releases 下载 hugo_0.171.1_windows-amd64.zip，
::   解压出 hugo.exe，放到 D:\personal-blog\.tools\hugo-bin\hugo.exe
```

```bat
:: 5) 验证
git status
hugo version
preview.cmd
build.cmd
```

`preview.cmd` / `build.cmd` 会优先用 PATH 里的 Hugo，找不到再用 `.tools\hugo-bin\hugo.exe`，两种装法都能跑。

### 11.2 不需要搬的东西

| 项 | 原因 |
| --- | --- |
| `public/` | 构建产物，`build.cmd` 重新生成 |
| `.tools/`（Hugo 60MB） | 已在 `.gitignore`，新电脑重新装即可 |
| 域名 / DNS / 托管配置 | 都在云端，和电脑无关 |
| GitHub 仓库设置 | 云端 |

### 11.3 如果旧电脑已经不能联网：直接拷贝目录

1. 用 U 盘/移动硬盘复制整个 `D:\personal-blog`，**注意 `.git` 是隐藏目录，必须一起复制**（否则历史记录全丢）；
2. 新电脑上仍然要重新装 Hugo 到 `.tools\hugo-bin\`（见 11.1 第 4 步）；
3. 仍然建议在 GitHub 上给新电脑单独配一把 SSH key（不要把旧电脑的 `.ssh` 拷过去共用）；
4. 拷贝后执行 `git status` 确认仓库正常，再 `build.cmd` 验证。

### 11.4 迁移后验收清单

- [ ] `git status` 干净，`git log` 能看到历史提交
- [ ] `git remote -v` 指向 `git@github.com:Zelaiysi/My-blog.git`
- [ ] `hugo version` 输出 v0.171.1（或相近版本）
- [ ] `preview.cmd` 能打开 <http://localhost:1313>
- [ ] `build.cmd` 成功，`public\` 生成
- [ ] 改一篇文章 → commit → push，GitHub 有记录，托管平台自动构建成功

### 11.5 旧电脑善后

- GitHub → Settings → SSH and GPG keys，删除旧电脑对应的那把 key（尤其电脑要卖/送人时）；
- 清掉本地 Git 凭据（Windows 凭据管理器里与 github.com 相关的条目）；
- 旧磁盘处置前确认 `.ssh` 目录已删除。


## 附：命令速查

```powershell
# 预览（含草稿）
.\preview.cmd

# 构建到 public\
.\build.cmd

# 手动构建
.\.tools\hugo-bin\hugo.exe --minify --cleanDestinationDir

# 新建文章
.\.tools\hugo-bin\hugo.exe new content posts/新文章名.md

# 发布
git add -A; git commit -m "说明"; git push

# 查看远程与状态
git remote -v
git status
git log --oneline

# 域名解析检查
nslookup blog.zelaiysi.com
```
