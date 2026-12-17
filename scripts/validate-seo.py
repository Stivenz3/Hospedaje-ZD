"""Check deployed or local SEO routes without following redirects."""

import argparse
from pathlib import Path
from urllib.request import HTTPRedirectHandler, build_opener
from xml.etree import ElementTree


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, request, response, code, message, headers, new_url):
        return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base", help="HTTP(S) address of the running site")
    parser.add_argument("canonical", help="Expected HTTPS origin in the sitemap")
    parser.add_argument("--preview", action="store_true", help="Expect no sitemap directive in robots.txt")
    args = parser.parse_args()
    base, canonical = args.base.rstrip("/"), args.canonical.rstrip("/")
    opener = build_opener(NoRedirect())
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "x": "http://www.w3.org/1999/xhtml"}

    def get(path, media_type):
        with opener.open(base + path, timeout=15) as response:
            assert response.status == 200, (path, response.status)
            assert response.headers.get_content_type() == media_type, (path, response.headers["Content-Type"])
            return response.read()

    root = ElementTree.fromstring(get("/sitemap.xml", "application/xml"))
    assert root.tag == f"{{{ns['s']}}}urlset", root.tag
    expected = {"es-CO": f"{canonical}/es", "en": f"{canonical}/en", "x-default": f"{canonical}/es"}
    entries = root.findall("s:url", ns)
    assert len(entries) == 2 and len(entries) == len(root)
    locations = []
    for entry in entries:
        loc = entry.findall("s:loc", ns)
        assert len(loc) == 1 and loc[0].text
        locations.append(loc[0].text)
        links = entry.findall("x:link", ns)
        assert len(links) == 3 and all(link.get("rel") == "alternate" for link in links)
        assert {link.get("hreflang"): link.get("href") for link in links} == expected
        assert entry.find("s:lastmod", ns) is None, "Do not invent modification dates"
    assert set(locations) == {expected["es-CO"], expected["en"]}, locations
    for locale in ("es", "en"):
        get(f"/{locale}", "text/html")

    rules = [line.lower() for line in get("/robots.txt", "text/plain").decode().splitlines()]
    assert "user-agent: *" in rules and "allow: /" in rules
    assert not any(line.startswith("disallow:") and line.partition(":")[2].strip() for line in rules)
    sitemaps = [line for line in rules if line.startswith("sitemap:")]
    assert sitemaps == ([] if args.preview else [f"sitemap: {canonical.lower()}/sitemap.xml"]), sitemaps

    filename = "googleb63cd35a82fd6ff7.html"
    original = Path(__file__).resolve().parents[1] / "public" / filename
    assert get(f"/{filename}", "text/html") == original.read_bytes()
    print("SEO OK: sitemap XML with two entries, hreflang, robots, pages and unchanged verification file; no redirects.")


if __name__ == "__main__":
    main()
