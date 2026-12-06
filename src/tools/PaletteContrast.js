import { copyWithToast, showToast } from '../components/Toast.js';
import { saveToStash } from '../components/StashDrawer.js';

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const conv = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * conv(r) + 0.7152 * conv(g) + 0.0722 * conv(b);
}

function getContrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

function idealInk(bgHex) {
  return relativeLuminance(bgHex) > 0.36 ? '#1a1a1a' : '#ffffff';
}

const DEFAULT_STATE = {
  harmony: 'triadic',
  swatches: [
    { hex: '#1a1a1a', locked: true },
    { hex: '#0038ff', locked: false },
    { hex: '#ffd84d', locked: false },
    { hex: '#ff4d8d', locked: false },
    { hex: '#f4f4f4', locked: false },
  ],
  fg: '#1a1a1a',
  bg: '#ffd84d',
};

export function createPaletteContrast() {
  const section = document.createElement('section');
  section.className = 'tool-section';
  section.id = 'tool-palette';
  section.dataset.category = 'color';

  let state = structuredClone(DEFAULT_STATE);

  function generateHarmonyPalette() {
    const baseH = Math.floor(Math.random() * 360);
    const sat = 72 + Math.floor(Math.random() * 22);
    let hues = [];

    if (state.harmony === 'analogous') {
      hues = [baseH - 40, baseH - 20, baseH, baseH + 20, baseH + 40];
    } else if (state.harmony === 'complementary') {
      hues = [baseH, baseH + 15, baseH + 180, baseH + 195, baseH + 180];
    } else if (state.harmony === 'triadic') {
      hues = [baseH, baseH + 120, baseH + 240, baseH + 20, baseH + 220];
    } else if (state.harmony === 'split') {
      hues = [baseH, baseH + 150, baseH + 210, baseH + 15, baseH + 195];
    } else if (state.harmony === 'mono') {
      hues = [baseH, baseH, baseH, baseH, baseH];
    } else {
      hues = [
        baseH,
        baseH + 55 + Math.random() * 40,
        baseH + 140 + Math.random() * 45,
        baseH + 230 + Math.random() * 40,
        baseH + 300,
      ];
    }

    const lights = state.harmony === 'mono' ? [14, 34, 52, 72, 92] : [16, 48, 62, 56, 93];

    state.swatches = state.swatches.map((sw, idx) => {
      if (sw.locked) return sw;
      const s = state.harmony === 'mono' ? Math.max(25, sat - idx * 10) : idx === 0 || idx === 4 ? 14 + Math.random() * 20 : sat;
      const l = lights[idx] + (state.harmony === 'mono' ? 0 : Math.floor(Math.random() * 10 - 5));
      return {
        hex: hslToHex(hues[idx], s, Math.max(8, Math.min(95, l))),
        locked: false,
      };
    });

    render();
  }

  function autoFixContrast() {
    const bgLum = relativeLuminance(state.bg);
    const { r, g, b } = hexToRgb(state.fg);
    const stepTowardDark = bgLum > 0.25;
    let best = state.fg;

    for (let t = 0; t <= 100; t += 2) {
      const k = t / 100;
      const candidate = stepTowardDark
        ? rgbToHex(r * (1 - k), g * (1 - k), b * (1 - k))
        : rgbToHex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k);
      if (getContrastRatio(candidate, state.bg) >= 4.55) {
        best = candidate;
        break;
      }
    }

    state.fg = best;
    render();
    showToast(`Adjusted foreground to ${best} (≥ 4.5:1 AA)`, 'ok');
  }

  function generateCssOutput() {
    const vars = state.swatches.map((s, i) => `  --palette-${i + 1}: ${s.hex};`).join('\n');
    const ratio = getContrastRatio(state.fg, state.bg).toFixed(2);
    return `:root {\n${vars}\n  --pair-fg: ${state.fg};\n  --pair-bg: ${state.bg}; /* Contrast ${ratio}:1 */\n}`;
  }

  function render() {
    const ratio = getContrastRatio(state.fg, state.bg);
    const ratioStr = ratio.toFixed(2);

    const checks = [
      { label: 'AA Normal', req: 4.5, pass: ratio >= 4.5 },
      { label: 'AA Large', req: 3.0, pass: ratio >= 3.0 },
      { label: 'AAA Normal', req: 7.0, pass: ratio >= 7.0 },
      { label: 'AAA Large', req: 4.5, pass: ratio >= 4.5 },
      { label: 'UI / Border', req: 3.0, pass: ratio >= 3.0 },
    ];

    section.innerHTML = `
      <div class="tool-banner">
        <div class="tool-banner-left">
          <div class="tool-index-badge" style="background:var(--mint);">04</div>
          <div>
            <h2 class="tool-title">Palette &amp; WCAG Contrast Studio</h2>
            <p class="tool-desc">Generate harmonious 5-color palettes (press <kbd class="kbd-cap">Space</kbd> or lock swatches) &amp; verify AA/AAA contrast.</p>
          </div>
        </div>
        <div class="tool-banner-actions">
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--yellow" data-pal-gen>⚡ Generate (Space)</button>
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-pal-copy-css>Copy CSS</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-pal-copy-json>Copy JSON</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-pal-stash>★ Stash</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-pal-reset>Reset</button>
        </div>
      </div>

      <div class="tool-body">
        <div class="tool-stage-col">
          <div class="tool-stage-toolbar">
            <span class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">HARMONY RULE</span>
            <div class="segmented-group">
              ${[
                ['curated', 'Curated'],
                ['analogous', 'Analogous'],
                ['complementary', 'Complementary'],
                ['triadic', 'Triadic'],
                ['split', 'Split'],
                ['mono', 'Mono'],
              ]
                .map(
                  ([id, label]) =>
                    `<button type="button" class="seg-btn ${state.harmony === id ? 'is-active' : ''}" data-harmony="${id}">${label}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="tool-stage dot-surface" style="flex-direction:column;gap:1.25rem;align-items:stretch;">
            <div class="palette-swatches-grid">
              ${state.swatches
                .map((sw, idx) => {
                  const ink = idealInk(sw.hex);
                  return `
                <div class="palette-swatch-card">
                  <div class="palette-swatch-color" style="background:${sw.hex};color:${ink};">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span class="font-mono" style="font-size:0.7rem;font-weight:700;">0${idx + 1}</span>
                      <button
                        type="button"
                        class="seg-btn"
                        data-lock="${idx}"
                        style="padding:0.18rem 0.42rem;font-size:0.72rem;background:${sw.locked ? '#1a1a1a' : 'rgba(255,255,255,0.85)'};color:${sw.locked ? '#ffd84d' : '#1a1a1a'};border-color:#1a1a1a;"
                        title="${sw.locked ? 'Unlock swatch' : 'Lock swatch'}"
                      >${sw.locked ? '🔒' : '🔓'}</button>
                    </div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.25rem;">
                      <button type="button" data-copy-hex="${sw.hex}" class="font-mono" style="background:none;border:none;color:inherit;font-size:0.82rem;font-weight:700;padding:0;">${sw.hex.toUpperCase()}</button>
                      <input type="color" value="${sw.hex}" data-swatch-pick="${idx}" style="width:24px;height:22px;padding:0;border:1.5px solid ${ink};border-radius:5px;background:transparent;" aria-label="Edit swatch ${idx + 1}" />
                    </div>
                  </div>
                  <div class="palette-swatch-meta">
                    <div style="display:flex;gap:0.3rem;">
                      <button type="button" class="seg-btn" style="flex:1;padding:0.22rem 0.35rem;font-size:0.7rem;" data-set-fg="${sw.hex}">Set FG</button>
                      <button type="button" class="seg-btn" style="flex:1;padding:0.22rem 0.35rem;font-size:0.7rem;" data-set-bg="${sw.hex}">Set BG</button>
                    </div>
                  </div>
                </div>
              `;
                })
                .join('')}
            </div>

            <!-- Live WCAG Contrast Specimen -->
            <div style="border:2px solid var(--fg);border-radius:14px;padding:1.15rem;background:${state.bg};color:${state.fg};box-shadow:4px 4px 0 var(--fg);">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:0.55rem;">
                <span class="font-mono" style="font-size:0.72rem;font-weight:700;padding:0.2rem 0.5rem;border:1.5px solid ${state.fg};border-radius:6px;">CONTRAST SPECIMEN · ${ratioStr}:1</span>
                <span class="font-mono" style="font-size:0.72rem;opacity:0.9;">FG ${state.fg.toUpperCase()} / BG ${state.bg.toUpperCase()}</span>
              </div>
              <div class="font-heading" style="font-size:1.55rem;font-weight:700;line-height:1.15;margin-bottom:0.35rem;">
                Accessible contrast makes bold UI readable.
              </div>
              <p style="margin:0 0 0.75rem;font-size:0.9rem;line-height:1.5;">
                Body copy (15px regular) requires at least 4.5:1 for WCAG AA and 7.0:1 for AAA. Large headings (≥ 18.6px bold) require 3.0:1.
              </p>
              <div style="display:inline-flex;align-items:center;gap:0.5rem;padding:0.35rem 0.75rem;border:2px solid ${state.fg};border-radius:8px;font-weight:700;font-size:0.8rem;">
                Interactive Component Border (3:1+)
              </div>
            </div>
          </div>

          <div class="tool-code-panel">
            <div class="tool-code-head">
              <span class="tool-code-label">CSS Custom Properties</span>
              <button type="button" class="seg-btn" data-pal-copy-inline>Copy</button>
            </div>
            <pre class="tool-code-pre" data-pal-code></pre>
          </div>
        </div>

        <div class="tool-controls-col">
          <div style="display:flex;align-items:baseline;justify-content:space-between;padding-bottom:0.6rem;border-bottom:1.5px solid var(--line);">
            <div>
              <div class="font-mono" style="font-size:0.72rem;color:var(--fg-3);text-transform:uppercase;">WCAG 2.1 Contrast Ratio</div>
              <div class="font-heading" style="font-size:2.4rem;font-weight:700;line-height:1;">${ratioStr} <span style="font-size:1.1rem;color:var(--fg-3);">: 1</span></div>
            </div>
            <span class="plinth-pill ${ratio >= 4.5 ? 'is-active' : ''}" style="${ratio >= 4.5 ? 'background:var(--ok);color:#fff;' : 'background:var(--bad);color:#fff;'}">
              ${ratio >= 7 ? 'AAA PASS' : ratio >= 4.5 ? 'AA PASS' : ratio >= 3 ? 'AA LARGE ONLY' : 'FAIL'}
            </span>
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Foreground (Text)</span></div>
              <div class="color-field">
                <input type="color" value="${state.fg}" data-pair-color="fg" />
                <input type="text" class="plinth-input font-mono" value="${state.fg}" data-pair-hex="fg" />
              </div>
            </div>
            <div class="control-group">
              <div class="control-label-row"><span>Background</span></div>
              <div class="color-field">
                <input type="color" value="${state.bg}" data-pair-color="bg" />
                <input type="text" class="plinth-input font-mono" value="${state.bg}" data-pair-hex="bg" />
              </div>
            </div>
          </div>

          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button type="button" class="plinth-btn plinth-btn--sm" data-swap-pair>⇄ Swap FG / BG</button>
            <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-autofix-aa>✦ Auto-Fix to AA (4.5:1)</button>
          </div>

          <div class="control-group">
            <div class="control-label-row"><span>Compliance Matrix</span></div>
            <div class="wcag-badges-grid">
              ${checks
                .map(
                  (c) => `
                <div class="wcag-badge ${c.pass ? 'is-pass' : 'is-fail'}">
                  <span>${c.label}</span>
                  <span>${c.pass ? '✓ PASS' : '✕ FAIL'}</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div style="margin-top:auto;padding:0.75rem;border:1.5px dashed var(--line-2);border-radius:10px;background:var(--solid-2);font-size:0.78rem;color:var(--fg-2);">
            <strong>Tip:</strong> Click any swatch's <strong>Set FG</strong> or <strong>Set BG</strong> button to test palette pairs immediately, or press <kbd class="kbd-cap">Space</kbd> anywhere outside inputs to roll unlocked swatches.
          </div>
        </div>
      </div>

      <div class="tool-status-bar">
        <span>Harmony: ${state.harmony} · ${state.swatches.filter((s) => s.locked).length}/5 locked</span>
        <span>WCAG 2.1 ratio ${ratioStr}:1 (${state.fg.toUpperCase()} on ${state.bg.toUpperCase()})</span>
      </div>
    `;

    section.querySelector('[data-pal-code]').textContent = generateCssOutput();
    bindEvents();
  }

  function bindEvents() {
    section.querySelector('[data-pal-gen]')?.addEventListener('click', generateHarmonyPalette);

    section.querySelectorAll('[data-harmony]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.harmony = btn.getAttribute('data-harmony');
        generateHarmonyPalette();
      });
    });

    section.querySelectorAll('[data-lock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-lock'));
        state.swatches[idx].locked = !state.swatches[idx].locked;
        render();
      });
    });

    section.querySelectorAll('[data-copy-hex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        copyWithToast(btn.getAttribute('data-copy-hex').toUpperCase(), 'Hex color');
      });
    });

    section.querySelectorAll('[data-swatch-pick]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-swatch-pick'));
        state.swatches[idx].hex = el.value;
        render();
      });
    });

    section.querySelectorAll('[data-set-fg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.fg = btn.getAttribute('data-set-fg');
        render();
      });
    });

    section.querySelectorAll('[data-set-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bg = btn.getAttribute('data-set-bg');
        render();
      });
    });

    section.querySelectorAll('[data-pair-color]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.getAttribute('data-pair-color')] = el.value;
        render();
      });
    });

    section.querySelectorAll('[data-pair-hex]').forEach((el) => {
      el.addEventListener('change', () => {
        const key = el.getAttribute('data-pair-hex');
        if (/^#[0-9a-fA-F]{6}$/.test(el.value.trim())) {
          state[key] = el.value.trim();
          render();
        }
      });
    });

    section.querySelector('[data-swap-pair]')?.addEventListener('click', () => {
      [state.fg, state.bg] = [state.bg, state.fg];
      render();
    });

    section.querySelector('[data-autofix-aa]')?.addEventListener('click', autoFixContrast);

    const copyCss = () => copyWithToast(generateCssOutput(), 'Palette CSS');
    section.querySelector('[data-pal-copy-css]')?.addEventListener('click', copyCss);
    section.querySelector('[data-pal-copy-inline]')?.addEventListener('click', copyCss);

    section.querySelector('[data-pal-copy-json]')?.addEventListener('click', () => {
      const json = JSON.stringify(
        {
          harmony: state.harmony,
          colors: state.swatches.map((s) => s.hex),
          contrastPair: {
            fg: state.fg,
            bg: state.bg,
            ratio: Number(getContrastRatio(state.fg, state.bg).toFixed(2)),
          },
        },
        null,
        2
      );
      copyWithToast(json, 'Palette JSON');
    });

    section.querySelector('[data-pal-stash]')?.addEventListener('click', () => {
      saveToStash({
        toolId: 'palette',
        toolLabel: 'Palette & WCAG',
        title: `${state.harmony} Palette (${getContrastRatio(state.fg, state.bg).toFixed(1)}:1)`,
        summary: state.swatches.map((s) => s.hex.toUpperCase()).join(' · '),
        swatch: state.bg,
        payload: structuredClone(state),
        code: generateCssOutput(),
      });
    });

    section.querySelector('[data-pal-reset]')?.addEventListener('click', () => {
      state = structuredClone(DEFAULT_STATE);
      render();
      showToast('Reset Palette & Contrast Studio', 'info');
    });
  }

  // Spacebar shortcut when Palette section is visible & user is not typing
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
    if (section.classList.contains('is-hidden')) return;
    e.preventDefault();
    generateHarmonyPalette();
    showToast('Rolled unlocked palette swatches', 'info', 1600);
  });

  render();

  return {
    id: 'palette',
    element: section,
    category: 'color',
    loadState(payload) {
      state = { ...structuredClone(DEFAULT_STATE), ...structuredClone(payload) };
      render();
    },
  };
}
