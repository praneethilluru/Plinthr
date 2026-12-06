import { ALL_TOOLS } from '../catalog/toolRegistry.js';
import { saveToStash } from './StashDrawer.js';
import { showToast } from './Toast.js';

const HERO_SWATCHES = [
  { name: 'Electric Cobalt', color: '#2563eb', ink: '#ffffff' },
  { name: 'Emerald Mint', color: '#10b981', ink: '#ffffff' },
  { name: 'Warm Amber', color: '#f59e0b', ink: '#0f172a' },
  { name: 'Rose Pink', color: '#ec4899', ink: '#ffffff' },
  { name: 'Royal Violet', color: '#7c3aed', ink: '#ffffff' },
];

const MARQUEE_ITEMS = [
  { toolId: 'resume-texforge-latex-resume-studio', label: '00 TeXForge LaTeX Studio', tag: 'LIVE PDF + ATS' },
  { toolId: 'inline-blob', label: '01 SVG Blob Generator', tag: 'SVG + PNG' },
  { toolId: 'inline-shadow', label: '02 Brutal & Clay Shadows', tag: 'CSS PHYSICS' },
  { toolId: 'inline-gradient', label: '03 Gradient + Grain Studio', tag: 'FETURBULENCE' },
  { toolId: 'inline-palette', label: '04 Palette & WCAG AA/AAA', tag: 'SPACEBAR' },
  { toolId: 'inline-pattern', label: '05 SVG Data-URI Patterns', tag: 'INLINE CSS' },
  { toolId: 'inline-marquee', label: '06 Marquee & Sticker Maker', tag: 'HTML / CSS' },
  { jump: 'directory', label: `${ALL_TOOLS.length} Browser Tools`, tag: '13 CATEGORIES' },
];

/**
 * Software-grade Hero with interactive App Showcase Window,
 * TeXForge LaTeX Resume Studio launch, and Universal File Router.
 */
