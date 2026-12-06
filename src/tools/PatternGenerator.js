import { copyWithToast, downloadBlob, showToast } from '../components/Toast.js';
import { saveToStash } from '../components/StashDrawer.js';

const PRESETS = [
  {
    name: 'Blueprint Dots',
    state: { type: 'dots', size: 24, weight: 3, rotation: 0, opacity: 85, ink: '#0038ff', bg: '#f4f4f4' },
  },
  {
    name: 'Hazard Stripes',
    state: { type: 'diagonal', size: 28, weight: 12, rotation: 45, opacity: 100, ink: '#1a1a1a', bg: '#ffd84d' },
  },
  {
    name: 'Graph Paper',
    state: { type: 'grid', size: 32, weight: 1.5, rotation: 0, opacity: 35, ink: '#1a1a1a', bg: '#ffffff' },
  },
  {
    name: 'Swiss Crosses',
    state: { type: 'crosses', size: 36, weight: 3, rotation: 0, opacity: 90, ink: '#ff4d8d', bg: '#fff8fb' },
  },
  {
    name: 'Acid Checker',
    state: { type: 'checker', size: 40, weight: 4, rotation: 0, opacity: 100, ink: '#1a1a1a', bg: '#d9ff4d' },
  },
];

const DEFAULT_STATE = { ...PRESETS[0].state };

