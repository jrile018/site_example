"""Render violerts.com SPA using scrapling DynamicFetcher (Playwright)."""
from __future__ import annotations
import asyncio
import sys
from pathlib import Path

OUT = Path(__file__).parent / "scraped"
OUT.mkdir(exist_ok=True)


async def fetch_one(url: str, wait_ms: int = 4000):
    from scrapling.fetchers import DynamicFetcher  # type: ignore
    return await DynamicFetcher.async_fetch(
        url,
        headless=True,
        network_idle=True,
        timeout=60000,
        wait=wait_ms,
    )


async def main(urls: list[str]):
    for url in urls:
        print(f"[render] {url}", file=sys.stderr)
        try:
            r = await fetch_one(url)
        except Exception as e:
            print(f"  error: {e}", file=sys.stderr)
            continue
        status = getattr(r, "status", 0)
        text = getattr(r, "html_content", "") or getattr(r, "body", "") or ""
        if isinstance(text, bytes):
            text = text.decode("utf-8", errors="replace")
        slug = (
            url.replace("https://", "").replace("http://", "")
               .replace("/", "_").rstrip("_") or "index"
        )
        path = OUT / f"dyn_{slug}.html"
        path.write_text(str(text), encoding="utf-8")
        print(f"  -> {path} ({status}, {len(str(text))} bytes)", file=sys.stderr)


if __name__ == "__main__":
    urls = sys.argv[1:] or ["https://www.violerts.com/"]
    asyncio.run(main(urls))
