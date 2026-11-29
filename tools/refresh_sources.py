"""Refresh the public catalog from official directories. Run from any directory."""
import concurrent.futures
import hashlib
import json
import os
import re
import ssl
import subprocess
import sys
import tempfile
from collections import Counter
from datetime import date, datetime, timedelta, timezone
from io import BytesIO
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.error import URLError
from urllib.request import Request, urlopen

from lxml import html
from pypdf import PdfReader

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
    "nsp": ("National Scholarship Portal · scholarships", "https://scholarships.gov.in/All-Scholarships"),
    "upsc": ("UPSC · recruitment advertisements", "https://cms.upsc.gov.in/advertisements/"),
    "icts": ("ICTS–TIFR · staff recruitment", "https://applications.icts.res.in/staff/"),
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
    try:
        response = urlopen(request, timeout=12)
    except URLError as error:
        if os.name != "nt" or not isinstance(error.reason, ssl.SSLCertVerificationError):
            raise
        # Windows curl uses the OS certificate store. Both transports verify TLS.
        return subprocess.check_output(["curl.exe", "--fail", "--silent", "--show-error", "--location",
                                        "--proto", "=https", "--proto-redir", "=https", "--max-time", "15",
                                        "--max-filesize", "12000000", url], stderr=subprocess.DEVNULL, timeout=17)
    with response:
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


def nsp_rows(base, doc):
    records = {}
    for heading in doc.xpath("//h6"):
        box = heading.getparent()
        title = words(heading)
        spans = [words(span) for span in box.xpath("./span")]
        specs = box.xpath(".//a[normalize-space()='Specifications']/@href")
        if not specs:
            continue
        guide = allowed_link(base, specs[0], "/public/")
        if not guide:
            continue
        def read_date(pattern):
            values = [m.group(1) for text in spans if (m := re.fullmatch(pattern + r"\s*:\s*(\d{2}-\d{2}-\d{4})",text,re.I))]
            return datetime.strptime(values[0], "%d-%m-%Y").date() if len(values) == 1 else None
        start = read_date(r"Scheme Open from")
        end = read_date(r"Student Application (?:Open till|Closed on)")
        if not start or not end or end < start:
            continue
        school = re.search(r"pre[\s-]*matric|in schools|means[\s-]+cum[\s-]+merit", title, re.I)
        both = re.search(r"post[\s-]*matric|free coaching", title, re.I)
        stages = ["school","higher"] if both else ["school"] if school else ["higher"]
        key = f"nsp:{start.year}:{title.casefold()}"
        records[key] = {"title": title, "stages": stages, "source": guide, "opensOn": start.isoformat(),
                        "closesOn": end.isoformat(), "apply": base}
    if not records:
        raise ValueError("no student application windows recognised")
    return records


def upsc_rows(base, doc):
    # The rendered table supplies the notice number; the server embeds the PDF paths in its page data.
    scripts = "\n".join(doc.xpath("//script/text()")).replace('\\"', '"')
    files = {}
    for raw in re.findall(r'"pdf(?:English|Hindi)Url"\s*:\s*"(https://[^"]+)"', scripts):
        parsed = urlsplit(raw)
        if parsed.hostname in ("www.upsc.gov.in", "cms.upsc.gov.in") and parsed.path.startswith("/uploads/") and parsed.path.lower().endswith(".pdf"):
            files[parsed.path.rsplit("/",1)[-1]] = urljoin(base, parsed.path)
    records = {}
    for tr in doc.xpath("//table[.//th[normalize-space()='Advertisement Number']]//tr[td]"):
        cells = tr.xpath("./td")
        if len(cells) < 5:
            continue
        match = re.fullmatch(r"Advertisement No\.\s*-\s*(\d+)\s*-\s*(\d{4})", words(cells[0]), re.I)
        filename = cells[-1].xpath("string(.//button/@title)")
        if not match or filename not in files:
            raise ValueError("unrecognised UPSC advertisement")
        number = "/".join(match.groups())
        record = {"title": "UPSC recruitment advertisement " + number, "source": files[filename],
                  "stages": ["first","working"], "apply": base}
        hindi_name = re.sub(r"(?i)-engl?-", "-Hindi-", filename)
        if hindi_name != filename and hindi_name in files:
            record["hindiSource"] = files[hindi_name]
        records["upsc:" + number] = record
    if not records:
        raise ValueError("no recognised UPSC advertisements")
    return records


