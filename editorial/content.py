"""Extract editable fields and rebuild static article pages."""
import datetime as dt
from hashlib import sha256
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://nextstopiceland.github.io"
PILOT = ("packing", "2wd-vs-4wd", "iceland-sim-esim")
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
IMAGE = re.compile(r"images/[\w./-]+\.(?:jpe?g|png|webp|avif|gif)", re.I)
ATTR = re.compile(r"""(?P<key>[\w:-]+)\s*=\s*(?P<quote>['"])(?P<value>.*?)(?P=quote)""", re.S)
TEXT = {"p", "li", "h2", "h3", "h4", "figcaption", "td", "th", "blockquote", "a", "strong", "em", "span"}
VOID = set("area base br col embed hr img input link meta param source track wbr".split())


def json_text(data, *, compact=False):
    return json.dumps(data, ensure_ascii=False, indent=None if compact else 2,
                      separators=(",", ":") if compact else None)


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def valid_slug(slug):
    if not isinstance(slug, str) or len(slug) > 70 or not SLUG.fullmatch(slug):
        raise ValueError("網址代號只能用小寫英數與連字號，最多 70 字。")
    return slug


def valid_image(value, root=ROOT, drafts=None):
    if not isinstance(value, str) or not value:
        raise ValueError("請填寫圖片網址或上傳圖片。")
    url = urlsplit(value)
    if url.scheme == "https" and url.hostname and not url.username and not url.password and not any(c.isspace() or c in "\"'<>\\" for c in value):
        return value
    if IMAGE.fullmatch(value) and ".." not in Path(value).parts:
        target = (root / value).resolve()
        if target.is_relative_to(root.resolve() / "images") and target.is_file():
            return value
        if drafts and value.startswith("images/editorial/") and (drafts / Path(value).name).is_file():
            return value
    raise ValueError(f"無法使用圖片：{value[:150]}。請用 HTTPS 或本站圖片。")


class Layout(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.offsets = [0] + [m.end() for m in re.finditer("\n", source)]
        self.stack = []
        self.nodes = []
        self.feed(source)

    def pos(self):
        row, col = self.getpos()
        return self.offsets[row - 1] + col

    def handle_starttag(self, tag, attributes):
        start = self.pos()
        raw = self.get_starttag_text()
        node = {"tag": tag, "attrs": dict(attributes), "start": start, "from": start + len(raw),
                "raw": raw, "children": [], "end": start + len(raw), "parents": tuple(n["tag"] for n in self.stack)}
        if self.stack:
            self.stack[-1]["children"].append(node)
        self.nodes.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attributes):
        self.handle_starttag(tag, attributes)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i]["tag"] == tag:
                self.stack[i]["to"] = self.pos()
                self.stack[i]["end"] = self.source.index(">", self.pos()) + 1
                del self.stack[i:]
                break


def extract(source, slug, entry):
    """Retain the existing markup and expose its editable text and images in JSON."""
    replacements = []
    slots = []
    hero = None

    def add(start, end, key):
        replacements.append((start, end, "{{editorial:" + key + "}}"))

    def attr(node, key):
        for match in ATTR.finditer(node["raw"]):
            if match["key"] == key:
                a, b = match.span("value")
                return node["start"] + a, node["start"] + b
        return None

    for node in Layout(source).nodes:
        tag, attrs, parents = node["tag"], node["attrs"], node["parents"]
        if "body" not in parents or any(x in parents for x in ("header", "nav", "footer", "script", "noscript", "style")):
            continue
        index = len(slots)
        prefix = f"slots.{index}."
        if tag == "img" and (hero is None or "figure" in parents):
            if not attr(node, "src") or not attrs.get("src"):
                continue
            fields = {"src": attrs["src"], "alt": attrs.get("alt") or ""}
            for key in fields:
                span = attr(node, key)
                if span:
                    add(*span, prefix + key)
            if not attr(node, "alt"):
                at = node["from"] - (2 if node["raw"].endswith("/>") else 1)
                replacements.append((at, at, f' alt="{{{{editorial:{prefix}alt}}}}"'))
            label = "文章大圖" if hero is None else "內文圖片"
            if label == "文章大圖":
                hero = index
            slots.append({"kind": "image", "label": label, **fields})
            continue

        if tag not in TEXT | {"h1"} or "to" not in node:
            continue
        if node["children"]:
            if tag in {"p", "li", "figcaption", "blockquote", "td", "th"} and not attrs.get("data-zh") and not attrs.get("data-en"):
                start = node["from"]
                for child in [*node["children"], {"start": node["to"], "end": node["to"]}]:
                    raw = source[start:child["start"]]
                    if raw.strip() and "<" not in raw:
                        end = start + len(raw.rstrip())
                        left = start + len(raw) - len(raw.lstrip())
                        add(left, end, f"slots.{len(slots)}.text")
                        slots.append({"kind": "text", "label": "行內文字", "text": html.unescape(raw.strip())})
                    start = max(start, child["end"])
            continue
        raw = source[node["from"]:node["to"]]
        if not raw.strip() or "<" in raw:
            continue
        left = len(raw) - len(raw.lstrip())
        right = len(raw.rstrip())
        fields = {"text": html.unescape(raw.strip())}
        add(node["from"] + left, node["from"] + right, prefix + "text")
        for key, lang in (("data-zh", "zh"), ("data-en", "en")):
            if attr(node, key) and attrs.get(key):
                fields[lang] = attrs[key]
                add(*attr(node, key), prefix + lang)
        label = {"h1": "文章大標題", "figcaption": "圖說", "h2": "段落標題",
                 "h3": "小標題", "li": "清單項目", "a": "連結文字"}.get(tag, "內文")
        slots.append({"kind": "text", "label": label, **fields})
    def token_index(value):
        return int(re.search(r"editorial:slots\.(\d+)\.", value)[1])

    order = dict.fromkeys(token_index(value) for _, _, value in sorted(replacements))
    new_index = {old: new for new, old in enumerate(order)}
    for a, b, value in sorted(replacements, reverse=True):
        value = re.sub(r"(editorial:slots\.)\d+\.", lambda m: m[1] + str(new_index[token_index(value)]) + ".", value)
        source = source[:a] + value + source[b:]
    slots = [slots[old] for old in order]
    if hero is not None:
        hero = new_index[hero]
    editable = {k: entry.get(k, "") for k in ("titleZh", "titleEn", "summaryZh", "summaryEn", "seriesId", "coverImage")}
    return source, {"slug": slug, "type": "existing", "meta": editable, "hero": hero, "slots": slots}


