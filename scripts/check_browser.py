#!/usr/bin/env python3
"""Optional browser smoke test. Requires Python Playwright and Chromium; no network services."""
import argparse
import functools
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("site", type=Path, help="generated Jekyll site")
parser.add_argument("--chromium", help="optional system executable")
args = parser.parse_args()
site = args.site.resolve()
base = "/stablecoin-reference/"

class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        raw = urlsplit(path).path
        if not raw.startswith(base):
            return str(site / "__missing__")
        return super().translate_path("/" + raw[len(base):])

    def log_message(self, *args):
        pass

with ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(site))) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    origin = f"http://127.0.0.1:{server.server_port}"
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=args.chromium)
        context = browser.new_context(viewport={"width": 375, "height": 812})
        context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") else route.abort())
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append(msg.text) if "Content Security Policy" in msg.text and "script" in msg.text else None)

        page.goto(origin + base)
        assert page.locator(".mobile-nav-logo").inner_text() == "Stablecoin Reference"
        page.locator("#menuBtn").click()
        page.locator(".sidebar-search").click()
        page.locator("#modalSearchInput").fill("완결성")
        page.locator(".search-result-item").first.wait_for()
        assert "완결성" in page.locator(".search-result-item").first.inner_text()
        page.locator("#modalSearchInput").press("ArrowDown")
        assert page.evaluate("document.activeElement.classList.contains('search-result-item')")
        page.keyboard.press("Escape")
        assert not page.locator("#searchModal").is_visible()
        assert page.evaluate("document.activeElement.classList.contains('sidebar-search')")

        page.goto(origin + base + "use-cases/stablecoin-settlement-finality/")
        assert page.locator("#postToc").is_visible()
        assert page.locator("#tocList a").count() >= 4
        page.goto(origin + base + "pages/glossary/")
        total = page.locator(".glossary-card").count()
        assert total >= 20
        page.locator("#glossarySearch").fill("zzzz-no-result")
        assert page.locator("#noResults").is_visible()
        page.locator("#glossarySearch").fill("Travel Rule")
        assert 0 < page.locator(".glossary-card:visible").count() < total
        page.locator("#glossarySearch").fill("")
        page.locator('.glossary-cat-btn[data-category="규제"]').click()
        assert 0 < page.locator(".glossary-card:visible").count() < total
        page.goto(origin + base + "pages/glossary/#pegging")
        assert page.locator("#pegging").is_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")

        # Browsers that deny localStorage should still allow search and TOC.
        storage_denied = browser.new_context(viewport={"width": 1280, "height": 800})
        storage_denied.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}})")
        storage_denied.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") else route.abort())
        second = storage_denied.new_page()
        second.on("pageerror", lambda error: errors.append(str(error)))
        second.goto(origin + base + "use-cases/stablecoin-settlement-finality/")
        assert second.locator("#postToc").is_visible()
        second.locator(".sidebar-search").click()
        second.locator("#modalSearchInput").fill("업계 이슈")
        assert "업계 이슈" in second.locator(".search-result-item").first.inner_text()
        assert not errors, errors
        browser.close()
    server.shutdown()
print("PASS mobile navigation, search keyboard/focus, TOC, glossary search/filter/deep link, mobile overflow and denied-storage fallback")