def icts_rows(base, doc):
    records = {}
    for tr in doc.xpath("//table[.//th[normalize-space()='Job Title']]//tr[td]"):
        cells = tr.xpath("./td")
        if len(cells) != 10:
            raise ValueError("ICTS staff table changed")
        notice, title, education, marks, experience = [words(cell) for cell in cells[:5]]
        source = allowed_link("https://icts.res.in", cells[8].xpath("string(.//a/@href)"), "/opportunities/")
        apply = allowed_link(base, cells[9].xpath("string(.//a/@href)"), "/staff/node/add/application/")
        if not source or not apply or not title or not notice:
            raise ValueError("incomplete ICTS staff row")
        end = datetime.strptime(words(cells[7]), "%d/%m/%Y").date()
        records["icts:"+notice+":"+title.casefold()] = {
            "title": title, "source": source, "apply": apply, "closesOn": end.isoformat(), "stages": ["first","working"],
            "education": education, "minimumMarks": marks, "experience": experience}
    if not records:
        raise ValueError("no recognised ICTS staff notices")
    return records


def index_rows(key, base, doc):
    rows = {}
    if key == "nsp":
        return nsp_rows(base, doc)
    if key == "upsc":
        return upsc_rows(base, doc)
    if key == "icts":
        return icts_rows(base, doc)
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


def scholarship_excerpt(content):
    if not content.startswith(b"%PDF-"):
        raise ValueError("guideline is not a PDF")
    pdf = PdfReader(BytesIO(content), strict=False)
    for num in range(min(4, len(pdf.pages))):
        text = pdf.pages[num].extract_text() or ""
        match = re.search(r"(?im)^\s*(?:\d+[.)]\s*)?(?:eligibility(?:\s+(?:criteria|conditions))?|who can apply)\s*[:.\-]?\s*\n", text)
        if not match:
            continue
        body = re.sub(r"^[\s\d.()•\-]+", "", text[match.end():])
        sample = clean(body).split()[:24]
        if len(sample) >= 9 and "..." not in " ".join(sample) and re.search(r"\b(?:student|students|candidate|applicant|income|admitted|studying|scholarship)\b"," ".join(sample),re.I):
            return " ".join(sample) + "…"
    return ""


def make_item(key, url, row, old, shared_guide=False):
    source = row.get("source", url)
    item = {**row, "id": "source-" + hashlib.sha256(url.encode()).hexdigest()[:20], "source": source, "recordKey": url,
            "feed": key, "seen": STAMP, "removed": False, "stale": False}
    if key == "nsp":
        # A shared handbook may describe several different routes.
        if shared_guide:
            return {**item, "excerpt": "", "detailChecked": None}
    try:
        content = get(source)
        if key == "upsc":
            if not content.lstrip().startswith(b"%PDF-"):
                raise ValueError("UPSC notice is not a PDF")
            item["excerpt"] = ""
        elif key == "icts":
            # Several posts can share a single detail notice; use only this post's directory row.
            page(content)
            item["excerpt"] = ""
        else:
            item["excerpt"] = scholarship_excerpt(content) if key == "nsp" else excerpt(key, page(content))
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
    items = {i.get("recordKey",i["source"]): i for i in previous["items"]}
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
                if key in ("up-msme","nsp") and len(rows) < max(1, old.get("count", 0) // 2):
                    raise ValueError("incomplete scheme directory")
                state.update(status="ok", lastSuccess=STAMP, count=len(rows))
                for link, item in items.items():
                    if item["feed"] == key and link not in rows:
                        item["removed"] = True
                for link, row in rows.items():
                    reviewed = known.get(row.get("source",link))
                    if reviewed and key == "icts" and reviewed["title"].casefold() != row["title"].casefold():
                        reviewed = None
                    if reviewed and key == "nsp" and row["opensOn"][:4] != str(reviewed.get("closesOn",""))[:4]:
                        reviewed = None
                    if reviewed and row.get("closesOn"):
                        directory_deadlines[reviewed["id"]] = row["closesOn"]
                    elif not reviewed:
                        indexed[link] = (key, row)
            except Exception as error:
                state.update(status="unavailable",count=old.get("count",0))
                print(key, type(error).__name__, str(error)[:160], file=sys.stderr)
            feeds[key] = state
        guide_counts = Counter(row["source"] for key,row in indexed.values() if key == "nsp")
        fetched = {pool.submit(make_item,key,url,row,items.get(url,{}),guide_counts[row.get("source")] > 1):url
                   for url,(key,row) in indexed.items()}
        for future in concurrent.futures.as_completed(fetched):
            items[fetched[future]] = future.result()
        guide_code = "global.window=global;require('./dist/data/scholarship-guides.js');console.log(JSON.stringify(window.SCHOLARSHIP_GUIDES))"
        guides = json.loads(subprocess.check_output(["node","-e",guide_code],cwd=ROOT,encoding="utf-8"))
        monitored = cards + [{"id": key, **guide, "source":guide["source"].replace(" ","%20")} for key,guide in guides.items()]
        watches = dict(pool.map(lambda c: watch(c,previous["checks"].get(c["id"],{})),monitored))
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
