# Importing Violerts into Figma

The cleanest path is the free **html.to.design** Figma plugin. It converts a live URL into editable Figma layers — auto-layout frames, real text, real fills, real strokes. Far better fidelity than dragging in screenshots.

The site needs to be reachable from Figma's servers (so plain `localhost` won't work). Two options below; pick whichever you prefer.

---

## Option A — Public tunnel (easiest, no host signup)

In one terminal, keep the site running:

```bash
cd /home/john-riley/Desktop/Projects/site_ex/site
python3 -m http.server 8765 --bind 127.0.0.1
```

In another terminal, expose it publicly:

```bash
npx --yes localtunnel --port 8765
```

This prints a `https://xxxxx.loca.lt` URL.

**First-time loca.lt note:** the first request shows a friendly "Tunnel password" page. Click *Click to Continue* once in your own browser; then the importer goes straight through. (If you'd rather skip that step, install `cloudflared` and run `cloudflared tunnel --url http://127.0.0.1:8765` — same effect, no interstitial.)

Use this URL with the plugin (next section). Append `?export=1` to each page so the importer captures a clean snapshot (no scroll-reveal opacity, no ticker animation, no SVG noise that explodes into hundreds of tiny shapes).

Pages to import:

| Page | URL |
|---|---|
| Home | `https://xxxxx.loca.lt/?export=1` |
| FAQ + Glossary | `https://xxxxx.loca.lt/faq.html?export=1` |
| Backend Search | `https://xxxxx.loca.lt/backend-search.html?export=1` |
| Sign Up | `https://xxxxx.loca.lt/sign-up.html?export=1` |
| Disclaimer | `https://xxxxx.loca.lt/disclaimer.html?export=1` |
| Privacy / Use Policy | `https://xxxxx.loca.lt/use-policy.html?export=1` |

## Option B — Drop the bundle on a free static host

`violerts_for_figma.zip` (in this folder) is a self-contained build of the site. Drag it onto any of these (no account needed for Netlify Drop or Surge):

- **Netlify Drop** — drag the zip onto <https://app.netlify.com/drop>; you get a `https://xxx.netlify.app` URL.
- **Surge** — `npx surge ./figma_bundle`; one-time email confirm; gives a `*.surge.sh` URL.
- **Cloudflare Pages** — drag-and-drop in the dashboard.

Then use the resulting URL with the plugin (with `?export=1` on each page).

---

## In Figma

1. Open or create a Figma file.
2. Top menu → **Plugins** → **Find plugins** → search **"html.to.design"** → install (free tier is fine).
3. Plugins → **html.to.design** → **Import URL**.
4. Paste a page URL from the table above (e.g. `https://xxxxx.loca.lt/?export=1`).
5. Pick a viewport: **Desktop 1440** for the marketing layouts, **Mobile 390** for the responsive view. (Run twice if you want both.)
6. Click **Import**. Layers come in named like `Hero`, `Hero / Dossier card`, `Pricing`, `FAQ`, `Compliance band` because of the `aria-label`s I added.

Repeat for each page you want.

### Tips for cleaner imports

- **Run with `?export=1`** — already builds in: animations off, SVG noise off, sticky-nav unfixed, `data-reveal` opacity forced visible. Without it the importer captures animation-mid-frames and creates phantom layers.
- **Disable "Capture cursor"** in the plugin's advanced settings (irrelevant here).
- **Toggle "Convert text to outlines": OFF.** You want real text in Figma so you can edit copy.
- **"Preserve flexbox/grid layout": ON.** It maps CSS grid → Figma auto-layout, which keeps everything resizable.
- After import, run **Selection → Frame selection** in Figma if any nested groups feel loose.

### What translates well

- Typography (Fraunces, IBM Plex Sans, IBM Plex Mono — Figma will need these fonts; install them locally via the [Fraunces](https://fonts.google.com/specimen/Fraunces) and [IBM Plex](https://fonts.google.com/?query=IBM+Plex) Google Fonts pages or via your font manager).
- Colors and strokes (the orange `#ff5a00`, the ink black, the warm paper).
- Button hard-shadows (Figma drop-shadow with X/Y offset).
- The 5-column pricing grid → auto-layout.
- The dossier `<dl>` → two-column auto-layout text rows.

### What needs minor cleanup

- The hand-drawn SVG underline under the headline `<em>` may import as an SVG node — re-position if it shifts.
- The "APPROVED FOR FILING" rotated stamp on Sign Up imports as a transformed text node; rotation comes through but you may need to nudge.
- The ticker on the homepage is captured frozen at frame 0; if you want it animated, that lives outside Figma anyway (Smart Animate or a prototype interaction can fake it).

---

## Bonus — design tokens

If you want to mirror the design system into Figma Variables / Tokens Studio, the canonical source is in `site/css/styles.css` under the `:root` and `[data-theme="dark"]` blocks. Key tokens:

```
paper       #f4ede1
paper-2     #ece2d0
paper-3     #e3d6bc
ink         #0d0d0d
ink-2       #2a2620
ink-3       #57514a
orange      #ff5a00
orange-ink  #b73e00
navy        #122c4a
stamp-red   #c1272d

display     Fraunces (variable, opsz/SOFT/WONK axes)
body        IBM Plex Sans
mono        IBM Plex Mono

radius      0 (this design uses sharp corners on purpose)
shadow      6px 6px 0 ink   (hard shadow, no blur)
gutter      clamp(20px, 4vw, 48px)
maxw        1240px
```

You can paste those into [Tokens Studio](https://tokens.studio/) for a one-click sync to Figma Variables.
