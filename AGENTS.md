# Scout Liao 个人网站协作说明

这是 Scout 的中英文 VFX 作品集与图形学研究网站。线上首页为 <https://alsc001.github.io/>。访客首次打开根网址看到英文，手动切换后记住选择。

## 两个人工智能助手如何分工

- 按具体页面或卡片接任务。例如 Claude 改海洋重建论文时，Codex 可以改 CV。任务开始时说明会动哪一页、会不会涉及首页或全站导航。
- 每个助手用独立的本地目录和工作分支。Claude 默认用 `claude/site`，Codex 默认用 `codex/site`。开始新任务前运行 `git fetch origin`、`git status -sb`，在干净的工作分支上合入 `origin/main`，保留正在进行的工作。
- 首页、语言切换和共用样式会影响多条路线。两项任务都涉及这些文件时，先合入一项，再把另一项接到最新版本上。交接写清分支、提交、可看的页面和已测试的交互。

## 发布和找回版本

- 已完成的页面默认自动发布。助手核对本次改动、提交对应源文件后，在自己的工作分支运行 `python scripts/submit.py`。它使用这台电脑已有的 GitHub 登录，推送提交、创建或复用 Pull Request，并安排检查通过后合并。Scout 指定只看草稿时，先交付预览。
- GitHub 在 Pull Request 和合并后的 `main` 各构建一次，分别用桌面和手机尺寸检查语言、研究入口、作品集和 CV 下载。合并有冲突时在原分支解决，检查失败时修复后再提交。
- GitHub Pages 使用合并后通过检查的构建产物。工作分支提交源文件和 `public/` 素材即可。上线后工作流核对公开网址返回的提交编号，并自动创建 `vYYYY.MM.DD.N` 版本。交付时给出线上页面、版本或失败检查链接。
- 要恢复某项改动，从最新主分支恢复先前版本的相关源文件，再走相同的检查和发布流程。

## 网站从哪里改

| 要改什么 | 先看哪里 |
| --- | --- |
| 首页、项目和 CV 的入口、语言与分享 | `src/pages/`、`src/components/FolioSite.astro`、`src/data/folio-shares.ts` |
| 作品卡片、论文演示和播放器 | `设计评审/双语三版/` 中的 JS 和 CSS。这些文件由 `src/data/folio-assets.ts` 读取并打包上线 |
| OceanScope、Parameter Lab 流程和新工具 | `src/scripts/`、`src/data/`、`src/styles/` |
| 影片、图片、公开采样和简历 PDF | `public/`。先查现有素材与署名，再增补 |
| GitHub Pages 自动发布 | `.github/workflows/portfolio.yml`。`docs/` 留存了转为自动构建前的静态版本 |

## 本地预览

从项目根目录运行。安装依赖使用仓库内的锁文件。

```sh
pnpm install --frozen-lockfile
pnpm dev --host 127.0.0.1
```

开发服务会显示实际地址。检查与 GitHub Pages 相同的静态 `.html` 链接时，两边使用各自的输出目录和端口，可以同时预览。Claude 在自己的目录运行以下命令。

```sh
pnpm exec astro build --outDir ../Scout-Portfolio-Claude-preview
python -m http.server 4391 --bind 127.0.0.1 --directory ../Scout-Portfolio-Claude-preview
```

Codex 在自己的目录运行以下命令。

```sh
pnpm exec astro build --outDir ../Scout-Portfolio-Codex-preview
python -m http.server 4392 --bind 127.0.0.1 --directory ../Scout-Portfolio-Codex-preview
```

用自己的预览端口打开英文 `/en.html?lang=en` 或中文 `/index.html?lang=zh`。要复现云端检查，运行 `pnpm build`、`pnpm exec playwright install chromium` 和 `pnpm exec playwright test`。Windows 上也可以设置 `$env:PORTFOLIO_BROWSER_CHANNEL='msedge'` 来使用已安装的 Edge。

## 页面做到什么程度可以交接

- 沿用已确认的纯白底、衬线排版、蓝色交互提示和卡内试玩。修改一个组件时，走一遍首页卡片、详情页、返回这张卡的实际路径。
- 桌面与手机宽度各查中英文。涉及影片或研究对比时，实际播放、拖动、切换语言，核对镜头、帧和播放状态。涉及分享时，把链接粘到新标签页验证。涉及 CV 时，检查一页 A4 和 PDF 中的项目链接。
- 作品署名沿用已确认的项目分工。海洋重建属于与导师、团队合作的在研论文，Scout 主要负责数据生成、协助模型训练和开发 OceanScope 评估工具。实验读数与预测素材取自已核对的项目资料。
- 查找海洋重建的完整「水面对照」时，从首页该论文卡的 `#paper-evidence` 进入。论文正文里的模型路线、结果和求解器有各自的内容。
