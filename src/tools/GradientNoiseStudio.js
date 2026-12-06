import { copyWithToast, downloadBlob, showToast } from '../components/Toast.js';
import { saveToStash } from '../components/StashDrawer.js';

const PRESETS = [
  {
    name: 'Cobalt Acid',
    type: 'linear',
    angle: 135,
    stops: [
      { color: '#0038ff', pos: 0 },
      { color: '#8b3dff', pos: 52 },
      { color: '#ffd84d', pos: 100 },
    ],
  },
  {
    name: 'Solar Brutal',
    type: 'radial',
    angle: 45,
    stops: [
      { color: '#ffd84d', pos: 0 },
      { color: '#ff8a00', pos: 55 },
      { color: '#ff4d8d', pos: 100 },
    ],
  },
  {
    name: 'Mint Concrete',
    type: 'linear',
    angle: 120,
    stops: [
      { color: '#00a86b', pos: 0 },
      { color: '#0ea5a5', pos: 50 },
      { color: '#f4f4f4', pos: 100 },
    ],
  },
  {
    name: 'Hyper Conic',
    type: 'conic',
    angle: 90,
    stops: [
      { color: '#0038ff', pos: 0 },
      { color: '#ff4d8d', pos: 35 },
      { color: '#ffd84d', pos: 70 },
      { color: '#0038ff', pos: 100 },
    ],
  },
  {
    name: 'Mono Grain',
    type: 'linear',
    angle: 160,
    stops: [
      { color: '#1a1a1a', pos: 0 },
      { color: '#474747', pos: 55 },
      { color: '#e5e5e5', pos: 100 },
    ],
  },
];

const DEFAULT_STATE = {
  type: 'linear',
  angle: 135,
  centerX: 50,
  centerY: 50,
  stops: [
    { color: '#0038ff', pos: 0 },
    { color: '#ff4d8d', pos: 55 },
    { color: '#ffd84d', pos: 100 },
  ],
  grainEnabled: true,
  grainFreq: 0.85,
  grainOctaves: 3,
  grainOpacity: 28,
  grainBlend: 'overlay',
  exportSize: '1200x800',
};

