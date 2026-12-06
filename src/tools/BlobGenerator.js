import { copyWithToast, downloadBlob, showToast } from '../components/Toast.js';
import { saveToStash } from '../components/StashDrawer.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generate a closed smooth cubic Bezier SVG path around (cx, cy).
 */
function buildBlobPath(pointsCount, irregularity, seed, cx = 200, cy = 200, baseR = 132) {
  const rand = mulberry32(seed);
  const angleStep = (Math.PI * 2) / pointsCount;
  const pts = [];
  const spread = (irregularity / 100) * 0.55;

  for (let i = 0; i < pointsCount; i++) {
    const angle = i * angleStep + (rand() - 0.5) * angleStep * 0.25;
    const radius = baseR * (1 - spread * 0.5 + rand() * spread);
    pts.push({
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    });
  }

  // Catmull-Rom to Cubic Bezier conversion for closed loop
  const n = pts.length;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  const tension = 1 / 6;

  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  return `${d} Z`;
}

const DEFAULT_STATE = {
  points: 7,
  irregularity: 46,
  seed: 421,
  fillMode: 'gradient',
  color1: '#ffd84d',
  color2: '#ff4d8d',
  outline: true,
  strokeWidth: 6,
  strokeColor: '#1a1a1a',
  hardShadow: true,
  exportSize: 512,
  stageBg: 'checker',
};

