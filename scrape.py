"""Scrape violerts.com using scrapling StealthyFetcher (mirrors polymarkey adapter)."""
from __future__ import annotations
import asyncio
import json
import sys
from pathlib import Path

OUT = Path(__file__).parent / "scraped"
OUT.mkdir(exist_ok=True)


async def fetch_one(url: str):
    from scrapling.fetchers import StealthyFetcher  # type: ignore
    if hasattr(StealthyFetcher, "async_fetch"):
        return await StealthyFetcher.async_fetch(url)
    return await asyncio.to_thread(StealthyFetcher.fetch, url)


async def main(urls: list[str]):
    for url in urls:
        print(f"[fetch] {url}", file=sys.stderr)
        try:
            r = await fetch_one(url)
        except Exception as e:
            print(f"  error: {e}", file=sys.stderr)
            continue
        status = getattr(r, "status", getattr(r, "status_code", 0))
        text = getattr(r, "html_content", None) or getattr(r, "body", "") or ""
        if callable(text):
            text = text()
        if isinstance(text, bytes):
            text = text.decode("utf-8", errors="replace")
        slug = (
            url.replace("https://", "").replace("http://", "")
               .replace("/", "_").rstrip("_") or "index"
        )
        path = OUT / f"{slug}.html"
        path.write_text(str(text), encoding="utf-8")
        print(f"  -> {path} ({status}, {len(str(text))} bytes)", file=sys.stderr)


if __name__ == "__main__":
    urls = sys.argv[1:] or ["https://www.violerts.com/"]
    asyncio.run(main(urls))
