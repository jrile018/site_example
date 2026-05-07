# Violerts → Figma via VS Code (Builder.io Visual Copilot)

This is the easiest route — no tunnel, no static host, just two extensions.

## One-time setup (~2 minutes)

✅ **Already installed for you** — `code --install-extension builder.builder` and `code --install-extension ms-vscode.live-server`. Skip to step 3.

1. ~~Builder.io VS Code extension~~ (`builder.builder`) — installed
2. ~~Microsoft Live Preview~~ (`ms-vscode.live-server`) — installed
3. Open the Builder.io panel from the activity bar → **Sign in** (free account; GitHub login works).
4. **In Figma**, open any file → top menu → **Plugins** → **Find more plugins** → search **`Builder.io`** → install **Visual Copilot for Figma** (the Figma-side companion).
5. In the Figma plugin, click **Connect** and pair it with the same Builder.io account. This is the bridge: VS Code → Builder cloud → Figma plugin → your file.

## Send a page

1. In VS Code, open this folder: `/home/john-riley/Desktop/Projects/site_ex/site`.
2. Open `index.html` (or whichever page).
3. Open the Visual Copilot panel from the activity bar (the Builder.io icon).
4. **Important — preview the page first** so the panel sees real rendered output, not raw markup. Either:
   - Right-click the file → **Open with Live Preview** (built-in `Live Preview` extension, install if prompted), and append `?export=1` to the URL, **or**
   - Use VS Code's `Live Server` extension (`Ctrl+Shift+X` → search `Live Server` → install → right-click `index.html` → *Open with Live Server*) → in the browser, append `?export=1`.
5. With the rendered preview visible, click **Visual Copilot → "Send to Figma"** (or the analogous "Capture page" / "Export to Figma" button — wording shifts by version). Pick **Desktop 1440** as the viewport.
6. Switch to Figma. The Visual Copilot plugin will show an incoming design — click **Import**. Layers land as auto-layout frames with real text and styles.

Repeat for the other pages:

- `index.html?export=1` — Home
- `faq.html?export=1` — FAQ + Glossary
- `backend-search.html?export=1` — Backend Search
- `sign-up.html?export=1` — Sign Up
- `disclaimer.html?export=1` — Disclaimer
- `use-policy.html?export=1` — Privacy / Use Policy

## Why `?export=1`

The site already has a built-in export mode (in `js/app.js`). When the URL has `?export=1` it:

- forces every `data-reveal` element visible (no animation mid-frames),
- pauses the homepage ticker animation,
- removes the SVG noise texture (which would otherwise become hundreds of tiny shapes in Figma),
- unsticks the navbar so it imports as a normal element.

Plus the homepage has `aria-label`s on Hero, Coverage, Pricing, FAQ, etc., so layers come in **named**, not `divN`.

## Fonts in Figma

Figma needs the fonts installed locally on your machine. Install once:

- **Fraunces** — https://fonts.google.com/specimen/Fraunces (download → install the `.ttf` files)
- **IBM Plex Sans** — https://fonts.google.com/specimen/IBM+Plex+Sans
- **IBM Plex Mono** — https://fonts.google.com/specimen/IBM+Plex+Mono

After install, restart Figma (desktop app picks them up immediately; web Figma needs the Figma Font Installer agent).

## If Visual Copilot misses something

- Run the import a second time at **Mobile 390** to get the responsive variant as a separate frame.
- For sections with complex layout (Pricing 5-up, Coverage 3-up), Visual Copilot keeps CSS Grid → Figma auto-layout. If columns drift, select the parent frame in Figma and toggle "Wrap" / direction.
- Hard shadows on buttons (`6px 6px 0 ink`) come through; if blur shows up, set drop-shadow blur to `0`.

## Alternative inside the same flow — html.to.design via Live Server

If Builder.io's quota gives you trouble, swap step 5 for:

- Install the `Live Server` VS Code extension.
- Right-click `index.html` → *Open with Live Server* — gives you `http://127.0.0.1:5500/index.html?export=1`.
- Click the **Toggle remote** option in Live Server settings → **"Use Local IP as Host Name"** → it now serves on `http://192.168.x.x:5500/...`.
- In Figma, open **html.to.design** → paste that URL.

Same destination, different bridge.