export function createBlobGenerator() {
  const section = document.createElement('section');
  section.className = 'tool-section';
  section.id = 'tool-blob';
  section.dataset.category = 'shapes';

  let state = { ...DEFAULT_STATE };

  function generateSvgMarkup(forExport = false) {
    const pathD = buildBlobPath(state.points, state.irregularity, state.seed);
    const uid = `blob_${state.seed}`;
    let defs = '';
    let fillAttr = state.color1;

    if (state.fillMode === 'gradient') {
      defs = `<defs>
    <linearGradient id="${uid}_grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${state.color1}" />
      <stop offset="100%" stop-color="${state.color2}" />
    </linearGradient>
  </defs>`;
      fillAttr = `url(#${uid}_grad)`;
    } else if (state.fillMode === 'striped') {
      defs = `<defs>
    <pattern id="${uid}_stripe" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <rect width="16" height="16" fill="${state.color1}" />
      <rect width="7" height="16" fill="${state.color2}" />
    </pattern>
  </defs>`;
      fillAttr = `url(#${uid}_stripe)`;
    }

    const strokeAttrs = state.outline
      ? `stroke="${state.strokeColor}" stroke-width="${state.strokeWidth}" stroke-linejoin="round"`
      : '';

    const shadowLayer = state.hardShadow
      ? `  <path d="${pathD}" transform="translate(12, 12)" fill="${state.strokeColor}" />\n`
      : '';

    const sizeAttr = forExport ? `width="${state.exportSize}" height="${state.exportSize}" ` : 'width="100%" height="100%" ';

    return `<svg xmlns="http://www.w3.org/2000/svg" ${sizeAttr}viewBox="0 0 400 400">
  ${defs}
${shadowLayer}  <path d="${pathD}" fill="${fillAttr}" ${strokeAttrs} />
</svg>`.replace(/\n\s*\n/g, '\n');
  }

  function render() {
    const svgLive = generateSvgMarkup(false);
    const svgExport = generateSvgMarkup(true);

    const stageClass =
      state.stageBg === 'checker'
        ? 'checkerboard'
        : state.stageBg === 'dark'
          ? ''
          : 'dot-surface';
    const stageStyle = state.stageBg === 'dark' ? 'background:#141414;' : '';

    section.innerHTML = `
      <div class="tool-banner">
        <div class="tool-banner-left">
          <div class="tool-index-badge" style="background:var(--pink);">01</div>
          <div>
            <h2 class="tool-title">SVG Blob &amp; Shape Generator</h2>
            <p class="tool-desc">Deterministic Catmull-Rom organic blobs with gradients, stripes, ink outlines &amp; hard shadows.</p>
          </div>
        </div>
        <div class="tool-banner-actions">
          <button type="button" class="plinth-btn plinth-btn--sm" data-blob-random>🎲 Randomize</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-blob-copy>Copy SVG</button>
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-blob-dl-svg>↓ .SVG</button>
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--yellow" data-blob-dl-png>↓ .PNG</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-blob-stash>★ Stash</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-blob-reset>Reset</button>
        </div>
      </div>

      <div class="tool-body">
        <div class="tool-stage-col">
          <div class="tool-stage-toolbar">
            <span class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">STAGE SURFACE</span>
            <div class="segmented-group">
              <button type="button" class="seg-btn ${state.stageBg === 'checker' ? 'is-active' : ''}" data-stage-bg="checker">Checker</button>
              <button type="button" class="seg-btn ${state.stageBg === 'light' ? 'is-active' : ''}" data-stage-bg="light">Grid</button>
              <button type="button" class="seg-btn ${state.stageBg === 'dark' ? 'is-active' : ''}" data-stage-bg="dark">Dark</button>
            </div>
          </div>

          <div class="tool-stage ${stageClass}" style="${stageStyle}">
            <div style="width:min(280px, 100%);aspect-ratio:1/1;" data-blob-preview>${svgLive}</div>
          </div>

          <div class="tool-code-panel">
            <div class="tool-code-head">
              <span class="tool-code-label">Generated SVG Markup</span>
              <button type="button" class="seg-btn" data-blob-copy-inline>Copy</button>
            </div>
            <pre class="tool-code-pre" data-blob-code></pre>
          </div>
        </div>

        <div class="tool-controls-col">
          <div class="control-group">
            <div class="control-label-row">
              <span>Lobes / Points</span>
              <span class="control-val" data-val="points">${state.points}</span>
            </div>
            <input type="range" min="3" max="16" value="${state.points}" data-input="points" />
          </div>

          <div class="control-group">
            <div class="control-label-row">
              <span>Irregularity</span>
              <span class="control-val" data-val="irregularity">${state.irregularity}%</span>
            </div>
            <input type="range" min="0" max="100" value="${state.irregularity}" data-input="irregularity" />
          </div>

          <div class="control-group">
            <div class="control-label-row">
              <span>Shape Seed</span>
              <span class="control-val" data-val="seed">#${state.seed}</span>
            </div>
            <input type="range" min="1" max="9999" value="${state.seed}" data-input="seed" />
          </div>

          <div class="control-group">
            <div class="control-label-row"><span>Fill Mode</span></div>
            <div class="segmented-group">
              <button type="button" class="seg-btn ${state.fillMode === 'solid' ? 'is-active' : ''}" data-fill-mode="solid">Solid</button>
              <button type="button" class="seg-btn ${state.fillMode === 'gradient' ? 'is-active' : ''}" data-fill-mode="gradient">Gradient</button>
              <button type="button" class="seg-btn ${state.fillMode === 'striped' ? 'is-active' : ''}" data-fill-mode="striped">Striped</button>
            </div>
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Primary Fill</span></div>
              <div class="color-field">
                <input type="color" value="${state.color1}" data-color="color1" />
                <input type="text" class="plinth-input font-mono" value="${state.color1}" data-hex="color1" />
              </div>
            </div>
            <div class="control-group">
              <div class="control-label-row"><span>Secondary Fill</span></div>
              <div class="color-field">
                <input type="color" value="${state.color2}" data-color="color2" />
                <input type="text" class="plinth-input font-mono" value="${state.color2}" data-hex="color2" />
              </div>
            </div>
          </div>

          <div class="control-row-2">
            <label class="toggle-check">
              <input type="checkbox" ${state.outline ? 'checked' : ''} data-check="outline" />
              <span>Ink Outline</span>
            </label>
            <label class="toggle-check">
              <input type="checkbox" ${state.hardShadow ? 'checked' : ''} data-check="hardShadow" />
              <span>Hard Drop Shadow</span>
            </label>
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row">
                <span>Stroke Width</span>
                <span class="control-val" data-val="strokeWidth">${state.strokeWidth}px</span>
              </div>
              <input type="range" min="1" max="14" value="${state.strokeWidth}" data-input="strokeWidth" />
            </div>

            <div class="control-group">
              <div class="control-label-row"><span>Ink / Shadow Color</span></div>
              <div class="color-field">
                <input type="color" value="${state.strokeColor}" data-color="strokeColor" />
                <input type="text" class="plinth-input font-mono" value="${state.strokeColor}" data-hex="strokeColor" />
              </div>
            </div>
          </div>

          <div class="control-group">
            <div class="control-label-row"><span>PNG Export Size</span></div>
            <div class="segmented-group">
              ${[256, 512, 1024]
                .map(
                  (sz) =>
                    `<button type="button" class="seg-btn ${state.exportSize === sz ? 'is-active' : ''}" data-export-size="${sz}">${sz}×${sz}</button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="tool-status-bar">
        <span>${state.points} control lobes · seed #${state.seed} · ${state.fillMode} fill</span>
        <span>Runs in browser · SVG &amp; ${state.exportSize}px PNG ready</span>
      </div>
    `;

    section.querySelector('[data-blob-code]').textContent = svgExport;
    bindEvents();
  }

  function updateVisualOnly() {
    const svgLive = generateSvgMarkup(false);
    const svgExport = generateSvgMarkup(true);
    section.querySelector('[data-blob-preview]').innerHTML = svgLive;
    section.querySelector('[data-blob-code]').textContent = svgExport;
    section.querySelector('[data-val="points"]').textContent = state.points;
    section.querySelector('[data-val="irregularity"]').textContent = `${state.irregularity}%`;
    section.querySelector('[data-val="seed"]').textContent = `#${state.seed}`;
    section.querySelector('[data-val="strokeWidth"]').textContent = `${state.strokeWidth}px`;
    section.querySelector('.tool-status-bar span').textContent =
      `${state.points} control lobes · seed #${state.seed} · ${state.fillMode} fill`;
  }

  function exportPng() {
    const svgMarkup = generateSvgMarkup(true);
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = state.exportSize;
      canvas.height = state.exportSize;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, state.exportSize, state.exportSize);
      URL.revokeObjectURL(url);
      canvas.toBlob((pngBlob) => {
        if (pngBlob) {
          downloadBlob(pngBlob, `plinthr-blob-${state.seed}.png`, 'image/png');
        } else {
          showToast('PNG export failed', 'bad');
        }
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showToast('Could not rasterize SVG', 'bad');
    };
    img.src = url;
  }

  function bindEvents() {
    section.querySelectorAll('[data-input]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.getAttribute('data-input')] = Number(el.value);
        updateVisualOnly();
      });
    });

    section.querySelectorAll('[data-color]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.getAttribute('data-color');
        state[key] = el.value;
        const hexInput = section.querySelector(`[data-hex="${key}"]`);
        if (hexInput) hexInput.value = el.value;
        updateVisualOnly();
      });
    });

    section.querySelectorAll('[data-hex]').forEach((el) => {
      el.addEventListener('change', () => {
        const key = el.getAttribute('data-hex');
        if (/^#[0-9a-fA-F]{6}$/.test(el.value.trim())) {
          state[key] = el.value.trim();
          const colorInput = section.querySelector(`[data-color="${key}"]`);
          if (colorInput) colorInput.value = state[key];
          updateVisualOnly();
        }
      });
    });

    section.querySelectorAll('[data-check]').forEach((el) => {
      el.addEventListener('change', () => {
        state[el.getAttribute('data-check')] = el.checked;
        updateVisualOnly();
      });
    });

    section.querySelectorAll('[data-fill-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.fillMode = btn.getAttribute('data-fill-mode');
        render();
      });
    });

    section.querySelectorAll('[data-stage-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.stageBg = btn.getAttribute('data-stage-bg');
        render();
      });
    });

    section.querySelectorAll('[data-export-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.exportSize = Number(btn.getAttribute('data-export-size'));
        render();
      });
    });

    section.querySelector('[data-blob-random]')?.addEventListener('click', () => {
      const palette = ['#ffd84d', '#0038ff', '#ff4d8d', '#00a86b', '#ff8a00', '#8b3dff'];
      state.points = Math.floor(Math.random() * 9) + 5;
      state.irregularity = Math.floor(Math.random() * 65) + 20;
      state.seed = Math.floor(Math.random() * 9999) + 1;
      state.color1 = palette[Math.floor(Math.random() * palette.length)];
      state.color2 = palette[Math.floor(Math.random() * palette.length)];
      render();
      showToast(`Generated blob #${state.seed}`, 'info');
    });

    const copyFn = () => copyWithToast(generateSvgMarkup(true), 'SVG markup');
    section.querySelector('[data-blob-copy]')?.addEventListener('click', copyFn);
    section.querySelector('[data-blob-copy-inline]')?.addEventListener('click', copyFn);

    section.querySelector('[data-blob-dl-svg]')?.addEventListener('click', () => {
      downloadBlob(generateSvgMarkup(true), `plinthr-blob-${state.seed}.svg`, 'image/svg+xml;charset=utf-8');
    });

    section.querySelector('[data-blob-dl-png]')?.addEventListener('click', exportPng);

    section.querySelector('[data-blob-stash]')?.addEventListener('click', () => {
      saveToStash({
        toolId: 'blob',
        toolLabel: 'SVG Blob Generator',
        title: `Blob #${state.seed} (${state.points}pt)`,
        summary: `${state.fillMode} · ${state.irregularity}% irregularity · ${state.exportSize}px`,
        swatch: state.color1,
        payload: { ...state },
        code: generateSvgMarkup(true),
      });
    });

    section.querySelector('[data-blob-reset]')?.addEventListener('click', () => {
      state = { ...DEFAULT_STATE };
      render();
      showToast('Reset Blob Generator', 'info');
    });
  }

  render();

  return {
    id: 'blob',
    element: section,
    category: 'shapes',
    loadState(payload) {
      state = { ...DEFAULT_STATE, ...payload };
      render();
    },
  };
}
