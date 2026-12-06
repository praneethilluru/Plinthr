import { copyWithToast, showToast } from '../components/Toast.js';
import { saveToStash } from '../components/StashDrawer.js';

const PRESETS = [
  {
    name: 'Backbencher Hard',
    state: {
      mode: 'brutal',
      offsetX: 6,
      offsetY: 6,
      blur: 0,
      spread: 0,
      borderWidth: 3,
      radius: 14,
      cardBg: '#ffffff',
      borderColor: '#1a1a1a',
      stageBg: '#f4f4f4',
      clayDepth: 40,
      tactileHover: true,
    },
  },
  {
    name: 'Acid Sticker',
    state: {
      mode: 'brutal',
      offsetX: 8,
      offsetY: 8,
      blur: 0,
      spread: 0,
      borderWidth: 3,
      radius: 18,
      cardBg: '#ffd84d',
      borderColor: '#1a1a1a',
      stageBg: '#ebebeb',
      clayDepth: 35,
      tactileHover: true,
    },
  },
  {
    name: 'Clay Pillow',
    state: {
      mode: 'clay',
      offsetX: 12,
      offsetY: 16,
      blur: 32,
      spread: -4,
      borderWidth: 0,
      radius: 28,
      cardBg: '#8b3dff',
      borderColor: '#1a1a1a',
      stageBg: '#ece7ff',
      clayDepth: 55,
      tactileHover: true,
    },
  },
  {
    name: 'Keycap Bevel',
    state: {
      mode: 'clay',
      offsetX: 0,
      offsetY: 8,
      blur: 16,
      spread: -2,
      borderWidth: 2,
      radius: 12,
      cardBg: '#ffffff',
      borderColor: '#1a1a1a',
      stageBg: '#e9ecf5',
      clayDepth: 45,
      tactileHover: true,
    },
  },
  {
    name: 'Double Stack',
    state: {
      mode: 'layered',
      offsetX: 6,
      offsetY: 6,
      blur: 0,
      spread: 0,
      borderWidth: 2,
      radius: 12,
      cardBg: '#0038ff',
      borderColor: '#1a1a1a',
      stageBg: '#f4f4f4',
      clayDepth: 40,
      tactileHover: true,
    },
  },
];

