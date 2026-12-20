#!/usr/bin/env python3
"""Local editor. Run: python3 admin.py --open"""
import argparse
from hashlib import sha256
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
from pathlib import Path
import re
import secrets
import tempfile
import threading
from urllib.parse import parse_qs, unquote, urlsplit
from xml.etree import ElementTree
import webbrowser

from editorial import content

LIMIT = 12 * 1024 * 1024
MIME = {"png": "image/png", "jpg": "image/jpeg", "webp": "image/webp", "gif": "image/gif", "avif": "image/avif"}


def atomic_batch(files):
    """Stage writes before replacing files, and restore originals if replacement fails."""
    pending = {}
    originals = {}
    replaced = []
    try:
        for path, payload in files.items():
            path.parent.mkdir(parents=True, exist_ok=True)
            originals[path] = path.read_bytes() if path.exists() else None
            if payload is None:
                pending[path] = None
                continue
            with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as handle:
                pending[path] = Path(handle.name)
                handle.write(payload.encode("utf-8") if isinstance(payload, str) else payload)
            pending[path].chmod((path.stat().st_mode & 0o777) if path.exists() else 0o644)
        for path, staged in pending.items():
            if staged is None:
                path.unlink(missing_ok=True)
            else:
                os.replace(staged, path)
            replaced.append(path)
    except OSError:
        for path in reversed(replaced):
            if originals[path] is None:
                path.unlink(missing_ok=True)
            else:
                atomic_batch({path: originals[path]})
        raise
    finally:
        for path in pending.values():
            if path is not None:
                path.unlink(missing_ok=True)


EDITORIAL_IMAGE = re.compile(r"images/editorial/[a-f0-9]{64}\.(?:png|jpg|webp|gif|avif)")


class UploadedImages(HTMLParser):
    """Find staged images used by HTML without changing the original markup."""

    def __init__(self):
        super().__init__()
        self.paths = set()

    def add(self, value):
        if not value:
            return
        try:
            url = urlsplit(value.strip())
        except ValueError:
            return
        if (not url.scheme and not url.netloc) or (
                url.scheme == "https" and url.netloc == urlsplit(content.BASE).netloc):
            raw_path = unquote(url.path)
            path = (raw_path[2:] if raw_path.startswith("./") else raw_path).lstrip("/")
            if EDITORIAL_IMAGE.fullmatch(path):
                self.paths.add(path)

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if (tag, name) in {("img", "src"), ("a", "href"), ("video", "poster")}:
                self.add(value)
            elif tag in {"img", "source"} and name == "srcset" and value:
                for item in value.split(","):
                    parts = item.split()
                    if parts:
                        self.add(parts[0])