export function createGradientNoiseStudio() {
  const section = document.createElement('section');
  section.className = 'tool-section';
  section.id = 'tool-gradient';
  section.dataset.category = 'surfaces';

  let state = structuredClone(DEFAULT_STATE);

  function buildGradientCss() {
    const sorted = [...state.stops].sort((a, b) => a.pos - b.pos);
    const stopStr = sorted.map((s) => `${s.color} ${s.pos}%`).join(', ');
    if (state.type === 'linear') {
      return `linear-gradient(${state.angle}deg, ${stopStr})`;
    }
    if (state.type === 'radial') {
      return `radial-gradient(circle at ${state.centerX}% ${state.centerY}%, ${stopStr})`;
    }
    return `conic-gradient(from ${state.angle}deg at ${state.centerX}% ${state.centerY}%, ${stopStr})`;
  }

  function buildNoiseSvgDataUri() {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${state.grainFreq}' numOctaves='${state.grainOctaves}' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${(state.grainOpacity / 100).toFixed(2)}'/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  function generateCss() {
    const grad = buildGradientCss();
    if (!state.grainEnabled || state.grainOpacity === 0) {
      return `.plinth-gradient {\n  background-image: ${grad};\n}`;
    }
    const noiseUri = buildNoiseSvgDataUri();
    return `.plinth-gradient-noise {
  position: relative;
  background-image: ${grad};
}
.plinth-gradient-noise::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: ${noiseUri};
  mix-blend-mode: ${state.grainBlend};
}`;
  }

  function updatePreviewOnly() {
    const grad = buildGradientCss();
    const canvasBox = section.querySelector('[data-grad-stage-box]');
    const noiseLayer = section.querySelector('[data-grad-noise-layer]');
    const turb = section.querySelector('#plinth-turb');
    if (canvasBox) canvasBox.style.backgroundImage = grad;
    if (noiseLayer) {
      noiseLayer.style.display = state.grainEnabled ? 'block' : 'none';
      noiseLayer.style.opacity = String(state.grainOpacity / 100);
      noiseLayer.style.mixBlendMode = state.grainBlend;
    }
    if (turb) {
      turb.setAttribute('baseFrequency', String(state.grainFreq));
      turb.setAttribute('numOctaves', String(state.grainOctaves));
    }

    const codeEl = section.querySelector('[data-grad-code]');
    if (codeEl) codeEl.textContent = generateCss();

    const angleVal = section.querySelector('[data-val="angle"]');
    if (angleVal) angleVal.textContent = `${state.angle}°`;
    const freqVal = section.querySelector('[data-val="grainFreq"]');
    if (freqVal) freqVal.textContent = state.grainFreq.toFixed(2);
    const octVal = section.querySelector('[data-val="grainOctaves"]');
    if (octVal) octVal.textContent = String(state.grainOctaves);
    const opVal = section.querySelector('[data-val="grainOpacity"]');
    if (opVal) opVal.textContent = `${state.grainOpacity}%`;
  }

  function exportPng() {
    const [w, h] = state.exportSize.split('x').map(Number);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const sorted = [...state.stops].sort((a, b) => a.pos - b.pos);
    let grad;

    if (state.type === 'linear') {
      const rad = ((state.angle - 90) * Math.PI) / 180;
      const halfDiag = Math.sqrt(w * w + h * h) / 2;
      const cx = w / 2;
      const cy = h / 2;
      grad = ctx.createLinearGradient(
        cx - Math.cos(rad) * halfDiag,
        cy - Math.sin(rad) * halfDiag,
        cx + Math.cos(rad) * halfDiag,
        cy + Math.sin(rad) * halfDiag
      );
    } else if (state.type === 'radial') {
      const cx = (state.centerX / 100) * w;
      const cy = (state.centerY / 100) * h;
      const maxR = Math.max(w, h) * 0.72;
      grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
    } else {
      const cx = (state.centerX / 100) * w;
      const cy = (state.centerY / 100) * h;
      grad = ctx.createConicGradient(((state.angle - 90) * Math.PI) / 180, cx, cy);
    }

    sorted.forEach((s) => grad.addColorStop(Math.min(1, Math.max(0, s.pos / 100)), s.color));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (state.grainEnabled && state.grainOpacity > 0) {
      // Generate seamless tileable grain pattern matching feTurbulence density
      const tileSize = 256;
      const grainCanvas = document.createElement('canvas');
      grainCanvas.width = tileSize;
      grainCanvas.height = tileSize;
      const gCtx = grainCanvas.getContext('2d');
      const imgData = gCtx.createImageData(tileSize, tileSize);
      const data = imgData.data;
      const alpha = Math.round((state.grainOpacity / 100) * 185);
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.floor(Math.random() * 256);
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = alpha;
      }
      gCtx.putImageData(imgData, 0, 0);

      ctx.save();
      ctx.globalCompositeOperation = state.grainBlend === 'screen' ? 'screen' : state.grainBlend === 'multiply' ? 'multiply' : 'overlay';
      const pat = ctx.createPattern(grainCanvas, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    canvas.toBlob((blob) => {
      if (blob) {
        downloadBlob(blob, `plinthr-gradient-${w}x${h}.png`, 'image/png');
      } else {
        showToast('PNG export failed', 'bad');
      }
    }, 'image/png');
  }

  function render() {
    section.innerHTML = `
      <div class="tool-banner">
        <div class="tool-banner-left">
          <div class="tool-index-badge" style="background:var(--orange);">03</div>
          <div>
            <h2 class="tool-title">Gradient &amp; Noise Studio</h2>
            <p class="tool-desc">Multi-stop Linear, Radial &amp; Conic gradients layered with SVG feTurbulence film grain.</p>
          </div>
        </div>
        <div class="tool-banner-actions">
          <button type="button" class="plinth-btn plinth-btn--sm" data-grad-random>🎲 Random</button>
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-grad-copy>Copy CSS</button>
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--yellow" data-grad-png>↓ .PNG</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-grad-stash>★ Stash</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-grad-reset>Reset</button>
        </div>
      </div>

      <div class="tool-body">
        <div class="tool-stage-col">
          <div class="tool-stage-toolbar">
            <span class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">PRESETS</span>
            <div class="preset-strip">
              ${PRESETS.map((p, i) => `<button type="button" class="seg-btn" data-grad-preset="${i}">${p.name}</button>`).join('')}
            </div>
          </div>

          <div class="tool-stage" style="padding:1.25rem;">
            <div
              data-grad-stage-box
              style="position:relative;width:100%;height:260px;border:2px solid var(--fg);border-radius:14px;box-shadow:4px 4px 0 var(--fg);overflow:hidden;"
            >
              <svg width="0" height="0" style="position:absolute;">
                <filter id="plinth-noise-filter">
                  <feTurbulence id="plinth-turb" type="fractalNoise" baseFrequency="${state.grainFreq}" numOctaves="${state.grainOctaves}" stitchTiles="stitch" />
                </filter>
              </svg>
              <div
                data-grad-noise-layer
                style="position:absolute;inset:0;pointer-events:none;filter:url(#plinth-noise-filter);"
              ></div>
              <div style="position:absolute;bottom:12px;left:12px;padding:0.25rem 0.55rem;background:rgba(26,26,26,0.82);color:#fff;border-radius:6px;font-family:var(--font-mono);font-size:0.7rem;">
                ${state.type.toUpperCase()} · ${state.stops.length} STOPS ${state.grainEnabled ? '· +GRAIN' : ''}
              </div>
            </div>
          </div>

          <div class="tool-code-panel">
            <div class="tool-code-head">
              <span class="tool-code-label">CSS + Inline SVG Grain</span>
              <button type="button" class="seg-btn" data-grad-copy-inline>Copy</button>
            </div>
            <pre class="tool-code-pre" data-grad-code></pre>
          </div>
        </div>

        <div class="tool-controls-col">
          <div class="control-group">
            <div class="control-label-row"><span>Gradient Type</span></div>
            <div class="segmented-group">
              ${['linear', 'radial', 'conic']
                .map(
                  (t) => `<button type="button" class="seg-btn ${state.type === t ? 'is-active' : ''}" data-grad-type="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`
                )
                .join('')}
            </div>
          </div>

          ${
            state.type !== 'radial'
              ? `<div class="control-group">
                  <div class="control-label-row"><span>Angle</span><span class="control-val" data-val="angle">${state.angle}°</span></div>
                  <input type="range" min="0" max="360" value="${state.angle}" data-input="angle" />
                </div>`
              : `<div class="control-row-2">
                  <div class="control-group">
                    <div class="control-label-row"><span>Center X</span><span class="control-val">${state.centerX}%</span></div>
                    <input type="range" min="0" max="100" value="${state.centerX}" data-input="centerX" />
                  </div>
                  <div class="control-group">
                    <div class="control-label-row"><span>Center Y</span><span class="control-val">${state.centerY}%</span></div>
                    <input type="range" min="0" max="100" value="${state.centerY}" data-input="centerY" />
                  </div>
                </div>`
          }

          <div class="control-group">
            <div class="control-label-row">
              <span>Color Stops (${state.stops.length}/5)</span>
              ${
                state.stops.length < 5
                  ? `<button type="button" class="seg-btn" data-add-stop>+ Add Stop</button>`
                  : ''
              }
            </div>
            <div style="display:flex;flex-direction:column;gap:0.45rem;">
              ${state.stops
                .map(
                  (stop, idx) => `
                <div style="display:grid;grid-template-columns:36px 90px 1fr 28px;gap:0.4rem;align-items:center;">
                  <input type="color" value="${stop.color}" data-stop-color="${idx}" style="width:36px;height:32px;padding:2px;border:1.5px solid var(--fg);border-radius:7px;background:var(--solid);" />
                  <input type="text" class="plinth-input font-mono" value="${stop.color}" data-stop-hex="${idx}" style="padding:0.32rem 0.45rem;font-size:0.76rem;" />
                  <input type="range" min="0" max="100" value="${stop.pos}" data-stop-pos="${idx}" title="Stop position (${stop.pos}%)" />
                  <button type="button" class="seg-btn" data-remove-stop="${idx}" ${state.stops.length <= 2 ? 'disabled style="opacity:0.4;cursor:not-allowed;"' : ''} title="Remove stop">✕</button>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div style="border-top:1.5px dashed var(--line-2);padding-top:0.75rem;display:flex;flex-direction:column;gap:0.65rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <label class="toggle-check">
                <input type="checkbox" ${state.grainEnabled ? 'checked' : ''} data-check="grainEnabled" />
                <span>SVG feTurbulence Grain</span>
              </label>
              <select class="plinth-select" data-select="grainBlend" style="width:auto;padding:0.25rem 0.5rem;font-size:0.76rem;">
                ${['overlay', 'soft-light', 'multiply', 'screen']
                  .map((b) => `<option value="${b}" ${state.grainBlend === b ? 'selected' : ''}>${b}</option>`)
                  .join('')}
              </select>
            </div>

            <div class="control-row-2">
              <div class="control-group">
                <div class="control-label-row"><span>Grain Scale</span><span class="control-val" data-val="grainFreq">${state.grainFreq.toFixed(2)}</span></div>
                <input type="range" min="0.2" max="1.8" step="0.05" value="${state.grainFreq}" data-float="grainFreq" />
              </div>
              <div class="control-group">
                <div class="control-label-row"><span>Grain Opacity</span><span class="control-val" data-val="grainOpacity">${state.grainOpacity}%</span></div>
                <input type="range" min="0" max="80" value="${state.grainOpacity}" data-input="grainOpacity" />
              </div>
            </div>

            <div class="control-row-2">
              <div class="control-group">
                <div class="control-label-row"><span>Octaves</span><span class="control-val" data-val="grainOctaves">${state.grainOctaves}</span></div>
                <input type="range" min="1" max="5" value="${state.grainOctaves}" data-input="grainOctaves" />
              </div>
              <div class="control-group">
                <div class="control-label-row"><span>PNG Size</span></div>
                <select class="plinth-select" data-select="exportSize">
                  <option value="1200x800" ${state.exportSize === '1200x800' ? 'selected' : ''}>1200 × 800</option>
                  <option value="1920x1080" ${state.exportSize === '1920x1080' ? 'selected' : ''}>1920 × 1080</option>
                  <option value="1080x1080" ${state.exportSize === '1080x1080' ? 'selected' : ''}>1080 × 1080</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="tool-status-bar">
        <span>${state.type} gradient · ${state.stops.length} stops · feTurbulence octaves ${state.grainOctaves}</span>
        <span>Export target: ${state.exportSize.replace('x', ' × ')} px PNG</span>
      </div>
    `;

    updatePreviewOnly();
    bindEvents();
  }

  function bindEvents() {
    section.querySelectorAll('[data-grad-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.type = btn.getAttribute('data-grad-type');
        render();
      });
    });

    section.querySelectorAll('[data-grad-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = PRESETS[Number(btn.getAttribute('data-grad-preset'))];
        state.type = p.type;
        state.angle = p.angle;
        state.stops = structuredClone(p.stops);
        render();
        showToast(`Loaded "${p.name}" gradient`, 'info');
      });
    });

    section.querySelectorAll('[data-input]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.getAttribute('data-input')] = Number(el.value);
        updatePreviewOnly();
      });
    });

    section.querySelectorAll('[data-float]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.getAttribute('data-float')] = parseFloat(el.value);
        updatePreviewOnly();
      });
    });

    section.querySelector('[data-check="grainEnabled"]')?.addEventListener('change', (e) => {
      state.grainEnabled = e.target.checked;
      updatePreviewOnly();
    });

    section.querySelectorAll('[data-select]').forEach((el) => {
      el.addEventListener('change', () => {
        state[el.getAttribute('data-select')] = el.value;
        if (el.getAttribute('data-select') === 'exportSize') {
          render();
        } else {
          updatePreviewOnly();
        }
      });
    });

    section.querySelectorAll('[data-stop-color]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-stop-color'));
        state.stops[idx].color = el.value;
        const hex = section.querySelector(`[data-stop-hex="${idx}"]`);
        if (hex) hex.value = el.value;
        updatePreviewOnly();
      });
    });

    section.querySelectorAll('[data-stop-hex]').forEach((el) => {
      el.addEventListener('change', () => {
        const idx = Number(el.getAttribute('data-stop-hex'));
        if (/^#[0-9a-fA-F]{6}$/.test(el.value.trim())) {
          state.stops[idx].color = el.value.trim();
          const col = section.querySelector(`[data-stop-color="${idx}"]`);
          if (col) col.value = state.stops[idx].color;
          updatePreviewOnly();
        }
      });
    });

    section.querySelectorAll('[data-stop-pos]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-stop-pos'));
        state.stops[idx].pos = Number(el.value);
        updatePreviewOnly();
      });
    });

    section.querySelector('[data-add-stop]')?.addEventListener('click', () => {
      if (state.stops.length >= 5) return;
      const pool = ['#0038ff', '#ffd84d', '#ff4d8d', '#00a86b', '#8b3dff', '#ff8a00'];
      state.stops.push({
        color: pool[Math.floor(Math.random() * pool.length)],
        pos: 75,
      });
      render();
    });

    section.querySelectorAll('[data-remove-stop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.stops.length <= 2) return;
        const idx = Number(btn.getAttribute('data-remove-stop'));
        state.stops.splice(idx, 1);
        render();
      });
    });

    section.querySelector('[data-grad-random]')?.addEventListener('click', () => {
      const hex = () => `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0')}`;
      state.angle = Math.floor(Math.random() * 360);
      state.stops = [
        { color: hex(), pos: 0 },
        { color: hex(), pos: 50 },
        { color: hex(), pos: 100 },
      ];
      render();
      showToast('Randomized gradient stops', 'info');
    });

    const copyFn = () => copyWithToast(generateCss(), 'Gradient CSS');
    section.querySelector('[data-grad-copy]')?.addEventListener('click', copyFn);
    section.querySelector('[data-grad-copy-inline]')?.addEventListener('click', copyFn);
    section.querySelector('[data-grad-png]')?.addEventListener('click', exportPng);

    section.querySelector('[data-grad-stash]')?.addEventListener('click', () => {
      saveToStash({
        toolId: 'gradient',
        toolLabel: 'Gradient + Noise',
        title: `${state.type.toUpperCase()} (${state.stops.length} stops)`,
        summary: state.stops.map((s) => s.color).join(' → '),
        swatch: state.stops[0].color,
        payload: structuredClone(state),
        code: generateCss(),
      });
    });

    section.querySelector('[data-grad-reset]')?.addEventListener('click', () => {
      state = structuredClone(DEFAULT_STATE);
      render();
      showToast('Reset Gradient & Noise Studio', 'info');
    });
  }

  render();

  return {
    id: 'gradient',
    element: section,
    category: 'surfaces',
    loadState(payload) {
      state = { ...structuredClone(DEFAULT_STATE), ...structuredClone(payload) };
      render();
    },
  };
}
