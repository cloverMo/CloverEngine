"""验证构建产物的本地链接、锚点和发布包。运行前先执行 mkdocs build。"""
import hashlib
import json
import os
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
BASE = os.environ.get("PAGES_BASE_URL") or "https://localhost"
PREFIX = urlsplit(BASE).path.rstrip("/") + "/"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id":
                self.ids.add(value)
            if key in ("href", "src", "poster") and value:
                self.links.append(value)


def check_links():
    pages = {p: Page(p) for p in SITE.rglob("*.html")}
    if SITE / "index.html" not in pages:
        raise SystemExit("找不到站点首页，请先运行 mkdocs build")
    search = json.loads((SITE / "search/search_index.json").read_text(encoding="utf-8"))
    pages[SITE / "index.html"].links.extend(d["location"] for d in search["docs"])
    count = 0
    for path, page in pages.items():
        for link in page.links:
            if urlsplit(link).netloc or urlsplit(link).scheme:
                continue
            source = PREFIX + path.relative_to(SITE).as_posix()
            target = urlsplit(urljoin(source, link))
            if not target.path.startswith(PREFIX):
                raise SystemExit(f"{path} 链接越过站点目录 {link}")
            dest = SITE / unquote(target.path[len(PREFIX):])
            if dest.is_dir():
                dest = dest / "index.html"
            if not dest.is_file():
                raise SystemExit(f"{path} 链接指向不存在的文件 {link}")
            if dest in pages and target.fragment and unquote(target.fragment) not in pages[dest].ids:
                raise SystemExit(f"{path} 链接指向不存在的锚点 {link}")
            count += 1
    print(f"通过 {len(pages)} 个 HTML 文件的 {count} 个站内链接和搜索条目检查")


def check_downloads():
    downloads = SITE / "downloads"
    checked = set()
    for source in (ROOT / "downloads").glob("*/SHA256SUMS.txt"):
        manifest = SITE / source.relative_to(ROOT)
        if manifest.read_bytes() != source.read_bytes():
            raise SystemExit(f"站点校验清单与仓库不一致 {manifest}")
        for line in manifest.read_text(encoding="utf-8").splitlines():
            expected, filename = line.split(maxsplit=1)
            package = manifest.parent / filename
            with package.open("rb") as stream:
                actual = hashlib.file_digest(stream, "sha256").hexdigest()
            if actual != expected:
                raise SystemExit(f"下载文件 SHA-256 不匹配 {package}")
            checked.add(package)
    published = {p for p in downloads.rglob("*") if p.suffix in {".jar", ".zip"}}
    if not checked or checked != published:
        raise SystemExit(f"清单未覆盖所有下载文件 {checked ^ published}")
    print(f"通过 {len(checked)} 个下载文件的 SHA-256 检查")


if __name__ == "__main__":
    check_links()
    check_downloads()
