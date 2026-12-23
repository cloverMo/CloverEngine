# 维护四叶草引擎文档

文档站使用 MkDocs 1.6 和 Material 9，构建环境为 Python 3.12。Minecraft 双端和建模工具使用 Java 8。

## 本地预览

在仓库根目录执行以下命令。首次使用时创建虚拟环境，已有环境可以直接启动预览。

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m mkdocs serve
```

浏览器访问 [本地文档站](http://127.0.0.1:8000/)。修改 `docs/` 中的 Markdown 后自动刷新。macOS 和 Linux 可用 `python3.12 -m venv .venv` 创建环境，然后把上述 Python 路径换成 `.venv/bin/python`。

提交前用同一个虚拟环境执行以下检查。严格构建会报告无效文档链接，第二步检查生成的 HTML、搜索索引、页面锚点和下载文件的 SHA-256。

```powershell
.\.venv\Scripts\python.exe -m mkdocs build --strict
.\.venv\Scripts\python.exe tools/check_site.py
```

## 更新内容和下载包

- `mkdocs.yml` 控制导航和主题，`docs/` 下每个 Markdown 对应一个栏目。中文专有词写入 `tools/terms.txt`，每行一个。页面之间用相对路径，例如 `[模型配置](models.md)`。
- 安装包、示例、工程与媒体只存一份。文档链接沿用 GitHub 相对路径，例如 `[下载](../downloads/1.0/CloverEngine-1.0-MC1.12.2.zip?raw=true)`。`tools/pages.py` 在构建时把指定的文件纳入站点并转换链接。请直接链接到具体文件。
- 仓库根目录的 `LICENSE.md` 会自动生成文档站的使用许可页。制作双端包和建模工具包时，将发布时的 `LICENSE.md` 放在 ZIP 根目录，并保留第三方许可文件。
- 新版本使用独立的 `downloads/<版本>/` 目录，更新 `.gitignore` 放行对应的 ZIP 和 JAR，并在 `tools/pages.py` 的 `ASSETS` 中加入该目录。在版本目录生成 `SHA256SUMS.txt`，每行写小写 SHA-256、两个空格和文件名。更新首页、安装页、兼容表与更新日志，保留旧链接。
- 对照结果请注明实际构建、硬件、场景、计时窗口和录像差异。压测临时文件、日志、原始采样与报告只放在被忽略的 `lab/`。Git 提交标题与正文使用中文。不要提交 `site/`、虚拟环境或私有配置。

## 发布到 GitHub Pages

首次准备上线时，在 GitHub 仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。推送 `main` 或在 **Actions → 构建和发布文档 → Run workflow** 选择 `main` 可发布。

[工作流](.github/workflows/pages.yml)自动读取 Pages 地址，支持仓库子路径。拉取请求只执行构建与校验。部署成功后从工作流的 `github-pages` 环境打开站点。无需维护单独的发布分支。