def seed(root=ROOT):
    """Import the three original pages once into a fresh editorial directory."""
    if any((root / f"editorial/articles/{slug}.json").exists() for slug in PILOT):
        raise ValueError("已有試點文章 JSON，不能重新匯入覆寫。")
    pages = load(root / "data/articles.json")["fieldArticles"]
    for slug in PILOT:
        page = f"article-{slug}.html"
        original = (root / page).read_bytes()
        text, article = extract(original.decode("utf-8"), slug, next(a for a in pages if a["url"] == page))
        article["pageHash"] = sha256(original).hexdigest()
        (root / f"editorial/templates/{slug}.html").write_text(text, encoding="utf-8")
        (root / f"editorial/articles/{slug}.json").write_text(json_text(article) + "\n", encoding="utf-8")


def substitute(source, article):
    def replace(match):
        _, index, key = match[1].split(".")
        return html.escape(article["slots"][int(index)][key], quote=True)
    return re.sub(r"\{\{editorial:([\w.]+)\}\}", replace, source)


def safe_json_script(value):
    return json_text(value).replace("<", "\\u003c")


def render(article, root=ROOT):
    slug = article["slug"]
    meta = article["meta"]
    url = f"{BASE}/article-{slug}.html"
    cover = meta["coverImage"]
    absolute_cover = cover if cover.startswith("https://") else f"{BASE}/{cover}"
    title = meta["titleZh"] + " | NEXT STOP: ICELAND"
    schema = {"@context": "https://schema.org", "@type": "Article", "headline": meta["titleZh"],
              "description": meta["summaryZh"], "image": absolute_cover, "mainEntityOfPage": url,
              "inLanguage": "zh-Hant"}
    esc = html.escape
    if article["type"] == "new":
        blocks = []
        for item in article["slots"]:
            if item["kind"] == "image":
                blocks.append(f'<figure><img loading="lazy" src="{esc(item["src"])}" alt="{esc(item["alt"])}"></figure>')
            else:
                tag = "h2" if item["label"] == "段落標題" else "p"
                blocks.append(f'<{tag}>{esc(item["text"])}</{tag}>')
                if item.get("en"):
                    blocks.append(f'<{tag} lang="en">{esc(item["en"])}</{tag}>')
        body = "\n".join(blocks)
        template = (root / "editorial/templates/new.html").read_text(encoding="utf-8")
        return re.sub(r"\{\{([a-z]+)\}\}", lambda m: {
            "title": esc(title), "url": url, "description": esc(meta["summaryZh"]), "cover": esc(cover),
            "share": esc(absolute_cover), "schema": safe_json_script(schema), "zh": esc(meta["titleZh"]),
            "en": esc(meta["titleEn"]), "body": body
        }[m[1]], template)

    source = substitute((root / f"editorial/templates/{slug}.html").read_text(encoding="utf-8"), article)
    source = re.sub(r"(<title>).*?(</title>)", lambda m: m[1] + esc(title) + m[2], source, count=1, flags=re.S)
    mapping = {"og:title": title, "twitter:title": title,
               "description": meta["summaryZh"], "og:description": meta["summaryZh"],
               "twitter:description": meta["summaryZh"], "og:image": absolute_cover,
               "twitter:image": absolute_cover}

    def update_meta(match):
        key = match[2]
        return match[1] + esc(mapping[key]) + match[3] if key in mapping else match[0]

    source = re.sub(r'(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")', update_meta, source)

    def update_schema(match):
        data = json.loads(match[2])
        if isinstance(data, dict) and data.get("@type") in {"Article", "BlogPosting"}:
            for key in ("headline", "description", "image"):
                data[key] = schema[key]
            return match[1] + "\n" + safe_json_script(data) + "\n  " + match[3]
        return match[0]

    if mapping:
        source = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', update_schema, source, flags=re.S)
    return source


