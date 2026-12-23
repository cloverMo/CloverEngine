"""在 Pages 中复用仓库里的安装包、演示和教程示例。"""
import os
import re
from pathlib import Path

from mkdocs.structure.files import File

ROOT = Path(__file__).resolve().parents[1]
# 保留仓库内的相对路径。新版本的发布目录须显式加入。
ASSETS = {
    "downloads/1.0": {".jar", ".zip", ".txt"},
    "media": {".png", ".jpg", ".mp4"},
    "examples/client": {".json", ".png", ".properties"},
    "examples/server": {".yml", ".yaml"},
    "studio": {".bbmodel", ".txt"},
}


def on_config(config):
    base = os.getenv("PAGES_BASE_URL")
    if base:
        config.site_url = base.rstrip("/") + "/"
    return config


def on_files(files, *, config):
    # GitHub 和文档站共用仓库根目录的使用许可。
    files.append(File(
        "LICENSE.md", src_dir=str(ROOT), dest_dir=config.site_dir,
        use_directory_urls=config.use_directory_urls,
    ))
    for folder, extensions in ASSETS.items():
        for path in sorted((ROOT / folder).rglob("*")):
            if path.is_file() and path.suffix in extensions:
                files.append(File(
                    path.relative_to(ROOT).as_posix(),
                    src_dir=str(ROOT), dest_dir=config.site_dir,
                    use_directory_urls=config.use_directory_urls,
                ))


def on_page_markdown(markdown, **kwargs):
    # Markdown 在 GitHub 里保留 ../ 和原文件下载链接，站内交给 MkDocs 计算相对 URL。
    return re.sub(
        r"\]\(\.\./(LICENSE\.md|(?:downloads|examples|studio|media)/[^)?\n]+)(?:\?raw=true)?\)",
        r"](\1)", markdown,
    )