const DEFAULT_STATE = { ...PRESETS[1].state };

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function getLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function createShadowBuilder() {
  const section = document.createElement('section');
  section.className = 'tool-section';
  section.id = 'tool-shadow';
  section.dataset.category = 'surfaces';

  let state = { ...DEFAULT_STATE };

  function computeShadowValue() {
    if (state.mode === 'brutal') {
      return `${state.offsetX}px ${state.offsetY}px ${state.blur}px ${state.spread}px ${state.borderColor}`;
    }
    if (state.mode === 'clay') {
      const { r, g, b } = hexToRgb(state.borderColor);
      const outerAlpha = (0.18 + (state.clayDepth / 100) * 0.2).toFixed(2);
      const insetDark = Math.round(6 + (state.clayDepth / 100) * 14);
      const insetLight = Math.round(4 + (state.clayDepth / 100) * 10);
      return [
        `${state.offsetX}px ${state.offsetY}px ${state.blur}px ${state.spread}px rgba(${r}, ${g}, ${b}, ${outerAlpha})`,
        `inset -${insetDark}px -${insetDark}px ${insetDark * 2}px rgba(0, 0, 0, 0.22)`,
        `inset ${insetLight}px ${insetLight}px ${insetLight * 2}px rgba(255, 255, 255, 0.52)`,
      ].join(',\n    ');
    }
    // layered
    const x1 = state.offsetX;
    const y1 = state.offsetY;
    const x2 = x1 * 2;
    const y2 = y1 * 2;
    return [
      `${x1}px ${y1}px 0 0 ${state.borderColor}`,
      `${x2}px ${y2}px 0 0 #0038ff`,
    ].join(',\n    ');
  }

  function generateCss() {
    const shadow = computeShadowValue();
    const ink = getLuminance(state.cardBg) > 0.55 ? '#1a1a1a' : '#ffffff';
    const borderRule = state.borderWidth > 0 ? `${state.borderWidth}px solid ${state.borderColor}` : 'none';

    let css = `.plinth-surface {
  background: ${state.cardBg};
  color: ${ink};
  border: ${borderRule};
  border-radius: ${state.radius}px;
  box-shadow: ${shadow};`;

    if (state.tactileHover) {
      css += `
  transition: transform 0.14s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.14s ease;
}
.plinth-surface:hover {
  transform: translate(-2px, -2px);
}
.plinth-surface:active {
  transform: translate(3px, 3px);
  box-shadow: 1px 1px 0 ${state.borderColor};
}`;
    } else {
      css += `\n}`;
    }

    return css;
  }

  function applyStagePreview() {
    const card = section.querySelector('[data-shadow-card]');
    const stage = section.querySelector('[data-shadow-stage]');
    if (!card || !stage) return;

    const shadow = computeShadowValue().replace(/\n\s+/g, ' ');
    const ink = getLuminance(state.cardBg) > 0.55 ? '#1a1a1a' : '#ffffff';

    stage.style.background = state.stageBg;
    card.style.background = state.cardBg;
    card.style.color = ink;
    card.style.border = state.borderWidth > 0 ? `${state.borderWidth}px solid ${state.borderColor}` : 'none';
    card.style.borderRadius = `${state.radius}px`;
    card.style.boxShadow = shadow;

    // Update interactive hover/active style tag
    let styleTag = section.querySelector('#shadow-live-rules');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'shadow-live-rules';
      section.appendChild(styleTag);
    }
    styleTag.textContent = state.tactileHover
      ? `
        #tool-shadow [data-shadow-card] { transition: transform 0.14s cubic-bezier(0.22,1,0.36,1), box-shadow 0.14s ease; cursor: pointer; }
        #tool-shadow [data-shadow-card]:hover { transform: translate(-2px, -2px); }
        #tool-shadow [data-shadow-card]:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 ${state.borderColor} !important; }
      `
      : `#tool-shadow [data-shadow-card] { cursor: default; transform: none; }`;

    section.querySelector('[data-shadow-code]').textContent = generateCss();
    const mapVals = {
      offsetX: `${state.offsetX}px`,
      offsetY: `${state.offsetY}px`,
      blur: `${state.blur}px`,
      spread: `${state.spread}px`,
      borderWidth: `${state.borderWidth}px`,
      radius: `${state.radius}px`,
      clayDepth: `${state.clayDepth}%`,
    };
    Object.entries(mapVals).forEach(([k, v]) => {
      const el = section.querySelector(`[data-val="${k}"]`);
      if (el) el.textContent = v;
    });
  }

  function render() {
    section.innerHTML = `
      <div class="tool-banner">
        <div class="tool-banner-left">
          <div class="tool-index-badge" style="background:var(--accent);">02</div>
          <div>
            <h2 class="tool-title">Neo-Brutal &amp; Clay Shadow Builder</h2>
            <p class="tool-desc">Craft hard offset borders, claymorphism inner bevels, or multi-layer stacks with press physics.</p>
          </div>
        </div>
        <div class="tool-banner-actions">
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-shadow-copy>Copy CSS</button>
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--yellow" data-shadow-stash>★ Stash</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-shadow-reset>Reset</button>
        </div>
      </div>

      <div class="tool-body">
        <div class="tool-stage-col">
          <div class="tool-stage-toolbar">
            <span class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">PRESETS</span>
            <div class="preset-strip">
              ${PRESETS.map(
                (p, idx) => `<button type="button" class="seg-btn" data-shadow-preset="${idx}">${p.name}</button>`
              ).join('')}
            </div>
          </div>

          <div class="tool-stage" data-shadow-stage style="background:${state.stageBg};">
            <div data-shadow-card style="width:240px;padding:1.4rem 1.25rem;text-align:center;">
              <div class="font-mono" style="font-size:0.7rem;letter-spacing:0.12em;opacity:0.8;margin-bottom:0.35rem;">INTERACTIVE CARD</div>
              <div class="font-heading" style="font-size:1.35rem;font-weight:700;margin-bottom:0.35rem;">Hover &amp; Press Me</div>
              <div style="font-size:0.8rem;opacity:0.85;">${state.mode.toUpperCase()} · ${state.radius}px radius</div>
            </div>
          </div>

          <div class="tool-code-panel">
            <div class="tool-code-head">
              <span class="tool-code-label">Generated CSS</span>
              <button type="button" class="seg-btn" data-shadow-copy-inline>Copy</button>
            </div>
            <pre class="tool-code-pre" data-shadow-code></pre>
          </div>
        </div>

        <div class="tool-controls-col">
          <div class="control-group">
            <div class="control-label-row"><span>Shadow Style</span></div>
            <div class="segmented-group">
              <button type="button" class="seg-btn ${state.mode === 'brutal' ? 'is-active' : ''}" data-mode="brutal">Neo-Brutal</button>
              <button type="button" class="seg-btn ${state.mode === 'clay' ? 'is-active' : ''}" data-mode="clay">Clay / 3D</button>
              <button type="button" class="seg-btn ${state.mode === 'layered' ? 'is-active' : ''}" data-mode="layered">Double Stack</button>
            </div>
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Offset X</span><span class="control-val" data-val="offsetX">${state.offsetX}px</span></div>
              <input type="range" min="-32" max="32" value="${state.offsetX}" data-input="offsetX" />
            </div>
            <div class="control-group">
              <div class="control-label-row"><span>Offset Y</span><span class="control-val" data-val="offsetY">${state.offsetY}px</span></div>
              <input type="range" min="-32" max="32" value="${state.offsetY}" data-input="offsetY" />
            </div>
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Blur</span><span class="control-val" data-val="blur">${state.blur}px</span></div>
              <input type="range" min="0" max="64" value="${state.blur}" data-input="blur" />
            </div>
            <div class="control-group">
              <div class="control-label-row"><span>Spread</span><span class="control-val" data-val="spread">${state.spread}px</span></div>
              <input type="range" min="-16" max="32" value="${state.spread}" data-input="spread" />
            </div>
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Border Width</span><span class="control-val" data-val="borderWidth">${state.borderWidth}px</span></div>
              <input type="range" min="0" max="10" value="${state.borderWidth}" data-input="borderWidth" />
            </div>
            <div class="control-group">
              <div class="control-label-row"><span>Corner Radius</span><span class="control-val" data-val="radius">${state.radius}px</span></div>
              <input type="range" min="0" max="48" value="${state.radius}" data-input="radius" />
            </div>
          </div>

          ${
            state.mode === 'clay'
              ? `<div class="control-group">
                  <div class="control-label-row"><span>Clay Inner Depth</span><span class="control-val" data-val="clayDepth">${state.clayDepth}%</span></div>
                  <input type="range" min="10" max="90" value="${state.clayDepth}" data-input="clayDepth" />
                </div>`
              : ''
          }

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Card Surface</span></div>
              <div class="color-field">
                <input type="color" value="${state.cardBg}" data-color="cardBg" />
                <input type="text" class="plinth-input font-mono" value="${state.cardBg}" data-hex="cardBg" />
              </div>
            </div>
            <div class="control-group">
              <div class="control-label-row"><span>Border &amp; Shadow</span></div>
              <div class="color-field">
                <input type="color" value="${state.borderColor}" data-color="borderColor" />
                <input type="text" class="plinth-input font-mono" value="${state.borderColor}" data-hex="borderColor" />
              </div>
            </div>
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Stage Backdrop</span></div>
              <div class="color-field">
                <input type="color" value="${state.stageBg}" data-color="stageBg" />
                <input type="text" class="plinth-input font-mono" value="${state.stageBg}" data-hex="stageBg" />
              </div>
            </div>
            <div class="control-group" style="justify-content:flex-end;">
              <label class="toggle-check">
                <input type="checkbox" ${state.tactileHover ? 'checked' : ''} data-check="tactileHover" />
                <span>Tactile Hover/Press CSS</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div class="tool-status-bar">
        <span>Mode: ${state.mode} · border ${state.borderWidth}px · radius ${state.radius}px</span>
        <span>Click the specimen card to test press physics</span>
      </div>
    `;

    applyStagePreview();
    bindEvents();
  }

  function bindEvents() {
    section.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.getAttribute('data-mode');
        if (state.mode === 'clay' && state.blur === 0) {
          state.blur = 28;
          state.offsetY = 12;
          state.borderWidth = 0;
        } else if (state.mode === 'brutal') {
          state.blur = 0;
          state.spread = 0;
          if (state.borderWidth === 0) state.borderWidth = 3;
        }
        render();
      });
    });

    section.querySelectorAll('[data-shadow-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-shadow-preset'));
        state = { ...PRESETS[idx].state };
        render();
        showToast(`Applied "${PRESETS[idx].name}" preset`, 'info');
      });
    });

    section.querySelectorAll('[data-input]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.getAttribute('data-input')] = Number(el.value);
        applyStagePreview();
      });
    });

    section.querySelectorAll('[data-color]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.getAttribute('data-color');
        state[key] = el.value;
        const hex = section.querySelector(`[data-hex="${key}"]`);
        if (hex) hex.value = el.value;
        applyStagePreview();
      });
    });

    section.querySelectorAll('[data-hex]').forEach((el) => {
      el.addEventListener('change', () => {
        const key = el.getAttribute('data-hex');
        if (/^#[0-9a-fA-F]{6}$/.test(el.value.trim())) {
          state[key] = el.value.trim();
          const color = section.querySelector(`[data-color="${key}"]`);
          if (color) color.value = state[key];
          applyStagePreview();
        }
      });
    });

    section.querySelector('[data-check="tactileHover"]')?.addEventListener('change', (e) => {
      state.tactileHover = e.target.checked;
      applyStagePreview();
    });

    const copyFn = () => copyWithToast(generateCss(), 'Shadow CSS');
    section.querySelector('[data-shadow-copy]')?.addEventListener('click', copyFn);
    section.querySelector('[data-shadow-copy-inline]')?.addEventListener('click', copyFn);

    section.querySelector('[data-shadow-stash]')?.addEventListener('click', () => {
      saveToStash({
        toolId: 'shadow',
        toolLabel: 'Shadow & Border',
        title: `${state.mode.toUpperCase()} Shadow (${state.offsetX}/${state.offsetY}px)`,
        summary: `Border ${state.borderWidth}px · Radius ${state.radius}px`,
        swatch: state.cardBg,
        payload: { ...state },
        code: generateCss(),
      });
    });

    section.querySelector('[data-shadow-reset]')?.addEventListener('click', () => {
      state = { ...DEFAULT_STATE };
      render();
      showToast('Reset Shadow Builder', 'info');
    });
  }

  render();

  return {
    id: 'shadow',
    element: section,
    category: 'surfaces',
    loadState(payload) {
      state = { ...DEFAULT_STATE, ...payload };
      render();
    },
  };
}
