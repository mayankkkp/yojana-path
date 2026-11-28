"""Refresh the public catalog from official directories. Run from any directory."""
import concurrent.futures
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

from lxml import html

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist/data/source-updates.js"
PREFIX = "window.SOURCE_UPDATES = "
NOW = datetime.now(timezone.utc)
TODAY = NOW.astimezone(timezone(timedelta(hours=5, minutes=30))).date()
STAMP = NOW.isoformat(timespec="seconds")
BASE = "https://www.iitk.ac.in/dord/"
DIRECTORIES = {
    "iitk-technical": ("IIT Kanpur · technical jobs", BASE + "technical-staff"),
    "iitk-scientific": ("IIT Kanpur · research jobs", BASE + "scientific-and-research-staff"),
    "iitk-administrative": ("IIT Kanpur · administrative jobs", BASE + "administrative-staff"),
    "up-msme": ("UP MSME · state schemes", "https://msme1connect.up.gov.in/scheme/up-scheme"),
}
DATE_RE = re.compile(r"\b(?:\d{1,2}(?:st|nd|rd|th)?[\s,\-]+[A-Za-z]{3,9}\.?[\s,\-]+\d{4}|[A-Za-z]{3,9}\s+\d{1,2}(?:st|nd|rd|th)?[\s,]+\d{4})\b", re.I)


def clean(s):
    return " ".join(s.split())


def words(element):
    return clean(" ".join(element.itertext()))


def dates(text):
    result = []
    for found in DATE_RE.findall(text):
        normalized = clean(re.sub(r"(?<=\d)(st|nd|rd|th)\b|[,.\-]", " ", found, flags=re.I))
        for fmt in ("%d %B %Y", "%d %b %Y", "%B %d %Y", "%b %d %Y"):
            try:
                result.append(datetime.strptime(normalized.title(), fmt).date())
                break
            except ValueError:
                pass
    return result


def get(url):
    request = Request(url, headers={"User-Agent": "YojanaPath/1.0 (+https://github.com/mayankkkp/yojana-path)"})
    with urlopen(request, timeout=12) as response:
        content = response.read(12_000_001)
        if len(content) > 12_000_000:
            raise ValueError("source exceeds size limit")
        if urlsplit(response.url).scheme != "https":
            raise ValueError("unexpected redirect")
        return content


def page(content):
    if not re.search(br"<(?:!doctype\s+html|html|body)\b", content[:5000], re.I):
        raise ValueError("unexpected response format")
    doc = html.fromstring(content, parser=html.HTMLParser(encoding="utf-8"))
    title = clean(doc.xpath("string(//title)")).lower()
    if any(word in title for word in ("access denied", "just a moment", "page not found", "forbidden", "request rejected", "service unavailable", "error 404", "captcha")):
        raise ValueError("source returned an error page")
    return doc


def allowed_link(base, path, prefix):
    url = urljoin(base, path).split("#")[0]
    parts = urlsplit(url)
    if parts.scheme == "https" and parts.netloc == urlsplit(base).netloc and parts.path.startswith(prefix):
        return url
    return None


def index_rows(key, base, doc):
    rows = {}
    if key == "up-msme":
        for a in doc.xpath("//a[@href]"):
            url = allowed_link(base, a.get("href"), "/scheme-list/")
            if url and words(a):
                rows[url] = {"title": words(a), "stages": ["working", "later"] if "pension" in words(a).lower() else ["working"]}
        if not rows:
            raise ValueError("no recognised scheme records")
        return rows
    recognised, unresolved = 0, 0
    for row in doc.xpath("//tr[td]"):
        cells = row.xpath("./td")
        if len(cells) < 6:
            continue
        a = cells[-1].xpath(".//a[@href]")
        url = allowed_link(base, a[0].get("href"), "/dord/project/") if a else None
        if not url:
            continue
        recognised += 1
        deadline_text = words(cells[4])
        ends = dates(deadline_text)
        if not ends or (len(set(ends)) > 1 and "extend" not in deadline_text.lower()):
            unresolved += 1
            posted = dates(words(cells[3]))
            if not posted or abs((TODAY - posted[0]).days) > 60:
                continue
            end = None
        else:
            end = ends[-1]
            if end < TODAY - timedelta(days=7):
                continue
        title = words(cells[0])
        if title:
            rows[url] = {"title": title, "department": words(cells[1]), "closesOn": end.isoformat() if end else None, "stages": ["first", "working"]}
    if not recognised or unresolved == recognised:
        raise ValueError("job index format changed")
    return rows


def excerpt(key, doc):
    if key == "up-msme":
        section = doc.xpath("//h2[normalize-space()='Eligibility']/ancestor::section[1]")
        if not section:
            return ""
        chunks = [words(p) for p in section[0].xpath(".//p") if words(p)]
        value = " ".join(dict.fromkeys(chunks))
    else:
        value = ""
        for el in doc.xpath("//p|//li|//td"):
            s = words(el)
            match = re.match(r"^(?:minimum|essential|educational|min\.?)?\s*qualifications?(?:\s*(?:and|&)\s*experience)?\s*[:\-–]?\s*(.*)", s, re.I)
            if match:
                value = match[1].strip()
                if len(value) < 8:
                    following = el.getnext()
                    value = words(following) if following is not None and following.tag in ("p","ul","ol") else ""
                break
    value = re.split(r"\b(?:Desirable|How to apply|Salary range)\s*:", value, flags=re.I)[0]
    tokens = value.split()
    return " ".join(tokens[:24]) + ("…" if len(tokens) > 24 else "")