export function createHero({ onLaunchToolId, onJumpToSection, onSendToShadowBuilder, onOpenSearch, onFileRouted }) {
  const section = document.createElement('section');
  section.className = 'hero-section';
  section.id = 'top';

  const sandboxState = {
    radius: 14,
    offset: 6,
    tilt: -2,
    swatchIdx: 0,
  };

  section.innerHTML = `
    <div class="container hero-grid">
      <div>
        <div class="hero-eyebrow">
          <span>PLINTHR LOCAL</span>
          <span>·</span>
          <span>${ALL_TOOLS.length} WORKING TOOLS</span>
          <span>·</span>
          <span>ZERO UPLOADS</span>
        </div>

        <h1 class="hero-title">
          One local workstation.<br />
          <span class="hero-title-highlight">750+ precision tools.</span>
        </h1>

        <p class="hero-subtitle">
          A complete browser-native software suite: typeset LaTeX resumes in TeXForge, generate SVG/CSS design systems, edit images &amp; PDFs, inspect JSON/CSV, and run Web Crypto—with zero server uploads.
        </p>

        <div class="hero-cta-row" style="flex-direction:column;align-items:flex-start;">
          <button type="button" class="plinth-btn" data-hero-cmd style="min-width:255px;justify-content:space-between;">
            <span>🔍 Search</span>
            <span class="kbd-cap">Ctrl+K</span>
          </button>
          <button type="button" class="plinth-btn plinth-btn--primary" data-launch-id="resume-texforge-latex-resume-studio">📄 Open TeXForge LaTeX Studio →</button>
        </div>

        <div class="hero-jumps" aria-label="Quick studio jumps">
          <button type="button" class="hero-jump-chip" data-launch-id="resume-texforge-latex-resume-studio"><span class="hero-jump-num">00</span> LaTeX Resume</button>
          <button type="button" class="hero-jump-chip" data-launch-id="inline-blob"><span class="hero-jump-num">01</span> Blob SVG</button>
          <button type="button" class="hero-jump-chip" data-launch-id="inline-shadow"><span class="hero-jump-num">02</span> Shadow &amp; Border</button>
          <button type="button" class="hero-jump-chip" data-launch-id="inline-gradient"><span class="hero-jump-num">03</span> Gradient + Noise</button>
          <button type="button" class="hero-jump-chip" data-launch-id="inline-palette"><span class="hero-jump-num">04</span> Palette &amp; WCAG</button>
          <button type="button" class="hero-jump-chip" data-launch-id="inline-pattern"><span class="hero-jump-num">05</span> SVG Pattern</button>
          <button type="button" class="hero-jump-chip" data-launch-id="inline-marquee"><span class="hero-jump-num">06</span> Marquee &amp; Badge</button>
        </div>
      </div>

      <div class="hero-sandbox" aria-label="Interactive App Preview Window">
        <div class="hero-sandbox-chrome">
          <div style="display:flex;align-items:center;gap:0.6rem;">
            <div class="chrome-dots" aria-hidden="true">
              <span style="background:#ef4444;"></span>
              <span style="background:#f59e0b;"></span>
              <span style="background:#10b981;"></span>
            </div>
            <span class="font-mono" style="font-size:0.71rem;font-weight:700;color:var(--fg-3);">plinthr-studio.app</span>
          </div>
          <div style="display:flex;gap:0.35rem;">
            <button type="button" class="plinth-btn plinth-btn--sm" data-hero-random>🎲 Random</button>
            <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--yellow" data-hero-stash>★ Stash</button>
          </div>
        </div>

        <div class="hero-sandbox-inner">
          <div class="hero-sandbox-stage dot-surface">
            <div class="hero-sandbox-target" data-hero-target>
              <div class="font-mono" style="font-size:0.68rem;letter-spacing:0.12em;opacity:0.88;margin-bottom:0.2rem;">LIVE TOKEN SPECIMEN</div>
              <div class="font-heading" style="font-size:1.35rem;line-height:1.1;">PLINTHR WORKBENCH</div>
              <div class="font-mono" style="font-size:0.7rem;margin-top:0.3rem;opacity:0.88;" data-hero-meta></div>
            </div>
          </div>

          <div class="hero-sandbox-controls">
            <div class="control-group">
              <div class="control-label-row">
                <span>Shadow Offset</span>
                <span class="control-val" data-val-offset>${sandboxState.offset}px</span>
              </div>
              <input type="range" min="0" max="16" value="${sandboxState.offset}" data-hero-input="offset" />
            </div>

            <div class="control-group">
              <div class="control-label-row">
                <span>Corner Radius</span>
                <span class="control-val" data-val-radius>${sandboxState.radius}px</span>
              </div>
              <input type="range" min="0" max="32" value="${sandboxState.radius}" data-hero-input="radius" />
            </div>

            <div class="control-group">
              <div class="control-label-row">
                <span>Tilt Angle</span>
                <span class="control-val" data-val-tilt>${sandboxState.tilt}°</span>
              </div>
              <input type="range" min="-8" max="8" value="${sandboxState.tilt}" data-hero-input="tilt" />
            </div>

            <div class="control-group">
              <div class="control-label-row">
                <span>Accent Ink</span>
                <button type="button" class="seg-btn" style="padding:0.12rem 0.45rem;font-size:0.68rem;" data-hero-send>Open in 02 →</button>
              </div>
              <div class="hero-swatches">
                ${HERO_SWATCHES.map(
                  (s, idx) => `
                  <button
                    type="button"
                    class="swatch-dot ${idx === sandboxState.swatchIdx ? 'is-selected' : ''}"
                    style="background:${s.color};"
                    data-hero-swatch="${idx}"
                    title="${s.name}"
                    aria-label="Select ${s.name}"
                  ></button>
                `
                ).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="dither-band-wrap">
      <canvas class="dither-canvas" width="160" height="10" aria-hidden="true"></canvas>
    </div>

    <div class="marquee-band" aria-label="Studio capability ticker">
      <div class="marquee-track">
        ${[...MARQUEE_ITEMS, ...MARQUEE_ITEMS]
          .map(
            (item) => `
          <button type="button" class="marquee-item" ${item.toolId ? `data-launch-id="${item.toolId}"` : `data-jump-sec="${item.jump}"`} style="background:none;border:none;color:inherit;">
            <span class="marquee-badge-dot"></span>
            <span>${item.label}</span>
            <span style="opacity:0.55;">// ${item.tag}</span>
          </button>
        `
          )
          .join('')}
      </div>
    </div>

    <div class="drop-band">
      <div class="container drop-band-grid">
        <div>
          <span class="font-mono" style="font-size:0.74rem;font-weight:700;color:var(--mint);letter-spacing:0.12em;">UNIVERSAL FILE ROUTER</span>
          <h2 class="font-display" style="margin:0.25rem 0 0.6rem;font-size:clamp(2.1rem,4vw,3rem);color:#fff;">Got a file? Drop it anywhere.</h2>
          <p style="margin:0;color:#cbd5e1;font-size:0.95rem;max-width:46ch;">
            Drop or paste (<kbd class="kbd-cap">Ctrl+V</kbd>) any file—LaTeX <code>.tex</code>, PDF, PNG/JPG, SVG, JSON, CSV, ZIP, or Audio—and Plinthr launches the exact workspace locally.
          </p>
        </div>
        <div class="drop-band-card" data-universal-drop>
          <div class="font-heading" style="font-size:1.75rem;font-weight:700;line-height:1.1;">Drop file to route</div>
          <div class="format-chips">
            ${['LaTeX .tex', 'PDF', 'Image', 'SVG', 'JSON', 'CSV', 'ZIP', 'Markdown', 'Audio', 'Video']
              .map((fmt) => `<span class="format-chip">${fmt}</span>`)
              .join('')}
          </div>
          <div style="display:flex;justify-content:center;gap:0.6rem;flex-wrap:wrap;align-items:center;">
            <label class="plinth-btn plinth-btn--primary">
              Choose Local File
              <input type="file" hidden data-universal-file />
            </label>
            <span class="font-mono" style="font-size:0.74rem;color:var(--fg-3);">or paste with Ctrl+V</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const targetEl = section.querySelector('[data-hero-target]');
  const metaEl = section.querySelector('[data-hero-meta]');
  const ditherCanvas = section.querySelector('.dither-canvas');
  const dropBox = section.querySelector('[data-universal-drop]');

  function drawDitherBand() {
    const ctx = ditherCanvas.getContext('2d');
    const w = ditherCanvas.width;
    const h = ditherCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const styles = getComputedStyle(document.documentElement);
    const bandColor = styles.getPropertyValue('--band').trim() || '#0b1120';
    const accentColor = styles.getPropertyValue('--accent').trim() || '#2563eb';

    for (let y = 0; y < h; y++) {
      const density = (y + 1) / h;
      for (let x = 0; x < w; x++) {
        const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const rand = hash - Math.floor(hash);
        if (y >= h - 2 || rand < density * 0.85) {
          ctx.fillStyle = rand > 0.78 && y < h - 2 ? accentColor : bandColor;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  function updateSandbox() {
    const swatch = HERO_SWATCHES[sandboxState.swatchIdx];
    targetEl.style.background = swatch.color;
    targetEl.style.color = swatch.ink;
    targetEl.style.borderRadius = `${sandboxState.radius}px`;
    targetEl.style.boxShadow = `${sandboxState.offset}px ${sandboxState.offset}px 0 var(--fg)`;
    targetEl.style.transform = `rotate(${sandboxState.tilt}deg)`;
    metaEl.textContent = `${sandboxState.offset}px shadow · ${sandboxState.radius}px radius · ${swatch.color}`;

    section.querySelector('[data-val-offset]').textContent = `${sandboxState.offset}px`;
    section.querySelector('[data-val-radius]').textContent = `${sandboxState.radius}px`;
    section.querySelector('[data-val-tilt]').textContent = `${sandboxState.tilt}°`;

    section.querySelectorAll('[data-hero-swatch]').forEach((btn, idx) => {
      btn.classList.toggle('is-selected', idx === sandboxState.swatchIdx);
    });
  }

  section.querySelectorAll('[data-hero-input]').forEach((input) => {
    input.addEventListener('input', () => {
      sandboxState[input.getAttribute('data-hero-input')] = Number(input.value);
      updateSandbox();
    });
  });

  section.querySelectorAll('[data-hero-swatch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sandboxState.swatchIdx = Number(btn.getAttribute('data-hero-swatch'));
      updateSandbox();
    });
  });

  section.querySelector('[data-hero-random]')?.addEventListener('click', () => {
    sandboxState.offset = Math.floor(Math.random() * 13) + 3;
    sandboxState.radius = Math.floor(Math.random() * 25);
    sandboxState.tilt = Math.floor(Math.random() * 13) - 6;
    sandboxState.swatchIdx = Math.floor(Math.random() * HERO_SWATCHES.length);
    section.querySelector('[data-hero-input="offset"]').value = sandboxState.offset;
    section.querySelector('[data-hero-input="radius"]').value = sandboxState.radius;
    section.querySelector('[data-hero-input="tilt"]').value = sandboxState.tilt;
    updateSandbox();
    showToast('Randomized Hero specimen', 'info');
  });

  section.querySelector('[data-hero-stash]')?.addEventListener('click', () => {
    const swatch = HERO_SWATCHES[sandboxState.swatchIdx];
    const css = `.plinth-card {\n  background: ${swatch.color};\n  color: ${swatch.ink};\n  border-radius: ${sandboxState.radius}px;\n  box-shadow: ${sandboxState.offset}px ${sandboxState.offset}px 0 #0f172a;\n  transform: rotate(${sandboxState.tilt}deg);\n}`;
    saveToStash({
      toolId: 'shadow',
      toolLabel: 'Shadow & Border',
      title: `Hero Specimen (${swatch.name})`,
      summary: `${sandboxState.offset}px offset · ${sandboxState.radius}px radius`,
      swatch: swatch.color,
      payload: {
        mode: 'brutal',
        offsetX: sandboxState.offset,
        offsetY: sandboxState.offset,
        blur: 0,
        spread: 0,
        borderWidth: 2,
        radius: sandboxState.radius,
        cardBg: swatch.color,
        borderColor: '#0f172a',
        stageBg: '#f3f5f9',
        clayDepth: 40,
        tactileHover: true,
      },
      code: css,
    });
  });

  section.querySelector('[data-hero-send]')?.addEventListener('click', () => {
    const swatch = HERO_SWATCHES[sandboxState.swatchIdx];
    onSendToShadowBuilder({
      mode: 'brutal',
      offsetX: sandboxState.offset,
      offsetY: sandboxState.offset,
      blur: 0,
      spread: 0,
      borderWidth: 2,
      radius: sandboxState.radius,
      cardBg: swatch.color,
      borderColor: '#0f172a',
      tactileHover: true,
    });
  });

  section.querySelector('[data-hero-cmd]')?.addEventListener('click', onOpenSearch);

  section.querySelectorAll('[data-launch-id]').forEach((btn) => {
    btn.addEventListener('click', () => onLaunchToolId(btn.getAttribute('data-launch-id')));
  });

  section.querySelectorAll('[data-jump-sec]').forEach((btn) => {
    btn.addEventListener('click', () => onJumpToSection(btn.getAttribute('data-jump-sec')));
  });

  section.querySelector('[data-universal-file]')?.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (f) onFileRouted(f);
  });

  dropBox?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropBox.classList.add('is-dragover');
  });
  dropBox?.addEventListener('dragleave', () => dropBox.classList.remove('is-dragover'));
  dropBox?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropBox.classList.remove('is-dragover');
    const f = e.dataTransfer?.files?.[0];
    if (f) onFileRouted(f);
  });

  updateSandbox();
  requestAnimationFrame(drawDitherBand);

  return {
    element: section,
    refreshTheme: drawDitherBand,
  };
}
