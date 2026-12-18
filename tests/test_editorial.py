import base64
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import tempfile
import threading
import unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from xml.etree import ElementTree

from admin import EditorServer, Workspace
from editorial import content

PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j2ioAAAAASUVORK5CYII=")


class EditorTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        for file in ["admin.html", "articles.html", "index.html", "sitemap.xml", "article-sim.html",
                     *(f"article-{slug}.html" for slug in content.PILOT)]:
            shutil.copy2(content.ROOT / file, self.root / file)
        shutil.copytree(content.ROOT / "editorial", self.root / "editorial",
                        ignore=shutil.ignore_patterns("__pycache__"))
        shutil.copytree(content.ROOT / "data", self.root / "data", copy_function=os.link)
        shutil.copytree(content.ROOT / "js", self.root / "js", copy_function=os.link)
        shutil.copytree(content.ROOT / "images", self.root / "images", copy_function=os.link)
        self.ws = Workspace(self.root)

    def test_edit_cover_preview_publish_preserves_markup(self):
        slug = "packing"
        public, draft, page = self.ws.paths(slug)
        original = page.read_bytes()
        article, is_draft = self.ws.get(slug)
        self.assertFalse(is_draft)
        article["meta"]["titleZh"] = "試點：新版打包清單"
        article["meta"]["summaryZh"] = "旅遊行李測試摘要"
        image = self.ws.upload(PNG)
        self.assertFalse((self.root / image).exists())
        article["meta"]["coverImage"] = image
        article["slots"][article["hero"]]["src"] = image
        slot = next(s for s in article["slots"] if s["kind"] == "text" and s["label"] == "行內文字")
        slot["text"] = "更新文字 <em>只是文字</em>"
        self.ws.save(slug, article)
        self.assertTrue(draft.exists())
        self.assertEqual(original, page.read_bytes())
        preview = self.ws.preview(slug)
        self.assertIn(image, preview)
        self.assertIn("更新文字 &lt;em&gt;只是文字&lt;/em&gt;", preview)
        self.assertNotIn("googletagmanager.com", preview)
        canonical = f'<link rel="canonical" href="{content.BASE}/article-packing.html">'
        self.assertIn(canonical, preview)
        updated = self.ws.publish(slug, article)
        self.assertTrue((self.root / image).exists())
        self.assertEqual((self.root / image).read_bytes(), PNG)
        self.assertFalse(draft.exists())
        self.assertIn("googletagmanager.com", page.read_text())
        self.assertIn(canonical, page.read_text())
        self.assertIn("試點：新版打包清單", page.read_text())
        self.assertIn("試點：新版打包清單", (self.root / "articles.html").read_text())
        self.assertIn("images/blog/vol-02/", page.read_text())
        expected = sha256(page.read_bytes()).hexdigest()
        self.assertEqual(content.load(public)["pageHash"], expected)
        self.assertEqual(updated["pageHash"], expected)
        updated["meta"]["titleZh"] = "再次更新"
        self.ws.publish(slug, updated)
        self.assertIn("再次更新", page.read_text())
        self.assertIn(image, page.read_text())

    def test_all_pilot_pages_have_images_and_valid_schema(self):
        for slug in content.PILOT:
            with self.subTest(slug=slug):
                article, _ = self.ws.get(slug)
                valid = self.ws.validate(slug, article, publish=True)
                self.assertIsInstance(valid["hero"], int)
                self.assertEqual(valid["slots"][valid["hero"]]["kind"], "image")
                output = content.render(valid, self.root)
                self.assertNotIn("{{editorial:", output)
                self.assertIn(f'{content.BASE}/article-{slug}.html', output)

    def test_create_and_update_new_article(self):
        slug = "editor-test"
        path = self.ws.upload(PNG)
        article = {"slug": slug, "type": "new", "meta": {"titleZh": "測試行程",
                   "titleEn": "Test itinerary", "summaryZh": "文章摘要", "summaryEn": "Summary",
                   "coverImage": path, "seriesId": "series-1"},
                   "slots": [{"kind": "text", "label": "內文", "text": "行程正文", "en": "Body"},
                             {"kind": "image", "label": "內文圖片", "src": path, "alt": "照片說明"}]}
        self.ws.save(slug, article)
        self.assertFalse((self.root / f"article-{slug}.html").exists())
        self.assertIn("行程正文", self.ws.preview(slug))
        article = self.ws.publish(slug, article)
        self.ws.publish(slug, article)
        found = [a for a in content.load(self.root / "data/articles.json")["fieldArticles"] if a["url"] == f"article-{slug}.html"]
        self.assertEqual(len(found), 1)
        self.assertEqual(found[0]["titleZh"], "測試行程")
        sitemap = ElementTree.parse(self.root / "sitemap.xml")
        urls = [n.text for n in sitemap.getroot().iter() if n.tag.endswith("}loc")]
        self.assertEqual(urls.count(f"{content.BASE}/article-{slug}.html"), 1)

    def test_protect_external_edits_and_unmanaged_slug(self):
        article, _ = self.ws.get("packing")
        page = self.root / "article-packing.html"
        page.write_text(page.read_text() + "\n<!-- outside edit -->")
        with self.assertRaisesRegex(ValueError, "後台之外修改"):
            self.ws.publish("packing", article)
        self.assertIn("outside edit", page.read_text())
        with self.assertRaisesRegex(ValueError, "尚未匯入"):
            self.ws.save("sim", {"slug": "sim", "type": "new"})
        with self.assertRaises(ValueError):
            self.ws.paths("../packing")
        with self.assertRaises(ValueError):
            self.ws.upload(b"<svg/>")

    def test_raw_edit_allows_unmanaged_articles_and_refreshes_pilot_layout(self):
        listing = self.ws.listing()
        self.assertTrue(any(row["slug"] == "sim" and not row["managed"] for row in listing))
        for slug in ("sim", "packing"):
            with self.subTest(slug=slug):
                _, _, page = self.ws.paths(slug)
                original = page.read_bytes()
                record = self.ws.get_raw(slug)
                record["source"] = record["source"].replace("</body>", "<p>HTML 測試內容</p></body>")
                self.ws.write_raw(slug, record)
                self.assertEqual(page.read_bytes(), original)
                self.assertIn("HTML 測試內容", self.ws.preview(slug, raw=True))
                self.ws.write_raw(slug, record, publish=True)
                self.assertEqual(page.read_text(), record["source"])
                self.assertFalse(self.ws.raw_draft(slug).exists())
                with self.assertRaisesRegex(ValueError, "原始 HTML 已變更"):
                    self.ws.write_raw(slug, record)
        pilot, _ = self.ws.get("packing")
        self.assertTrue(any(slot.get("text") == "HTML 測試內容" for slot in pilot["slots"]))
        self.assertEqual(self.ws.get_raw("packing")["baseHash"], pilot["pageHash"])

    def test_raw_publish_copies_referenced_uploads_only(self):
        relative = self.ws.upload(PNG)
        unused = self.ws.upload(PNG + b"unused")
        raw = self.ws.get_raw("sim")
        raw["source"] = raw["source"].replace(
            "</body>", f'<img src="{relative}" alt="Uploaded photo"></body>')
        self.ws.write_raw("sim", raw)
        self.assertEqual(self.ws.asset(relative).read_bytes(), PNG)
        self.assertIn(relative, self.ws.preview("sim", raw=True))
        self.assertFalse((self.root / relative).exists())
        self.ws.write_raw("sim", raw, publish=True)
        self.assertEqual((self.root / relative).read_bytes(), PNG)
        self.assertFalse((self.root / unused).exists())
        self.assertEqual((self.root / "article-sim.html").read_text(), raw["source"])

    def test_withdraw_and_restore_preserves_page_and_listing(self):
        for slug in ("sim", "2wd-vs-4wd"):
            original = self.ws.get_raw(slug)
            name = f"article-{slug}.html"
            page = self.root / name
            original_listing = content.load(self.root / "data/articles.json")
            result = self.ws.withdraw(slug, original)
            self.assertTrue(result["withdrawn"])
            self.assertFalse(page.exists())
            self.assertTrue(self.ws.withdrawal(slug).exists())
            self.assertEqual(self.ws.get_raw(slug)["source"], original["source"])
            self.assertTrue(next(r for r in self.ws.listing() if r["slug"] == slug)["withdrawn"])
            dropped = content.load(self.root / "data/articles.json")["fieldArticles"]
            self.assertFalse(any(item["url"] == name for item in dropped))
            self.assertNotIn(f"<loc>{content.BASE}/{name}</loc>", (self.root / "sitemap.xml").read_text())
            self.assertNotIn(f'href="{name}"', (self.root / "articles.html").read_text())
            self.assertIn(f'WITHDRAWN_ARTICLE_PAGES = ["{name}"]', (self.root / "index.html").read_text())
            result["source"] = result["source"].replace("</body>", "<p>重新發布測試</p></body>")
            self.ws.write_raw(slug, result)
            self.assertFalse(page.exists())
            self.assertIn("重新發布測試", self.ws.preview(slug, raw=True))
            result = self.ws.write_raw(slug, self.ws.get_raw(slug), publish=True)
            self.assertFalse(result["withdrawn"])
            self.assertFalse(self.ws.withdrawal(slug).exists())
            self.assertEqual(original_listing, content.load(self.root / "data/articles.json"))
            self.assertIn("重新發布測試", page.read_text())
            self.assertIn(f"<loc>{content.BASE}/{name}</loc>", (self.root / "sitemap.xml").read_text())
            self.assertIn(f'href="{name}"', (self.root / "articles.html").read_text())
            self.assertIn("WITHDRAWN_ARTICLE_PAGES = []", (self.root / "index.html").read_text())

    def test_http_preview_and_save(self):
        server = EditorServer(0, self.ws)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        origin = server.origin
        auth = {"Origin": origin, "X-Editor-Token": server.token, "Content-Type": "application/json"}
        with urlopen(origin, timeout=4) as reply:
            self.assertIn(server.token, reply.read().decode())
        with self.assertRaises(HTTPError) as denied:
            urlopen(origin + "/api/articles", timeout=4)
        self.assertEqual(denied.exception.code, 403)
        req = Request(origin + "/api/articles", headers=auth)
        with urlopen(req, timeout=4) as reply:
            self.assertEqual(len(json.load(reply)["articles"]), 4)
        article, _ = self.ws.get("iceland-sim-esim")
        article["meta"]["titleZh"] = "試編 eSIM"
        req = Request(origin + "/api/articles/iceland-sim-esim", headers=auth,
                      data=json.dumps(article).encode(), method="POST")
        with urlopen(req, timeout=4) as reply:
            self.assertEqual(reply.status, 200)
        with urlopen(origin + "/preview/article-iceland-sim-esim.html", timeout=4) as reply:
            self.assertIn("試編 eSIM", reply.read().decode())
            self.assertIn("sandbox", reply.headers["Content-Security-Policy"])


if __name__ == "__main__":
    unittest.main()