def make_item(key, url, row, old):
    item = {**row, "id": "source-" + hashlib.sha256(url.encode()).hexdigest()[:20], "source": url,
            "feed": key, "seen": STAMP, "removed": False, "stale": False}
    try:
        item["excerpt"] = excerpt(key, page(get(url)))
        item["detailChecked"] = STAMP
    except Exception:
        item.update(excerpt=old.get("excerpt", ""), detailChecked=old.get("detailChecked"), stale=True)
    return item


def fingerprint(url):
    content = get(url)
    if content.lstrip().startswith(b"%PDF-"):
        return hashlib.sha256(content).hexdigest()
    doc = page(content)
    for node in doc.xpath("//script|//style|//nav|//header|//footer|//noscript|//form//input"):
        node.drop_tree()
    main = doc.xpath("//main|//article|//*[@role='main']") or doc.xpath("//body")
    if not main:
        raise ValueError("no readable content")
    text = words(main[0])
    if len(text) < 100:
        raise ValueError("incomplete page")
    return hashlib.sha256(text.encode()).hexdigest()


def watch(entry, old):
    urls = [entry["source"]]
    if entry.get("additionalSource"):
        urls.append(entry["additionalSource"]["url"])
    result = {"reviewed": entry["verified"], "attempted": STAMP, "urls": urls}
    if old.get("reviewed") != entry["verified"] or old.get("urls") != urls:
        old = {}
    try:
        current = [fingerprint(url) for url in urls]
        baseline = old.get("baseline") or current
        result.update(baseline=baseline, lastSuccess=STAMP, pendingReview=current != baseline,
                      status="unchanged" if current == baseline else "changed")
    except Exception:
        result.update(baseline=old.get("baseline"), lastSuccess=old.get("lastSuccess"),
                      pendingReview=old.get("pendingReview", old.get("status") == "changed"), status="unavailable")
    return entry["id"], result


def curated():
    code = "global.window=global;require('./dist/data/catalog.js');require('./dist/data/life-stages.js');console.log(JSON.stringify(window.CATALOG));"
    return json.loads(subprocess.check_output(["node", "-e", code], cwd=ROOT, encoding="utf-8"))


def load_snapshot():
    data = OUTPUT.read_text("utf-8").strip()
    if not data.startswith(PREFIX) or not data.endswith(";"):
        raise ValueError("invalid previous snapshot")
    return json.loads(data[len(PREFIX):-1])


def refresh():
    previous = load_snapshot()
    cards = curated()
    known = {c["source"]: c for c in cards}
    items = {i["source"]: i for i in previous["items"]}
    feeds, indexed, directory_deadlines = {}, {}, {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        futures = {pool.submit(lambda k, u: index_rows(k,u,page(get(u))), key, url): (key,label,url)
                   for key,(label,url) in DIRECTORIES.items()}
        for future in concurrent.futures.as_completed(futures):
            key, label, url = futures[future]
            old = previous["feeds"].get(key,{})
            state = {"label": label, "url": url, "attempted": STAMP, "lastSuccess": old.get("lastSuccess")}
            try:
                rows = future.result()
                # A directory suddenly losing most visible schemes may be a partial response.
                if key == "up-msme" and len(rows) < max(1, old.get("count", 0) // 2):
                    raise ValueError("incomplete scheme directory")
                state.update(status="ok", lastSuccess=STAMP, count=len(rows))
                for link, item in items.items():
                    if item["feed"] == key and link not in rows:
                        item["removed"] = True
                for link, row in rows.items():
                    if link in known and row.get("closesOn"):
                        directory_deadlines[known[link]["id"]] = row["closesOn"]
                    elif link not in known:
                        indexed[link] = (key, row)
            except Exception as error:
                state.update(status="unavailable",count=old.get("count",0))
                print(key, type(error).__name__, str(error)[:160], file=sys.stderr)
            feeds[key] = state
        fetched = {pool.submit(make_item,key,url,row,items.get(url,{})):url for url,(key,row) in indexed.items()}
        for future in concurrent.futures.as_completed(fetched):
            items[fetched[future]] = future.result()
        watches = dict(pool.map(lambda c: watch(c,previous["checks"].get(c["id"],{})),cards))
    # Keep previously published entries addressable for bookmarks and application records.
    output = {"attempted": STAMP, "feeds": feeds, "checks": watches, "directoryDeadlines": directory_deadlines, "items": sorted(items.values(),key=lambda r:r["id"])}
    content = PREFIX + json.dumps(output, ensure_ascii=False, indent=2, sort_keys=True) + ";\n"
    with tempfile.NamedTemporaryFile(mode="w",encoding="utf-8",dir=OUTPUT.parent,delete=False) as temp:
        temp.write(content)
    os.replace(temp.name, OUTPUT)
    print(f"Directories retrieved: {sum(f['status']=='ok' for f in feeds.values())}/{len(feeds)}. Source listings: {len(items)}. Reviewed listings monitored: {len(watches)}.")
    for key, f in sorted(feeds.items()):
        print(key, f["status"], f["count"])
    return output


if __name__ == "__main__":
    refresh()
