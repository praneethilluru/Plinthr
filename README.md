# Plinthr — All-in-One Local Studio

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](./LICENSE)
[![100% Client-Side](https://img.shields.io/badge/Privacy-0%20Uploads%20%C2%B7%20100%25%20Local-10b981.svg)](#privacy--local-first-architecture)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable%20%26%20Offline-2563eb.svg)](#progressive-web-app-pwa)

**Plinthr** is an all-in-one, 100% browser-local workstation featuring **756 working tools across 13 categories**, **7 interactive flagship studios**, and **TeXForge**—a built-in 3-pane LaTeX & Resume IDE. Every operation executes locally in your browser using Canvas2D, `pdf-lib`, Web Crypto, Web Audio, and `jszip`—with **zero server uploads** and **zero external runtime dependencies**.

---

## Key Capabilities

### Featured Interactive Studios
- **TeXForge LaTeX & Resume Studio** — 3-pane LaTeX IDE (`main.tex`, `resume.cls`, `references.bib`) with quick macro buttons, live US Letter / A4 preview, ATS score & keyword analyzer, and instant **`.PDF`**, **`.TEX`**, and **Source `.ZIP`** exports. Includes templates for SWE Resumes, Academic CVs, Product Designer Resumes, Cover Letters, and IEEE Papers.
- **SVG Blob & Shape Generator** — Seeded Catmull-Rom organic shapes with solid/gradient/striped fills, ink outlines, hard offset drop shadows, Copy SVG, `.SVG`, and high-DPI `.PNG` export.
- **Shadow & Border Builder** — Neo-brutalist hard offsets, claymorphism inner bevels, and multi-layer elevation with `:hover`/`:active` press-physics CSS.
- **Gradient & Noise Studio** — Multi-stop Linear, Radial, and Conic gradients layered with SVG `<feTurbulence>` film grain and raster `.PNG` export.
- **Palette & WCAG Contrast Studio** — Spacebar harmonious 5-swatch generator with per-swatch locking, live WCAG 2.1 AA/AAA contrast checking, and one-click `Auto-Fix to AA`.
- **SVG Pattern Generator** — Tileable dots, stripes, crosses, drafting grids, checkerboards, and zigzags outputting clean inline `data:image/svg+xml` CSS.
- **Marquee & Sticker Badge Maker** — Kinetic CSS tickers and tilted sticker badges with standalone HTML/CSS and `.SVG` exports.

### 756 Browser-Local Tools Across 13 Categories
| Category | Highlights |
|---|---|
| **Resume & LaTeX** | TeXForge IDE, SWE/Academic/Designer templates, Cover Letter, IEEE Paper, ATS Score Checker |
| **Images** | Canvas Photo Editor, Grayscale/Sepia/Duotone/Sketch/Pixelate/Vignette filters, PNG/JPG/WebP conversion, social dimensions, Watermark, Meme, ASCII Art, Webcam Photo |
| **PDF** | `pdf-lib` Merge, Split, Extract, Delete, Rotate, Reverse, Watermark, Page Numbers, Strip Metadata, Images → PDF, Text/Markdown → PDF |
| **Data** | JSON Studio (Format, Minify, Sort, Flatten, YAML, TypeScript, Schema, JSONPath, Diff, CSV, SQL), CSV Studio, Statistics & Mock Data |
| **Developer & Security** | Regex Tester, Diff Checker, JWT Decode & HS256 Sign, Base64/URL/HTML/Hex/Binary/ROT13/Morse, Web Crypto SHA-1/256/384/512, 2FA TOTP, ECDSA P-256 Keys, AES-256-GCM Encryption, URL/UTM Cleaner, cURL/`fetch()`, Subnet/CIDR, `chmod`, Cron, Git |
| **Text & Markdown** | `marked` GFM Markdown Studio, Text Analyzer, Line Cleaners, Regex Extractors, Case Converters, Unicode Fonts, Lorem Ipsum, Thread Splitter |
| **Design** | Type Scale, Font Pairing, `clamp()`, Spacing, `px ⇄ rem`, Aspect Ratio, DPI, SVG Viewer/Optimizer, Favicon, Placeholder, Code to Image, Glassmorphism, Neumorphism, CSS Playground |
| **Utilities, QR & Business** | Scientific Calculator, Unit Converters, Finance (EMI, Compound, ROI, Margin, Salary), Timers, scannable `qrcode` SVG/PNG, Code128 Barcodes, Invoices/Quotes/Receipts |
| **Files & Media** | `jszip` ZIP Extractor/Creator, Hex Viewer, SHA-256 Inspector, Web Audio Tone/Noise Synth, Audio Speed/Reverse/WAV Export, Voice/Webcam/Screen Recorder, Video Frame Extractor |

### Workbench UX
- **Universal File Router**: Drag-and-drop or paste (`Ctrl+V`) any `.tex`, `.pdf`, image, `.svg`, `.json`, `.csv`, `.zip`, `.md`, audio, or video file to launch the matching tool immediately.
- **Command Palette (`Ctrl+K`)**: Instant keyboard-navigable search across all 756 tools.
- **Universal Stash Drawer**: Save and reload creations (`payload` + generated output) across browser refreshes via `localStorage`.
- **Bright & Inverted Dark Modes**: Switch themes cleanly with persistent state.

---

## Privacy & Local-First Architecture

- **Zero backend / zero telemetry**: All processing runs inside browser memory (`Canvas`, `Web Crypto`, `Web Audio`, `pdf-lib`, `jszip`, `marked`, `qrcode`).
- **Self-contained typography**: All fonts (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`, `Instrument Serif`, `Pixelify Sans`) are bundled locally via `@fontsource/*`.

## Progressive Web App (PWA)

Plinthr registers `/sw.js` and ships `/manifest.webmanifest` so it can be installed directly from Chrome/Edge as a standalone offline-capable desktop app.

---

## Getting Started

### Prerequisites
- **Node.js** `v18+` and **npm**

### Local Development
```bash
git clone https://github.com/<your-username>/plinthr.git
cd plinthr
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Production Build
```bash
npm run build
npm run preview
```
The production static bundle is emitted to `dist/`.

---

## Hosting (Cloudflare Pages / Vercel)

Plinthr compiles to pure static files in `dist/` (no backend functions required):

- **Cloudflare Pages** (Recommended for pure static SPAs — unlimited bandwidth on the free tier):
  - **Build command**: `npm run build`
  - **Build output directory**: `dist`
- **Vercel**:
  - **Framework Preset**: `Vite`
  - **Build command**: `npm run build`
  - **Output directory**: `dist`

---

## Project Structure

```text
plinthr/
├── index.html
├── package.json
├── LICENSE
├── README.md
├── public/
│   ├── icon.svg
│   ├── manifest.webmanifest
│   └── sw.js
└── src/
    ├── main.js
    ├── styles/main.css
    ├── catalog/toolRegistry.js
    ├── components/
    │   ├── CommandPalette.js
    │   ├── Hero.js
    │   ├── InstallPrompt.js
    │   ├── Navbar.js
    │   ├── StashDrawer.js
    │   ├── Toast.js
    │   ├── ToolDirectory.js
    │   └── ToolWorkspaceModal.js
    ├── engines/
    │   ├── CalculatorsEngine.js
    │   ├── DataEngine.js
    │   ├── DesignUnitsEngine.js
    │   ├── DevCryptoEngine.js
    │   ├── FilesMediaEngine.js
    │   ├── ImageEngine.js
    │   ├── PdfEngine.js
    │   ├── QrBarcodeInvoiceEngine.js
    │   ├── ResumeOverleafEngine.js
    │   ├── TextMarkdownEngine.js
    │   └── engineUtils.js
    └── tools/
        ├── BlobGenerator.js
        ├── GradientNoiseStudio.js
        ├── MarqueeBadgeMaker.js
        ├── PaletteContrast.js
        ├── PatternGenerator.js
        └── ShadowBuilder.js
```

---

## License

Licensed under the **GNU General Public License v3.0** (`GPL-3.0-or-later`). See [LICENSE](./LICENSE) for full details.

---

**Engineered by Praneeth Reddy**