class Workspace:
    def __init__(self, root=content.ROOT):
        self.root = root.resolve()
        self.drafts = self.root / ".editorial-drafts"
        self.uploads = self.drafts / "uploads"
        self.lock = threading.RLock()

    def paths(self, slug):
        content.valid_slug(slug)
        return (self.root / f"editorial/articles/{slug}.json", self.drafts / f"{slug}.json",
                self.root / f"article-{slug}.html")

    def get(self, slug):
        public, draft, _ = self.paths(slug)
        if draft.exists():
            return content.load(draft), True
        if public.exists():
            return content.load(public), False
        raise FileNotFoundError("找不到文章。")

    def listing(self):
        managed = {p.stem for p in (self.root / "editorial/articles").glob("*.json")}
        managed.update(p.stem for p in self.drafts.glob("*.json"))
        pages = {p.stem[8:] if p.stem.startswith("article-") else p.stem for p in self.root.glob("article-*.html")}
        titles = {item.get("url"): item.get("titleZh") for item in
                  content.load(self.root / "data/articles.json")["fieldArticles"]}
        withdrawn = {p.stem for p in (self.drafts / "withdrawn").glob("*.json")}
        result = []
        for slug in sorted(managed | pages | withdrawn):
            if not content.SLUG.fullmatch(slug):
                continue
            draft = False
            title = titles.get(f"article-{slug}.html") or slug
            if slug in withdrawn:
                record = content.load(self.withdrawal(slug))
                title = (record.get("entry") or {}).get("titleZh") or title
            if slug in managed:
                article, draft = self.get(slug)
                title = article["meta"]["titleZh"] or title
            result.append({"slug": slug, "title": title, "draft": draft,
                           "rawDraft": self.raw_draft(slug).exists(),
                           "managed": slug in managed, "published": slug in pages, "withdrawn": slug in withdrawn})
        return result

    def raw_draft(self, slug):
        content.valid_slug(slug)
        return self.drafts / "html" / f"{slug}.json"

    def withdrawal(self, slug):
        content.valid_slug(slug)
        return self.drafts / "withdrawn" / f"{slug}.json"

    def withdraw(self, slug, proposed):
        _, _, page = self.paths(slug)
        archive = self.withdrawal(slug)
        if archive.exists():
            raise ValueError("這篇已經是下架草稿。")
        if not page.is_file():
            raise FileNotFoundError("找不到已發布的文章。")
        original = page.read_bytes()
        if proposed.get("baseHash") != sha256(original).hexdigest():
            raise ValueError("原始 HTML 已變更。請重新載入後再下架。")
        listing = content.load(self.root / "data/articles.json")
        fields = listing["fieldArticles"]
        index = next((i for i, item in enumerate(fields) if item.get("url") == page.name), None)
        entry = fields.pop(index) if index is not None else None
        article_list = (self.root / "articles.html").read_text(encoding="utf-8")
        pattern = content.listing_link(page.name)
        link = re.search(pattern, article_list)
        sitemap = (self.root / "sitemap.xml").read_text(encoding="utf-8")
        loc = re.escape(f"<loc>{content.BASE}/{page.name}</loc>")
        sitemap = re.sub(rf"(?m)^ *<url>\s*{loc}(?:(?!</url>)[\s\S])*?</url>\n?", "", sitemap)
        ElementTree.fromstring(sitemap)
        record = {"source": original.decode("utf-8"), "entry": entry, "index": index,
                  "link": link[0] if link else None}
        files = {self.root / name: text for name, text in content.listing_files(listing, self.root).items()}
        files.update({archive: content.json_text(record) + "\n", page: None,
                      self.root / "articles.html": re.sub(pattern, "", article_list),
                      self.root / "sitemap.xml": sitemap,
                      self.root / "index.html": content.homepage_visibility(
                          (self.root / "index.html").read_text(encoding="utf-8"), page.name, True)})
        atomic_batch(files)
        return self.get_raw(slug)

    def source_bytes(self, slug):
        _, _, page = self.paths(slug)
        archive = self.withdrawal(slug)
        if page.is_file():
            return page.read_bytes()
        if archive.is_file():
            return content.load(archive)["source"].encode("utf-8")
        raise FileNotFoundError("找不到文章 HTML。")

    def get_raw(self, slug):
        original = self.source_bytes(slug)
        draft = self.raw_draft(slug)
        withdrawn = self.withdrawal(slug).exists()
        if draft.exists():
            return {**content.load(draft), "draft": True, "withdrawn": withdrawn}
        return {"source": original.decode("utf-8"), "baseHash": sha256(original).hexdigest(),
                "draft": False, "withdrawn": withdrawn}

    def write_raw(self, slug, proposed, *, publish=False):
        public, structured_draft, page = self.paths(slug)
        original = self.source_bytes(slug)
        archive = self.withdrawal(slug)
        withdrawn = archive.exists()
        digest = sha256(original).hexdigest()
        if proposed.get("baseHash") != digest:
            raise ValueError("原始 HTML 已變更。請將目前草稿另行留存，重新載入最新文章再合併修改。")
        source = proposed.get("source")
        if not isinstance(source, str) or not source.strip():
            raise ValueError("請輸入完整的文章 HTML。")
        draft = self.raw_draft(slug)
        if not publish:
            data = {"source": source, "baseHash": digest}
            atomic_batch({draft: content.json_text(data) + "\n"})
            return {**data, "draft": True, "withdrawn": withdrawn}
        updated_hash = sha256(source.encode("utf-8")).hexdigest()
        if structured_draft.exists() and (not withdrawn or digest != updated_hash):
            raise ValueError("這篇另有欄位草稿。若已下架，請先使用原始版本重新發布，再個別處理兩份草稿。")
        if withdrawn and page.exists():
            raise ValueError("網站目錄已有同名文章，請先處理衝突。")
        if digest != updated_hash or withdrawn:
            files = {page: source, **self.image_files(source)}
            sitemap = self.root / "sitemap.xml"
            files[sitemap] = content.update_sitemap(sitemap.read_text(encoding="utf-8"), page.name)
            if withdrawn:
                record = content.load(archive)
                listing = content.load(self.root / "data/articles.json")
                fields = listing["fieldArticles"]
                entry = record.get("entry")
                if entry and not any(item.get("url") == page.name for item in fields):
                    fields.insert(min(record["index"], len(fields)), entry)
                files.update({self.root / name: text for name, text in content.listing_files(listing, self.root).items()})
                article_list = self.root / "articles.html"
                links = article_list.read_text(encoding="utf-8")
                if record.get("link") and not re.search(content.listing_link(page.name), links):
                    files[article_list] = content.restore_listing_link(links, record["link"])
                homepage = self.root / "index.html"
                files[homepage] = content.homepage_visibility(homepage.read_text(encoding="utf-8"), page.name, False)
                files[archive] = None
            if public.exists() and digest != updated_hash:
                prior = content.load(public)
                # Refresh the managed layout so future field edits preserve the new HTML.
                template, article = content.extract(source, slug, prior["meta"])
                article["pageHash"] = updated_hash
                files[self.root / f"editorial/templates/{slug}.html"] = template
                files[public] = content.json_text(article) + "\n"
            atomic_batch(files)
        draft.unlink(missing_ok=True)
        return {"source": source, "baseHash": updated_hash, "draft": False, "withdrawn": False}

    def discard_raw(self, slug):
        self.raw_draft(slug).unlink(missing_ok=True)
        return self.get_raw(slug)

    def series(self):
        return content.load(self.root / "data/articles.json")["series"]

    def validate(self, slug, proposed, *, publish=False):
        public, _, page = self.paths(slug)
        prior = content.load(public) if public.exists() else None
        if not prior and (page.exists() or self.withdrawal(slug).exists()):
            raise ValueError("這個網址已有文章，但尚未匯入後台。請換一個代號。")
        if prior and prior.get("pageHash") and (
                not page.exists() or sha256(page.read_bytes()).hexdigest() != prior["pageHash"]):
            raise ValueError("公開 HTML 已在後台之外修改。已停止覆寫，請先把外部改動合併進編輯範本。")
        if prior and prior.get("pageHash") and proposed.get("pageHash") != prior["pageHash"]:
            raise ValueError("文章已在另一個編輯視窗更新。請重新載入後再修改。")
        expected_type = prior["type"] if prior else "new"
        if proposed.get("slug") != slug or proposed.get("type") != expected_type:
            raise ValueError("文章代號或類型不一致。")
        meta = proposed.get("meta", {})
        meta = {k: meta.get(k, "") for k in ("titleZh", "titleEn", "summaryZh", "summaryEn", "seriesId", "coverImage")}
        for key, value in meta.items():
            if not isinstance(value, str) or len(value) > 4000:
                raise ValueError(f"欄位長度或格式錯誤：{key}")
            meta[key] = value.strip()
        if any(c in meta[k] for k in ("titleZh", "titleEn", "summaryZh", "summaryEn") for c in "<>"):
            raise ValueError("標題和摘要請使用純文字，不能含 < 或 >。")
        if meta["seriesId"] not in {s["id"] for s in self.series()}:
            raise ValueError("請選擇分類。")
        if publish and (not meta["titleZh"] or not meta["summaryZh"] or not meta["coverImage"]):
            raise ValueError("發布前請填中文標題、中文摘要和列表封面。")
        if meta["coverImage"]:
            content.valid_image(meta["coverImage"], self.root, self.uploads)
        slots = proposed.get("slots")
        if not isinstance(slots, list) or len(slots) > 600 or (prior and expected_type == "existing" and len(slots) != len(prior["slots"])):
            raise ValueError("文章區塊數量不符。")
        clean = []
        for index, slot in enumerate(slots):
            if not isinstance(slot, dict):
                raise ValueError("文章區塊格式有誤。")
            kind = slot.get("kind")
            old = prior["slots"][index] if expected_type == "existing" else None
            label = old["label"] if old else slot.get("label")
            if kind not in ("text", "image") or (old and kind != old["kind"]):
                raise ValueError("既有排版的區塊類型不可修改。")
            if not old and label not in ("內文", "內文圖片", "段落標題"):
                raise ValueError("未知的區塊標籤。")
            keys = (("src", "alt") if kind == "image" else
                    tuple(k for k in ("text", "zh", "en") if k in old) if old else ("text", "en"))
            item = {"kind": kind, "label": label}
            for key in keys:
                value = slot.get(key, "")
                if not isinstance(value, str) or len(value) > 30000:
                    raise ValueError("文章區塊超過字數上限。")
                item[key] = value
            if kind == "image":
                if item["src"] or publish:
                    content.valid_image(item["src"], self.root, self.uploads)
            clean.append(item)
        if publish and expected_type == "new" and not any(s.get("text", "").strip() for s in clean):
            raise ValueError("請至少填寫一個中文內文區塊。")
        return {"slug": slug, "type": expected_type, "meta": meta,
                "hero": prior.get("hero") if prior else None, "slots": clean,
                **({"pageHash": prior["pageHash"]} if prior and prior.get("pageHash") else {})}

    def save(self, slug, proposed):
        article = self.validate(slug, proposed)
        atomic_batch({self.paths(slug)[1]: content.json_text(article) + "\n"})
        return article

    def preview(self, slug, *, raw=False):
        if raw or self.withdrawal(slug).exists() or not any(p.exists() for p in self.paths(slug)[:2]):
            source = self.get_raw(slug)["source"]
        else:
            article, _ = self.get(slug)
            source = content.render(article, self.root)
        # The existing layouts may load marketing scripts. Keep them out of the local preview.
        source = re.sub(r"<!-- Google Tag Manager.*?<!-- End Google Tag Manager -->", "", source, flags=re.S)
        source = re.sub(r"<!-- Google Tag Manager \(noscript\) -->\s*<noscript>.*?</noscript>", "", source, flags=re.S)
        source = re.sub(r'<script\b[^>]*>.*?</script>', lambda m: "" if any(
            host in m[0] for host in ("tpembars.com", "widget.getyourguide.com", "./js/analytics.js")) else m[0],
            source, flags=re.S | re.I)
        return source

    def publish(self, slug, proposed):
        if self.withdrawal(slug).exists():
            raise ValueError("這篇已下架。請從 HTML 編輯頁重新發布。")
        if self.raw_draft(slug).exists():
            raise ValueError("這篇另有 HTML 草稿。請先處理該草稿，避免覆蓋編輯。")
        article = self.validate(slug, proposed, publish=True)
        page_data = content.render(article, self.root)
        article["pageHash"] = sha256(page_data.encode("utf-8")).hexdigest()
        files = content.metadata_files(article, self.root)
        ElementTree.fromstring(files["sitemap.xml"])
        public, draft, page = self.paths(slug)
        batch = {self.root / name: data for name, data in files.items()}
        batch.update({page: page_data, public: content.json_text(article) + "\n"})
        batch.update(self.image_files(page_data, article["meta"]["coverImage"]))
        atomic_batch(batch)
        draft.unlink(missing_ok=True)
        return article

    def image_files(self, source, cover=None):
        images = UploadedImages()
        images.feed(source)
        images.close()
        images.add(cover)
        batch = {}
        for name in images.paths:
            target = self.root / name
            staged = self.uploads / target.name
            if not target.is_file():
                if not staged.is_file():
                    raise ValueError(f"找不到上傳圖片：{name}")
                batch[target] = staged.read_bytes()
        return batch

    def upload(self, body):
        if body.startswith(b"\x89PNG\r\n\x1a\n"):
            ext = "png"
        elif body.startswith(b"\xff\xd8\xff"):
            ext = "jpg"
        elif body[:4] == b"RIFF" and body[8:12] == b"WEBP":
            ext = "webp"
        elif body[:6] in (b"GIF87a", b"GIF89a"):
            ext = "gif"
        elif body[4:12] in (b"ftypavif", b"ftypavis"):
            ext = "avif"
        else:
            raise ValueError("請使用 PNG、JPEG、WebP、GIF 或 AVIF 圖片。")
        name = f"{sha256(body).hexdigest()}.{ext}"
        path = self.uploads / name
        if not path.exists():
            atomic_batch({path: body})
        return f"images/editorial/{name}"

    def asset(self, name):
        # Only public preview assets, never arbitrary files, config or draft JSON.
        if EDITORIAL_IMAGE.fullmatch(name):
            staged = self.uploads / Path(name).name
            if staged.is_file():
                return staged
        path = (self.root / name).resolve()
        if path.is_relative_to(self.root) and path.is_file():
            rel = path.relative_to(self.root)
            if (len(rel.parts) == 1 and rel.suffix == ".html" and rel.name != "admin.html") or (
                    rel.parts[0] in {"images", "js", "data"} and rel.suffix.lower() in
                    {".js", ".json", ".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".bmp", ".svg", ".css", ".ico"}):
                return path
        raise FileNotFoundError("找不到預覽資源。")


class EditorServer(ThreadingHTTPServer):
    def __init__(self, port, workspace):
        super().__init__(("127.0.0.1", port), Handler)
        self.workspace = workspace
        self.token = secrets.token_urlsafe(32)
        self.origin = f"http://127.0.0.1:{self.server_port}"


class Handler(BaseHTTPRequestHandler):
    def reply(self, payload, code=200, mime="application/json; charset=utf-8", *, preview=False):
        data = payload if isinstance(payload, bytes) else (
            payload.encode("utf-8") if isinstance(payload, str) else content.json_text(payload).encode("utf-8"))
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        if preview and mime.startswith("text/html"):
            self.send_header("Content-Security-Policy", "sandbox allow-scripts allow-popups; connect-src 'self'")
        self.end_headers()
        self.wfile.write(data)

    def dispatch(self, write=False):
        try:
            self.handle_request(write)
        except (ValueError, KeyError, TypeError) as error:
            self.reply({"error": str(error)}, 400)
        except FileNotFoundError as error:
            self.reply({"error": str(error)}, 404)
        except OSError as error:
            self.log_error("%s", error)
            self.reply({"error": "無法讀寫本機檔案。請檢查終端機訊息及檔案權限。"}, 500)

    def handle_request(self, write):
        ws = self.server.workspace
        expected_host = urlsplit(self.server.origin).netloc
        if self.headers.get("Host") != expected_host:
            return self.reply({"error": f"請用 {self.server.origin} 開啟後台。"}, 403)
        path = unquote(urlsplit(self.path).path)
        if path == "/" and not write:
            doc = (ws.root / "admin.html").read_text(encoding="utf-8")
            return self.reply(doc.replace("__EDITOR_TOKEN__", self.server.token), mime="text/html; charset=utf-8")
        if path.startswith("/preview/") and not write:
            name = path[9:] if path.startswith("/preview/") else path
            if match := re.fullmatch(r"article-([a-z0-9-]+)\.html", name):
                try:
                    with ws.lock:
                        doc = ws.preview(match[1], raw=parse_qs(urlsplit(self.path).query).get("mode") == ["html"])
                except FileNotFoundError:
                    pass
                else:
                    return self.reply(doc, mime="text/html; charset=utf-8", preview=True)
            asset = ws.asset(name)
            mime = mimetypes.guess_type(asset.name)[0] or MIME.get(asset.suffix[1:]) or "application/octet-stream"
            return self.reply(asset.read_bytes(), mime=mime + ("; charset=utf-8" if mime.startswith("text/") else ""), preview=True)
        if not path.startswith("/api/"):
            raise FileNotFoundError("找不到頁面。")
        if self.headers.get("X-Editor-Token") != self.server.token or (
                write and self.headers.get("Origin") != self.server.origin):
            return self.reply({"error": "後台連線已失效，請重新整理頁面。"}, 403)
        with ws.lock:
            if not write and path == "/api/articles":
                return self.reply({"articles": ws.listing(), "series": ws.series()})
            raw = re.fullmatch(r"/api/html/([a-z0-9-]+)(/publish|/discard|/withdraw)?", path)
            if not write and raw and not raw[2]:
                return self.reply(ws.get_raw(raw[1]))
            match = re.fullmatch(r"/api/articles/([a-z0-9-]+)(/publish)?", path)
            if not write and match and not match[2]:
                article, draft = ws.get(match[1])
                return self.reply({"article": article, "draft": draft})
            if write:
                length = int(self.headers.get("Content-Length") or 0)
                if not 0 < length <= LIMIT:
                    return self.reply({"error": "檔案或請求太大，上限 12 MB。"}, 413)
                body = self.rfile.read(length)
                if path == "/api/upload":
                    return self.reply({"path": ws.upload(body)}, 201)
                if raw and raw[2] == "/discard":
                    return self.reply(ws.discard_raw(raw[1]))
                if match or raw:
                    data = json.loads(body)
                    if not isinstance(data, dict):
                        raise ValueError("文章資料必須是 JSON 物件。")
                    if raw:
                        if raw[2] == "/withdraw":
                            return self.reply(ws.withdraw(raw[1], data))
                        return self.reply(ws.write_raw(raw[1], data, publish=raw[2] == "/publish"))
                    saved = ws.publish(match[1], data) if match[2] else ws.save(match[1], data)
                    return self.reply({"article": saved})
        raise FileNotFoundError("找不到編輯端點。")

    def do_GET(self):
        self.dispatch()

    def do_POST(self):
        self.dispatch(write=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--open", action="store_true", help="在瀏覽器開啟後台")
    args = parser.parse_args()
    with EditorServer(args.port, Workspace()) as server:
        print(f"本機文章後台：{server.origin}（Ctrl+C 關閉）", flush=True)
        if args.open:
            threading.Thread(target=webbrowser.open, args=(server.origin,), daemon=True).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