def metadata_files(article, root=ROOT):
    """Build public listing, offline fallback and sitemap from the edited content."""
    meta = article["meta"]
    slug = article["slug"]
    page = f"article-{slug}.html"
    listing = load(root / "data/articles.json")
    fields = listing["fieldArticles"]
    entry = next((a for a in fields if a.get("url") == page), None)
    series = next(s for s in listing["series"] if s["id"] == meta["seriesId"])
    if entry is None:
        number = max((int(m[0]) for a in fields if (m := re.search(r"\d+", str(a.get("volNumber", ""))))), default=0) + 1
        entry = {"id": f"editorial-{slug}", "url": page, "readMoreUrl": page, "volNumber": f"VOL. {number:02}",
                 "volume": f"VOL. {number:02}", "accentColor": "cyan", "paragraphs": []}
        fields.append(entry)
    if entry.get("seriesId") != meta["seriesId"]:
        entry.update(category=series["nameZh"], categoryZh=series["nameZh"], categoryEn=series["nameEn"],
                     seriesNameZh=series["nameZh"], seriesNameEn=series["nameEn"])
    entry.update(meta)
    entry.update(title=meta["titleZh"], summary=meta["summaryZh"])
    if article["type"] == "new":
        count = sum(len(slot.get("text", "")) for slot in article["slots"])
        minutes = max(1, (count + 399) // 400)
        entry.update(readTime=f"{minutes} 分鐘", readTimeZh=f"{minutes} 分鐘", readTimeEn=f"{minutes} min")
    public = listing_files(listing, root)
    sitemap = update_sitemap((root / "sitemap.xml").read_text(encoding="utf-8"), page)
    article_list = (root / "articles.html").read_text(encoding="utf-8")
    link = rf'(<li><a href="{re.escape(page)}"[^>]*>)[^<]*(</a></li>)'
    label = html.escape(meta["titleZh"])
    article_list, count = re.subn(link, lambda m: m[1] + label + m[2], article_list, count=1)
    if not count:
        marker = '    <summary class="cursor-pointer text-sm underline underline-offset-4">查看全部文章連結</summary>\n    <ul class="mt-4 grid gap-2 text-sm sm:grid-cols-2">'
        if marker not in article_list:
            raise ValueError("找不到靜態文章列表。已停止輸出。")
        article_list = article_list.replace(marker, marker +
            f'\n          <li><a href="{page}" class="text-cyan-300 underline underline-offset-4 hover:text-white">{label}</a></li>', 1)
    return {**public, "articles.html": article_list, "sitemap.xml": sitemap}


def listing_files(listing, root):
    embedded = (root / "js/static-data.js").read_text(encoding="utf-8")
    embedded, count = re.subn(r"(?m)^window\.__EMBEDDED_ARTICLES_DATA__ = .*;$",
                              lambda _: "window.__EMBEDDED_ARTICLES_DATA__ = " + json_text(listing, compact=True) + ";", embedded)
    if count != 1:
        raise ValueError("找不到文章離線資料標記，已停止輸出。")
    return {"data/articles.json": json_text(listing) + "\n", "js/static-data.js": embedded}


def listing_link(page):
    return rf'(?m)^ *<li><a href="{re.escape(page)}"[^>]*>[^<]*</a></li>\n?'


def restore_listing_link(source, link):
    marker = '    <summary class="cursor-pointer text-sm underline underline-offset-4">查看全部文章連結</summary>\n    <ul class="mt-4 grid gap-2 text-sm sm:grid-cols-2">'
    if marker not in source:
        raise ValueError("找不到靜態文章列表。已停止輸出。")
    return source.replace(marker, marker + "\n" + link.rstrip("\n"), 1)


def update_sitemap(sitemap, page):
    loc = f"<loc>{BASE}/{page}</loc>"
    today = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date().isoformat()
    if loc in sitemap:
        sitemap = re.sub(f"({re.escape(loc)}\\s*<lastmod>)[^<]*", lambda m: m[1] + today, sitemap, count=1)
    else:
        sitemap = sitemap.replace("</urlset>", f"  <url>\n    {loc}\n    <lastmod>{today}</lastmod>\n  </url>\n</urlset>")
    return sitemap


def homepage_visibility(source, page, withdrawn):
    pattern = r"(?m)^(    const WITHDRAWN_ARTICLE_PAGES = )(\[[^\n]*\]);$"
    match = re.search(pattern, source)
    if not match:
        raise ValueError("找不到首頁文章下架清單，已停止輸出。")
    pages = set(json.loads(match[2]))
    if withdrawn:
        pages.add(page)
    else:
        pages.discard(page)
    return source[:match.start(2)] + json_text(sorted(pages), compact=True) + source[match.end(2):]