export function createPatternGenerator() {
  const section = document.createElement('section');
  section.className = 'tool-section';
  section.id = 'tool-pattern';
  section.dataset.category = 'shapes';

  let state = { ...DEFAULT_STATE };

  function buildTileSvg() {
    const s = state.size;
    const w = state.weight;
    const op = (state.opacity / 100).toFixed(2);
    const ink = state.ink;
    let body = '';

    if (state.type === 'dots') {
      const half = s / 2;
      body = `<circle cx="${half}" cy="${half}" r="${Math.max(1, w)}" fill="${ink}" fill-opacity="${op}" />`;
    } else if (state.type === 'stripes') {
      body = `<rect x="0" y="0" width="${Math.min(s, w)}" height="${s}" fill="${ink}" fill-opacity="${op}" />`;
    } else if (state.type === 'diagonal') {
      body = `<path d="M-4,4 l8,-8 M0,${s} L${s},0 M${s - 4},${s + 4} l8,-8" stroke="${ink}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="square" />`;
    } else if (state.type === 'crosses') {
      const c = s / 2;
      const arm = Math.max(3, s * 0.22);
      body = `<path d="M${c - arm},${c} H${c + arm} M${c},${c - arm} V${c + arm}" stroke="${ink}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="square" />`;
    } else if (state.type === 'grid') {
      body = `<path d="M ${s} 0 L 0 0 0 ${s}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-opacity="${op}" />`;
    } else if (state.type === 'checker') {
      const h = s / 2;
      body = `<rect width="${h}" height="${h}" fill="${ink}" fill-opacity="${op}" /><rect x="${h}" y="${h}" width="${h}" height="${h}" fill="${ink}" fill-opacity="${op}" />`;
    } else {
      // zigzag
      const h = s / 2;
      body = `<polyline points="0,${h} ${h},2 ${s},${h}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="square" stroke-linejoin="miter" />`;
    }

    const transformAttr =
      state.rotation !== 0 && state.type !== 'diagonal'
        ? `<g transform="rotate(${state.rotation} ${s / 2} ${s / 2})">${body}</g>`
        : body;

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">${transformAttr}</svg>`;
  }

  function buildDataUri() {
    const svg = buildTileSvg().replace(/"/g, "'");
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  function generateCss() {
    return `.plinth-pattern {
  background-color: ${state.bg};
  background-image: ${buildDataUri()};
  background-size: ${state.size}px ${state.size}px;
}`;
  }

  function updateStageOnly() {
    const stage = section.querySelector('[data-pat-stage]');
    const tilePreview = section.querySelector('[data-pat-tile]');
    const codeEl = section.querySelector('[data-pat-code]');

    if (stage) {
      stage.style.backgroundColor = state.bg;
      stage.style.backgroundImage = buildDataUri();
      stage.style.backgroundSize = `${state.size}px ${state.size}px`;
    }
    if (tilePreview) {
      tilePreview.style.backgroundColor = state.bg;
      tilePreview.innerHTML = buildTileSvg();
    }
    if (codeEl) {
      codeEl.textContent = generateCss();
    }

    const vals = {
      size: `${state.size}px`,
      weight: `${state.weight}px`,
      rotation: `${state.rotation}°`,
      opacity: `${state.opacity}%`,
    };
    Object.entries(vals).forEach(([k, v]) => {
      const el = section.querySelector(`[data-val="${k}"]`);
      if (el) el.textContent = v;
    });
  }

  function render() {
    section.innerHTML = `
      <div class="tool-banner">
        <div class="tool-banner-left">
          <div class="tool-index-badge" style="background:var(--purple);">05</div>
          <div>
            <h2 class="tool-title">SVG Pattern Generator</h2>
            <p class="tool-desc">Tileable dots, stripes, crosses, grids &amp; checkerboards compiled to inline data-URI CSS.</p>
          </div>
        </div>
        <div class="tool-banner-actions">
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-pat-copy>Copy CSS</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-pat-copy-svg>Copy Tile SVG</button>
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--yellow" data-pat-dl-svg>↓ .SVG</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-pat-stash>★ Stash</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-pat-reset>Reset</button>
        </div>
      </div>

      <div class="tool-body">
        <div class="tool-stage-col">
          <div class="tool-stage-toolbar">
            <span class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">PRESETS</span>
            <div class="preset-strip">
              ${PRESETS.map((p, i) => `<button type="button" class="seg-btn" data-pat-preset="${i}">${p.name}</button>`).join('')}
            </div>
          </div>

          <div class="tool-stage" data-pat-stage style="min-height:280px;">
            <div style="display:flex;align-items:center;gap:0.75rem;padding:0.75rem 1rem;background:var(--solid);border:2px solid var(--fg);border-radius:12px;box-shadow:4px 4px 0 var(--fg);">
              <div data-pat-tile style="width:42px;height:42px;border:1.5px solid var(--fg);border-radius:7px;display:flex;align-items:center;justify-content:center;overflow:hidden;"></div>
              <div>
                <div class="font-mono" style="font-size:0.7rem;font-weight:700;">TILE SPECIMEN</div>
                <div class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">${state.size}×${state.size}px · ${state.type}</div>
              </div>
            </div>
          </div>

          <div class="tool-code-panel">
            <div class="tool-code-head">
              <span class="tool-code-label">Inline Data-URI CSS</span>
              <button type="button" class="seg-btn" data-pat-copy-inline>Copy</button>
            </div>
            <pre class="tool-code-pre" data-pat-code></pre>
          </div>
        </div>

        <div class="tool-controls-col">
          <div class="control-group">
            <div class="control-label-row"><span>Pattern Geometry</span></div>
            <div class="segmented-group">
              ${[
                ['dots', 'Dot Grid'],
                ['stripes', 'Stripes'],
                ['diagonal', 'Diagonal'],
                ['crosses', 'Crosses (+)'],
                ['grid', 'Grid'],
                ['checker', 'Checker'],
                ['zigzag', 'Zigzag'],
              ]
                .map(
                  ([id, label]) =>
                    `<button type="button" class="seg-btn ${state.type === id ? 'is-active' : ''}" data-pat-type="${id}">${label}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Tile Size</span><span class="control-val" data-val="size">${state.size}px</span></div>
              <input type="range" min="12" max="96" value="${state.size}" data-input="size" />
            </div>
            <div class="control-group">
              <div class="control-label-row"><span>Shape / Stroke</span><span class="control-val" data-val="weight">${state.weight}px</span></div>
              <input type="range" min="1" max="24" step="0.5" value="${state.weight}" data-float="weight" />
            </div>
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Tile Rotation</span><span class="control-val" data-val="rotation">${state.rotation}°</span></div>
              <input type="range" min="0" max="180" value="${state.rotation}" data-input="rotation" />
            </div>
            <div class="control-group">
              <div class="control-label-row"><span>Ink Opacity</span><span class="control-val" data-val="opacity">${state.opacity}%</span></div>
              <input type="range" min="10" max="100" value="${state.opacity}" data-input="opacity" />
            </div>
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Pattern Ink</span></div>
              <div class="color-field">
                <input type="color" value="${state.ink}" data-color="ink" />
                <input type="text" class="plinth-input font-mono" value="${state.ink}" data-hex="ink" />
              </div>
            </div>
            <div class="control-group">
              <div class="control-label-row"><span>Canvas Fill</span></div>
              <div class="color-field">
                <input type="color" value="${state.bg}" data-color="bg" />
                <input type="text" class="plinth-input font-mono" value="${state.bg}" data-hex="bg" />
              </div>
            </div>
          </div>

          <div>
            <button type="button" class="plinth-btn plinth-btn--sm" data-pat-swap>⇄ Swap Ink &amp; Fill</button>
          </div>
        </div>
      </div>

      <div class="tool-status-bar">
        <span>Pattern: ${state.type} · ${state.size}×${state.size}px repeating SVG</span>
        <span>Zero HTTP requests · pure CSS data-URI</span>
      </div>
    `;

    updateStageOnly();
    bindEvents();
  }

  function bindEvents() {
    section.querySelectorAll('[data-pat-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.type = btn.getAttribute('data-pat-type');
        render();
      });
    });

    section.querySelectorAll('[data-pat-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = PRESETS[Number(btn.getAttribute('data-pat-preset'))];
        state = { ...p.state };
        render();
        showToast(`Applied "${p.name}" pattern`, 'info');
      });
    });

    section.querySelectorAll('[data-input]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.getAttribute('data-input')] = Number(el.value);
        updateStageOnly();
      });
    });

    section.querySelectorAll('[data-float]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.getAttribute('data-float')] = parseFloat(el.value);
        updateStageOnly();
      });
    });

    section.querySelectorAll('[data-color]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.getAttribute('data-color');
        state[key] = el.value;
        const hex = section.querySelector(`[data-hex="${key}"]`);
        if (hex) hex.value = el.value;
        updateStageOnly();
      });
    });

    section.querySelectorAll('[data-hex]').forEach((el) => {
      el.addEventListener('change', () => {
        const key = el.getAttribute('data-hex');
        if (/^#[0-9a-fA-F]{6}$/.test(el.value.trim())) {
          state[key] = el.value.trim();
          const col = section.querySelector(`[data-color="${key}"]`);
          if (col) col.value = state[key];
          updateStageOnly();
        }
      });
    });

    section.querySelector('[data-pat-swap]')?.addEventListener('click', () => {
      [state.ink, state.bg] = [state.bg, state.ink];
      render();
    });

    const copyCss = () => copyWithToast(generateCss(), 'Pattern CSS');
    section.querySelector('[data-pat-copy]')?.addEventListener('click', copyCss);
    section.querySelector('[data-pat-copy-inline]')?.addEventListener('click', copyCss);

    section.querySelector('[data-pat-copy-svg]')?.addEventListener('click', () => {
      copyWithToast(buildTileSvg(), 'Tile SVG');
    });

    section.querySelector('[data-pat-dl-svg]')?.addEventListener('click', () => {
      downloadBlob(buildTileSvg(), `plinthr-pattern-${state.type}.svg`, 'image/svg+xml;charset=utf-8');
    });

    section.querySelector('[data-pat-stash]')?.addEventListener('click', () => {
      saveToStash({
        toolId: 'pattern',
        toolLabel: 'SVG Pattern',
        title: `${state.type} (${state.size}px)`,
        summary: `Ink ${state.ink} on ${state.bg}`,
        swatch: state.ink,
        payload: { ...state },
        code: generateCss(),
      });
    });

    section.querySelector('[data-pat-reset]')?.addEventListener('click', () => {
      state = { ...DEFAULT_STATE };
      render();
      showToast('Reset Pattern Generator', 'info');
    });
  }

  render();

  return {
    id: 'pattern',
    element: section,
    category: 'shapes',
    loadState(payload) {
      state = { ...DEFAULT_STATE, ...payload };
      render();
    },
  };
}
