# site_example

Editorial / civic-records redesign of [violerts.com](https://www.violerts.com/) — a NYC property compliance monitoring product.

The original site was scraped (using the same `Scrapling` adapter pattern from `polymarkey_strat`), the content extracted, then rebuilt as a static site with a deliberate aesthetic point of view: warm blueprint-paper, taxi-cab orange, Fraunces + IBM Plex, broadsheet rules, dossier cards. No purple gradients, no Inter.

## Structure

```
site/                    redesigned static site (open site/index.html)
  index.html             home — hero, ticker, coverage, band, pricing, FAQ
  faq.html               FAQ + 16-card dashboard glossary
  backend-search.html    16 NYC datasets, search + export demo
  sign-up.html           account creation form (FORM A-1)
  disclaimer.html        legal — disclaimer
  use-policy.html        legal — privacy / acceptable use
  css/styles.css         design tokens, components, mobile rules
  js/app.js              theme toggle, pricing toggle, reveal, ?export=1 mode
  verify.mjs             playwright screenshot harness
scrape.py                StealthyFetcher (static)
scrape_dynamic.py        DynamicFetcher (SPA via Playwright)
scraped/                 raw HTML captured from violerts.com
FIGMA_IMPORT.md          how to import this into Figma via html.to.design
VSCODE_TO_FIGMA.md       same flow but driven from VS Code + Builder.io
```

## Run locally

```bash
cd site
python3 -m http.server 8765 --bind 127.0.0.1
# open http://127.0.0.1:8765/
```

For an animation-clean snapshot (used by the Figma importer), append `?export=1`:

```
http://127.0.0.1:8765/?export=1
```

## Re-scrape the source

```bash
# scrapling + curl_cffi + playwright must be installed
python3 scrape_dynamic.py https://www.violerts.com/ \
                         https://www.violerts.com/faq \
                         https://www.violerts.com/sign-up \
                         https://www.violerts.com/disclaimer \
                         https://www.violerts.com/use-policy \
                         https://www.violerts.com/backend-search
```

Output lands in `scraped/`.

## Take screenshots

```bash
cd site
python3 -m http.server 8765 --bind 127.0.0.1 &
node verify.mjs
# images at site/shots/{desktop,mobile}-{page}-{hero,full}.png
```

## Design tokens

```
paper       #f4ede1   warm blueprint off-white
ink         #0d0d0d
orange      #ff5a00   accent (taxi cab)
display     Fraunces (variable, opsz / SOFT / WONK axes)
body        IBM Plex Sans
mono        IBM Plex Mono
shadow      6px 6px 0 ink   (hard, no blur)
radius      0
```

Full set in `site/css/styles.css` `:root`.
