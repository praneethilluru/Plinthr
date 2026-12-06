import { copyWithToast, downloadBlob, esc, showToast, slugify } from './engineUtils.js';

/**
 * Engine 1: Design, Typography, CSS, Units & SVG/Favicon/Mockup Generators
 */
export function mountDesignUnitsEngine(container, tool) {
  const mode = tool.config?.mode || 'type-scale';

  if (mode === 'type-scale') return mountTypeScale(container);
  if (mode === 'font-pairing') return mountFontPairing(container);
  if (mode === 'clamp') return mountClamp(container);
  if (mode === 'spacing') return mountSpacing(container);
  if (mode === 'px-rem') return mountPxRem(container);
  if (mode === 'viewport-units') return mountViewportUnits(container);
  if (mode === 'golden-ratio') return mountGoldenRatio(container);
  if (mode === 'aspect-ratio') return mountAspectRatio(container);
  if (mode === 'dpi') return mountDpi(container);
  if (mode === 'svg-tool') return mountSvgTool(container, tool);
  if (mode === 'favicon') return mountFavicon(container);
  if (mode === 'placeholder') return mountPlaceholder(container);
  if (mode === 'code-image') return mountCodeToImage(container);
  if (mode === 'css-playground') return mountCssPlayground(container, tool);
  if (mode === 'glassmorphism') return mountGlass(container);
  if (mode === 'neumorphism') return mountNeu(container);
  if (mode === 'text-shadow') return mountTextShadow(container);
  if (mode === 'button') return mountCssButton(container);
  if (mode === 'border-radius') return mountBorderRadius(container);
  if (mode === 'color-blind') return mountColorBlind(container);
  return mountTypeScale(container);
}

function mountTypeScale(container) {
  let base = 16;
  let ratio = 1.25;
  let steps = 5;
  let fluid = false;
  const ratios = [
    [1.067, '1.067 Minor Second'],
    [1.125, '1.125 Major Second'],
    [1.2, '1.200 Minor Third'],
    [1.25, '1.250 Major Third'],
    [1.333, '1.333 Perfect Fourth'],
    [1.414, '1.414 Augmented Fourth'],
    [1.5, '1.500 Perfect Fifth'],
    [1.618, '1.618 Golden Ratio'],
  ];

  function render() {
    const rows = [];
    for (let i = -1; i <= steps; i++) {
      const px = base * Math.pow(ratio, i);
      const minPx = Math.max(12, px * 0.82);
      const val = fluid
        ? `clamp(${(minPx / 16).toFixed(3)}rem, ${(px / 24).toFixed(2)}vw + 0.5rem, ${(px / 16).toFixed(3)}rem)`
        : `${(px / 16).toFixed(3)}rem`;
      const name = i === -1 ? 'xs' : i === 0 ? 'base' : `h${steps - i + 1}`;
      rows.push({ name, px: px.toFixed(1), val });
    }
    const css = `:root {\n${rows.map((r) => `  --text-${r.name}: ${r.val};`).join('\n')}\n}`;

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;flex-direction:column;gap:0.75rem;">
            ${[...rows]
              .reverse()
              .map(
                (r) => `
              <div style="display:flex;align-items:baseline;justify-content:space-between;gap:1rem;padding-bottom:0.55rem;border-bottom:1.5px solid var(--line);">
                <div style="font-size:${r.px}px;font-weight:700;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Plinthr Type Specimen</div>
                <span class="font-mono" style="font-size:0.74rem;color:var(--fg-3);flex-shrink:0;">--text-${r.name} · ${r.px}px</span>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="tool-code-panel" style="margin-top:1rem;border-radius:10px;border:1.5px solid var(--fg);">
            <div class="tool-code-head"><span class="tool-code-label">CSS Variables</span><button type="button" class="seg-btn" data-copy>Copy CSS</button></div>
            <pre class="tool-code-pre">${esc(css)}</pre>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Base Size</span><span class="control-val">${base}px</span></div><input type="range" min="12" max="24" value="${base}" data-b /></div>
          <div class="control-group"><div class="control-label-row"><span>Scale Ratio</span></div>
            <select class="plinth-select" data-r>${ratios.map(([v, l]) => `<option value="${v}" ${v === ratio ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </div>
          <div class="control-group"><div class="control-label-row"><span>Steps Above Base</span><span class="control-val">${steps}</span></div><input type="range" min="3" max="7" value="${steps}" data-s /></div>
          <label class="toggle-check"><input type="checkbox" ${fluid ? 'checked' : ''} data-f /><span>Fluid clamp() tokens</span></label>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy :root CSS</button>
        </div>
      </div>
    `;
    container.querySelector('[data-b]').addEventListener('input', (e) => { base = Number(e.target.value); render(); });
    container.querySelector('[data-r]').addEventListener('change', (e) => { ratio = Number(e.target.value); render(); });
    container.querySelector('[data-s]').addEventListener('input', (e) => { steps = Number(e.target.value); render(); });
    container.querySelector('[data-f]').addEventListener('change', (e) => { fluid = e.target.checked; render(); });
    container.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copyWithToast(css, 'Type Scale CSS')));
  }
  render();
}

function mountFontPairing(container) {
  let heading = "'Instrument Serif', Georgia, serif";
  let body = "'Inter', sans-serif";
  let hWeight = 700;
  let bodySize = 16;
  const fonts = [
    ["'Instrument Serif', Georgia, serif", 'Instrument Serif (Display)'],
    ["'Space Grotesk', sans-serif", 'Space Grotesk (Geometric)'],
    ["'Pixelify Sans', monospace", 'Pixelify Sans (Pixel)'],
    ["'Inter', sans-serif", 'Inter (UI Sans)'],
    ["'JetBrains Mono', monospace", 'JetBrains Mono (Code)'],
  ];
  function render() {
    const css = `h1, h2, h3 { font-family: ${heading}; font-weight: ${hWeight}; }\nbody { font-family: ${body}; font-size: ${bodySize}px; line-height: 1.6; }`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:1.5rem;border:2px solid var(--fg);border-radius:14px;background:var(--solid);box-shadow:4px 4px 0 var(--fg);">
            <div style="font-family:${heading};font-weight:${hWeight};font-size:2.6rem;line-height:1.05;margin-bottom:0.75rem;">Form follows contrast.</div>
            <p style="font-family:${body};font-size:${bodySize}px;line-height:1.6;margin:0;color:var(--fg-2);">Pairing an expressive editorial display face with a disciplined neo-grotesque body keeps dense interfaces scannable and memorable.</p>
          </div>
          <div class="tool-code-panel" style="margin-top:1rem;border-radius:10px;border:1.5px solid var(--fg);">
            <div class="tool-code-head"><span class="tool-code-label">Font CSS</span><button type="button" class="seg-btn" data-copy>Copy</button></div>
            <pre class="tool-code-pre">${esc(css)}</pre>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Heading Font</span></div><select class="plinth-select" data-h>${fonts.map(([v, l]) => `<option value="${esc(v)}" ${v === heading ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
          <div class="control-group"><div class="control-label-row"><span>Body Font</span></div><select class="plinth-select" data-b>${fonts.map(([v, l]) => `<option value="${esc(v)}" ${v === body ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
          <div class="control-group"><div class="control-label-row"><span>Body Size</span><span class="control-val">${bodySize}px</span></div><input type="range" min="13" max="22" value="${bodySize}" data-bs /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Pairing CSS</button>
        </div>
      </div>
    `;
    container.querySelector('[data-h]').addEventListener('change', (e) => { heading = e.target.value; render(); });
    container.querySelector('[data-b]').addEventListener('change', (e) => { body = e.target.value; render(); });
    container.querySelector('[data-bs]').addEventListener('input', (e) => { bodySize = Number(e.target.value); render(); });
    container.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copyWithToast(css, 'Font Pairing CSS')));
  }
  render();
}

function mountClamp(container) {
  let minPx = 18;
  let maxPx = 48;
  let minVw = 375;
  let maxVw = 1280;
  let previewVw = 768;

  function render() {
    const slope = (maxPx - minPx) / (maxVw - minVw);
    const yAxis = -minVw * slope + minPx;
    const clampStr = `clamp(${(minPx / 16).toFixed(3)}rem, ${(yAxis / 16).toFixed(3)}rem + ${(slope * 100).toFixed(3)}vw, ${(maxPx / 16).toFixed(3)}rem)`;
    const currentPx = Math.min(maxPx, Math.max(minPx, minPx + (previewVw - minVw) * slope));

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:1.5rem;border:2px solid var(--fg);border-radius:14px;background:var(--solid);min-height:170px;display:flex;flex-direction:column;justify-content:center;">
            <div class="font-mono" style="font-size:0.74rem;color:var(--accent);margin-bottom:0.4rem;">AT ${previewVw}px VIEWPORT → ${currentPx.toFixed(1)}px</div>
            <div style="font-size:${currentPx.toFixed(1)}px;font-weight:700;line-height:1.1;">Fluid CSS clamp() typography</div>
          </div>
          <div class="tool-code-panel" style="margin-top:1rem;border-radius:10px;border:1.5px solid var(--fg);">
            <div class="tool-code-head"><span class="tool-code-label">CSS Value</span><button type="button" class="seg-btn" data-copy>Copy</button></div>
            <pre class="tool-code-pre">font-size: ${clampStr};</pre>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Min (px)</span></div><input type="number" class="plinth-input" value="${minPx}" data-k="minPx" /></div>
            <div class="control-group"><div class="control-label-row"><span>Max (px)</span></div><input type="number" class="plinth-input" value="${maxPx}" data-k="maxPx" /></div>
          </div>
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>From VW</span></div><input type="number" class="plinth-input" value="${minVw}" data-k="minVw" /></div>
            <div class="control-group"><div class="control-label-row"><span>To VW</span></div><input type="number" class="plinth-input" value="${maxVw}" data-k="maxVw" /></div>
          </div>
          <div class="control-group"><div class="control-label-row"><span>Simulate Viewport</span><span class="control-val">${previewVw}px</span></div><input type="range" min="320" max="1600" value="${previewVw}" data-pv /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy clamp()</button>
        </div>
      </div>
    `;
    container.querySelectorAll('[data-k]').forEach((el) =>
      el.addEventListener('change', () => {
        const k = el.getAttribute('data-k');
        const v = Number(el.value) || 1;
        if (k === 'minPx') minPx = v;
        if (k === 'maxPx') maxPx = v;
        if (k === 'minVw') minVw = v;
        if (k === 'maxVw') maxVw = Math.max(minVw + 1, v);
        render();
      })
    );
    container.querySelector('[data-pv]').addEventListener('input', (e) => { previewVw = Number(e.target.value); render(); });
    container.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copyWithToast(`font-size: ${clampStr};`, 'clamp() CSS')));
  }
  render();
}

function mountSpacing(container) {
  let base = 8;
  let steps = 8;
  function render() {
    const scale = Array.from({ length: steps }, (_, i) => {
      const mult = i + 1;
      const px = base * mult;
      return { token: `--space-${mult}`, px, rem: (px / 16).toFixed(3) };
    });
    const css = `:root {\n${scale.map((s) => `  ${s.token}: ${s.rem}rem; /* ${s.px}px */`).join('\n')}\n}`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;flex-direction:column;gap:0.5rem;">
            ${scale
              .map(
                (s) => `
              <div style="display:flex;align-items:center;gap:0.8rem;">
                <span class="font-mono" style="width:95px;font-size:0.75rem;">${s.token}</span>
                <div style="height:18px;width:${Math.min(340, s.px * 3)}px;background:var(--accent);border:1.5px solid var(--fg);border-radius:4px;"></div>
                <span class="font-mono" style="font-size:0.74rem;color:var(--fg-3);">${s.px}px / ${s.rem}rem</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Base Grid Unit</span><span class="control-val">${base}px</span></div><input type="range" min="4" max="16" step="2" value="${base}" data-b /></div>
          <div class="control-group"><div class="control-label-row"><span>Steps</span><span class="control-val">${steps}</span></div><input type="range" min="4" max="12" value="${steps}" data-s /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Spacing Tokens</button>
        </div>
      </div>
    `;
    container.querySelector('[data-b]').addEventListener('input', (e) => { base = Number(e.target.value); render(); });
    container.querySelector('[data-s]').addEventListener('input', (e) => { steps = Number(e.target.value); render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(css, 'Spacing CSS'));
  }
  render();
}

function mountPxRem(container) {
  let root = 16;
  let px = 24;
  function render() {
    const rem = (px / root).toFixed(4).replace(/\.?0+$/, '');
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Pixels (px)</span></div><input type="number" class="plinth-input font-mono" value="${px}" data-px /></div>
            <div class="control-group"><div class="control-label-row"><span>REM / EM</span></div><input type="number" step="0.0625" class="plinth-input font-mono" value="${rem}" data-rem /></div>
          </div>
          <div style="margin-top:1rem;padding:1rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);">
            <div class="font-mono" style="font-size:1.35rem;font-weight:700;">${px}px = ${rem}rem</div>
            <div class="font-mono" style="font-size:0.78rem;color:var(--fg-3);margin-top:0.25rem;">Root font-size: ${root}px</div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Root Font Size</span><span class="control-val">${root}px</span></div><input type="range" min="10" max="24" value="${root}" data-root /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy ${rem}rem</button>
        </div>
      </div>
    `;
    container.querySelector('[data-px]').addEventListener('input', (e) => { px = Number(e.target.value) || 0; render(); });
    container.querySelector('[data-rem]').addEventListener('input', (e) => { px = (Number(e.target.value) || 0) * root; render(); });
    container.querySelector('[data-root]').addEventListener('input', (e) => { root = Number(e.target.value); render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(`${rem}rem`, 'REM value'));
  }
  render();
}

function mountViewportUnits(container) {
  let vw = 1440;
  let vh = 900;
  let px = 48;
  function render() {
    const vwu = ((px / vw) * 100).toFixed(3);
    const vhu = ((px / vh) * 100).toFixed(3);
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
            <div style="padding:1rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);">
              <div class="font-mono" style="font-size:0.74rem;color:var(--fg-3);">WIDTH (${vw}px)</div>
              <div class="font-mono" style="font-size:1.5rem;font-weight:700;">${vwu}vw</div>
            </div>
            <div style="padding:1rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);">
              <div class="font-mono" style="font-size:0.74rem;color:var(--fg-3);">HEIGHT (${vh}px)</div>
              <div class="font-mono" style="font-size:1.5rem;font-weight:700;">${vhu}vh</div>
            </div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Target Pixels</span></div><input type="number" class="plinth-input" value="${px}" data-px /></div>
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Viewport W</span></div><input type="number" class="plinth-input" value="${vw}" data-vw /></div>
            <div class="control-group"><div class="control-label-row"><span>Viewport H</span></div><input type="number" class="plinth-input" value="${vh}" data-vh /></div>
          </div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy ${vwu}vw</button>
        </div>
      </div>
    `;
    container.querySelector('[data-px]').addEventListener('input', (e) => { px = Number(e.target.value) || 0; render(); });
    container.querySelector('[data-vw]').addEventListener('input', (e) => { vw = Math.max(1, Number(e.target.value) || 1); render(); });
    container.querySelector('[data-vh]').addEventListener('input', (e) => { vh = Math.max(1, Number(e.target.value) || 1); render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(`${vwu}vw`, 'VW value'));
  }
  render();
}

function mountGoldenRatio(container) {
  let base = 100;
  function render() {
    const phi = 1.61803398875;
    const larger = (base * phi).toFixed(2);
    const smaller = (base / phi).toFixed(2);
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;gap:0.5rem;align-items:stretch;height:140px;border:2px solid var(--fg);border-radius:12px;overflow:hidden;">
            <div style="flex:1.618;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-weight:700;">${larger}</div>
            <div style="flex:1;background:var(--yellow);color:#1a1a1a;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-weight:700;border-left:2px solid var(--fg);">${base}</div>
            <div style="flex:0.618;background:var(--pink);color:#fff;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-weight:700;border-left:2px solid var(--fg);">${smaller}</div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Base Value</span></div><input type="number" class="plinth-input" value="${base}" data-b /></div>
          <div class="font-mono" style="font-size:0.8rem;">φ = 1.618034 · Larger: ${larger} · Smaller: ${smaller}</div>
        </div>
      </div>
    `;
    container.querySelector('[data-b]').addEventListener('input', (e) => { base = Number(e.target.value) || 0; render(); });
  }
  render();
}

function mountAspectRatio(container) {
  let rw = 16;
  let rh = 9;
  let w = 1920;
  function render() {
    const h = Math.round((w * rh) / rw);
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;flex-direction:column;gap:0.75rem;">
            <div class="preset-strip">
              ${[[16, 9], [4, 3], [1, 1], [21, 9], [9, 16], [3, 2]].map(([a, b]) => `<button type="button" class="seg-btn" data-ar="${a}:${b}">${a}:${b}</button>`).join('')}
            </div>
            <div style="padding:1.25rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);">
              <div class="font-mono" style="font-size:1.4rem;font-weight:700;">${w} × ${h} px</div>
              <div class="font-mono" style="font-size:0.8rem;color:var(--fg-3);">aspect-ratio: ${rw} / ${rh}; (${(rw / rh).toFixed(3)})</div>
            </div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Ratio W</span></div><input type="number" class="plinth-input" value="${rw}" data-rw /></div>
            <div class="control-group"><div class="control-label-row"><span>Ratio H</span></div><input type="number" class="plinth-input" value="${rh}" data-rh /></div>
          </div>
          <div class="control-group"><div class="control-label-row"><span>Target Width (px)</span></div><input type="number" class="plinth-input" value="${w}" data-w /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy CSS aspect-ratio</button>
        </div>
      </div>
    `;
    container.querySelectorAll('[data-ar]').forEach((btn) => btn.addEventListener('click', () => { [rw, rh] = btn.getAttribute('data-ar').split(':').map(Number); render(); }));
    container.querySelector('[data-rw]').addEventListener('input', (e) => { rw = Math.max(1, Number(e.target.value) || 1); render(); });
    container.querySelector('[data-rh]').addEventListener('input', (e) => { rh = Math.max(1, Number(e.target.value) || 1); render(); });
    container.querySelector('[data-w]').addEventListener('input', (e) => { w = Math.max(1, Number(e.target.value) || 1); render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(`aspect-ratio: ${rw} / ${rh};`, 'CSS aspect-ratio'));
  }
  render();
}

function mountDpi(container) {
  let pxW = 2400;
  let pxH = 3000;
  let dpi = 300;
  function render() {
    const inW = (pxW / dpi).toFixed(2);
    const inH = (pxH / dpi).toFixed(2);
    const cmW = (Number(inW) * 2.54).toFixed(2);
    const cmH = (Number(inH) * 2.54).toFixed(2);
    const mp = ((pxW * pxH) / 1e6).toFixed(2);
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
            <div style="padding:1rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);">
              <div class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">PRINT SIZE (INCHES)</div>
              <div class="font-mono" style="font-size:1.35rem;font-weight:700;">${inW}" × ${inH}"</div>
            </div>
            <div style="padding:1rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);">
              <div class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">METRIC (CM) · ${mp} MP</div>
              <div class="font-mono" style="font-size:1.35rem;font-weight:700;">${cmW} × ${cmH} cm</div>
            </div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Width (px)</span></div><input type="number" class="plinth-input" value="${pxW}" data-w /></div>
            <div class="control-group"><div class="control-label-row"><span>Height (px)</span></div><input type="number" class="plinth-input" value="${pxH}" data-h /></div>
          </div>
          <div class="control-group"><div class="control-label-row"><span>Print DPI</span></div><input type="number" class="plinth-input" value="${dpi}" data-d /></div>
        </div>
      </div>
    `;
    container.querySelector('[data-w]').addEventListener('input', (e) => { pxW = Math.max(1, Number(e.target.value) || 1); render(); });
    container.querySelector('[data-h]').addEventListener('input', (e) => { pxH = Math.max(1, Number(e.target.value) || 1); render(); });
    container.querySelector('[data-d]').addEventListener('input', (e) => { dpi = Math.max(1, Number(e.target.value) || 1); render(); });
  }
  render();
}

function mountSvgTool(container, tool) {
  let svgText = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">\n  <!-- Sample SVG -->\n  <rect x="8" y="8" width="104" height="104" rx="18" fill="#ffd84d" stroke="#1a1a1a" stroke-width="6"/>\n  <circle cx="60" cy="60" r="24" fill="#0038ff"/>\n</svg>`;
  let scale = 2;

  function sanitizeSvg(raw) {
    return raw
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  }

  function optimizeSvg(raw) {
    return sanitizeSvg(raw)
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();
  }

  function render() {
    const clean = sanitizeSvg(svgText);
    const opt = optimizeSvg(svgText);
    const savedPct = svgText.length ? Math.max(0, Math.round(((svgText.length - opt.length) / svgText.length) * 100)) : 0;
    const safeUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(clean)}`;

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;align-items:center;justify-content:center;min-height:190px;border:2px solid var(--fg);border-radius:12px;" class="checkerboard">
            <img src="${safeUrl}" alt="Sanitized SVG preview" style="max-width:180px;max-height:180px;" />
          </div>
          <div style="margin-top:0.8rem;">
            <div class="control-label-row"><span>Paste or Drop SVG Markup (${tool.title})</span><span class="control-val">-${savedPct}% optimized</span></div>
            <textarea class="plinth-textarea font-mono" rows="5" data-svg>${esc(svgText)}</textarea>
          </div>
        </div>
        <div class="engine-side-pane">
          <label class="plinth-btn plinth-btn--sm" style="width:100%;">Upload .SVG File<input type="file" accept=".svg,image/svg+xml" hidden data-file /></label>
          <div class="control-group"><div class="control-label-row"><span>PNG Export Scale</span><span class="control-val">${scale}×</span></div><input type="range" min="1" max="6" value="${scale}" data-sc /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy-opt>Copy Optimized SVG</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-dl-svg>↓ Download Optimized .SVG</button>
          <button type="button" class="plinth-btn" data-dl-png>↓ Export .PNG</button>
        </div>
      </div>
    `;
    container.querySelector('[data-svg]').addEventListener('change', (e) => { svgText = e.target.value; render(); });
    container.querySelector('[data-sc]').addEventListener('input', (e) => { scale = Number(e.target.value); render(); });
    container.querySelector('[data-file]').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (f) { svgText = await f.text(); render(); }
    });
    container.querySelector('[data-copy-opt]').addEventListener('click', () => copyWithToast(opt, 'Optimized SVG'));
    container.querySelector('[data-dl-svg]').addEventListener('click', () => downloadBlob(opt, `${slugify(tool.title)}.svg`, 'image/svg+xml'));
    container.querySelector('[data-dl-png]').addEventListener('click', () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = (img.naturalWidth || 256) * scale;
        c.height = (img.naturalHeight || 256) * scale;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => b && downloadBlob(b, 'plinthr-svg.png', 'image/png'), 'image/png');
      };
      img.src = safeUrl;
    });
  }
  render();
}

function mountFavicon(container) {
  let letter = 'P';
  let bg = '#0038ff';
  let fg = '#ffffff';
  let radius = 24;
  function buildSvg(size = 64) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" rx="${radius}" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="36" fill="${fg}">${esc(letter)}</text></svg>`;
  }
  function render() {
    const svg = buildSvg(64);
    const htmlTag = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(svg)}" />`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;align-items:center;gap:1rem;padding:1.25rem;border:2px solid var(--fg);border-radius:12px;" class="checkerboard">
            ${[16, 32, 48, 64].map((sz) => `<div style="display:flex;flex-direction:column;align-items:center;gap:0.35rem;"><img src="data:image/svg+xml,${encodeURIComponent(buildSvg(sz))}" width="${sz}" height="${sz}" alt="${sz}px"/><span class="font-mono" style="font-size:0.68rem;">${sz}px</span></div>`).join('')}
          </div>
          <div class="tool-code-panel" style="margin-top:1rem;border-radius:10px;border:1.5px solid var(--fg);">
            <div class="tool-code-head"><span class="tool-code-label">&lt;head&gt; Favicon Tag</span><button type="button" class="seg-btn" data-copy>Copy</button></div>
            <pre class="tool-code-pre">${esc(htmlTag)}</pre>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Letter or Emoji</span></div><input type="text" maxlength="2" class="plinth-input" value="${esc(letter)}" data-l /></div>
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>BG</span></div><input type="color" value="${bg}" data-bg /></div>
            <div class="control-group"><div class="control-label-row"><span>Ink</span></div><input type="color" value="${fg}" data-fg /></div>
          </div>
          <div class="control-group"><div class="control-label-row"><span>Radius</span><span class="control-val">${radius}</span></div><input type="range" min="0" max="32" value="${radius}" data-r /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-dl>↓ Download .SVG</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-dl-png>↓ Download 180px .PNG</button>
        </div>
      </div>
    `;
    container.querySelector('[data-l]').addEventListener('input', (e) => { letter = e.target.value || 'P'; render(); });
    container.querySelector('[data-bg]').addEventListener('input', (e) => { bg = e.target.value; render(); });
    container.querySelector('[data-fg]').addEventListener('input', (e) => { fg = e.target.value; render(); });
    container.querySelector('[data-r]').addEventListener('input', (e) => { radius = Number(e.target.value); render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(htmlTag, 'Favicon HTML'));
    container.querySelector('[data-dl]').addEventListener('click', () => downloadBlob(buildSvg(64), 'favicon.svg', 'image/svg+xml'));
    container.querySelector('[data-dl-png]').addEventListener('click', () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = 180; c.height = 180;
        c.getContext('2d').drawImage(img, 0, 0, 180, 180);
        c.toBlob((b) => b && downloadBlob(b, 'apple-touch-icon.png', 'image/png'), 'image/png');
      };
      img.src = `data:image/svg+xml,${encodeURIComponent(buildSvg(180))}`;
    });
  }
  render();
}

function mountPlaceholder(container) {
  let w = 800;
  let h = 450;
  let bg = '#ffd84d';
  let fg = '#1a1a1a';
  let label = '';
  function buildSvg() {
    const txt = label || `${w} × ${h}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${bg}"/><rect x="4" y="4" width="${w - 8}" height="${h - 8}" fill="none" stroke="${fg}" stroke-width="4" stroke-dasharray="10 8"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-weight="700" font-size="${Math.max(18, Math.round(Math.min(w, h) * 0.1))}" fill="${fg}">${esc(txt)}</text></svg>`;
  }
  function render() {
    const svg = buildSvg();
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <img src="${url}" alt="Placeholder" style="max-width:100%;max-height:260px;border:2px solid var(--fg);border-radius:10px;display:block;margin:0 auto;" />
        </div>
        <div class="engine-side-pane">
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Width</span></div><input type="number" class="plinth-input" value="${w}" data-w /></div>
            <div class="control-group"><div class="control-label-row"><span>Height</span></div><input type="number" class="plinth-input" value="${h}" data-h /></div>
          </div>
          <div class="control-group"><div class="control-label-row"><span>Custom Text</span></div><input type="text" class="plinth-input" placeholder="${w} × ${h}" value="${esc(label)}" data-l /></div>
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>BG</span></div><input type="color" value="${bg}" data-bg /></div>
            <div class="control-group"><div class="control-label-row"><span>Ink</span></div><input type="color" value="${fg}" data-fg /></div>
          </div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-dl-svg>↓ Download .SVG</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-dl-png>↓ Download .PNG</button>
        </div>
      </div>
    `;
    container.querySelector('[data-w]').addEventListener('change', (e) => { w = Math.max(16, Number(e.target.value) || 800); render(); });
    container.querySelector('[data-h]').addEventListener('change', (e) => { h = Math.max(16, Number(e.target.value) || 450); render(); });
    container.querySelector('[data-l]').addEventListener('input', (e) => { label = e.target.value; render(); });
    container.querySelector('[data-bg]').addEventListener('input', (e) => { bg = e.target.value; render(); });
    container.querySelector('[data-fg]').addEventListener('input', (e) => { fg = e.target.value; render(); });
    container.querySelector('[data-dl-svg]').addEventListener('click', () => downloadBlob(svg, `placeholder-${w}x${h}.svg`, 'image/svg+xml'));
    container.querySelector('[data-dl-png]').addEventListener('click', () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0);
        c.toBlob((b) => b && downloadBlob(b, `placeholder-${w}x${h}.png`, 'image/png'), 'image/png');
      };
      img.src = url;
    });
  }
  render();
}

function mountCodeToImage(container) {
  let code = `function plinthr(tools) {\n  return tools.filter(t => t.local === true);\n}`;
  let title = 'plinthr.js';
  let bg = '#0038ff';
  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:2rem;background:${bg};border:2px solid var(--fg);border-radius:14px;">
            <div style="background:#141414;color:#f4f4f4;border:2px solid #000;border-radius:12px;box-shadow:5px 5px 0 #000;overflow:hidden;">
              <div style="display:flex;align-items:center;gap:0.4rem;padding:0.65rem 0.9rem;border-bottom:1px solid #2b2b2b;">
                <span style="width:10px;height:10px;border-radius:99px;background:#ff4d8d;"></span>
                <span style="width:10px;height:10px;border-radius:99px;background:#ffd84d;"></span>
                <span style="width:10px;height:10px;border-radius:99px;background:#00a86b;"></span>
                <span class="font-mono" style="margin-left:0.5rem;font-size:0.74rem;color:#999;">${esc(title)}</span>
              </div>
              <pre style="margin:0;padding:1rem;font-family:var(--font-mono);font-size:0.84rem;overflow:auto;">${esc(code)}</pre>
            </div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Window Title</span></div><input type="text" class="plinth-input" value="${esc(title)}" data-t /></div>
          <div class="control-group"><div class="control-label-row"><span>Backdrop</span></div><input type="color" value="${bg}" data-bg /></div>
          <div class="control-group"><div class="control-label-row"><span>Code</span></div><textarea class="plinth-textarea font-mono" rows="5" data-c>${esc(code)}</textarea></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-png>↓ Export Code .PNG</button>
        </div>
      </div>
    `;
    container.querySelector('[data-t]').addEventListener('input', (e) => { title = e.target.value; render(); });
    container.querySelector('[data-bg]').addEventListener('input', (e) => { bg = e.target.value; render(); });
    container.querySelector('[data-c]').addEventListener('change', (e) => { code = e.target.value; render(); });
    container.querySelector('[data-png]').addEventListener('click', () => {
      const lines = code.split('\n');
      const w = 820;
      const h = Math.max(280, lines.length * 26 + 170);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#000'; ctx.fillRect(54, 54, w - 96, h - 96);
      ctx.fillStyle = '#141414'; ctx.fillRect(48, 48, w - 96, h - 96);
      ctx.fillStyle = '#999'; ctx.font = '600 14px monospace'; ctx.fillText(title, 76, 82);
      ctx.fillStyle = '#f4f4f4'; ctx.font = '500 16px monospace';
      lines.forEach((ln, idx) => ctx.fillText(ln, 76, 126 + idx * 26));
      c.toBlob((b) => b && downloadBlob(b, `${slugify(title)}.png`, 'image/png'), 'image/png');
    });
  }
  render();
}

function mountCssPlayground(container) {
  let html = `<button class="btn">Plinthr Sandbox</button>`;
  let css = `body { display:grid; place-items:center; min-height:160px; font-family:sans-serif; }\n.btn { padding:12px 22px; font-weight:800; background:#ffd84d; border:3px solid #1a1a1a; border-radius:10px; box-shadow:4px 4px 0 #1a1a1a; cursor:pointer; }`;
  function render() {
    const doc = `<!doctype html><html><head><style>${css}</style></head><body>${html}</body></html>`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <iframe sandbox="" srcdoc="${esc(doc)}" style="width:100%;height:220px;border:2px solid var(--fg);border-radius:12px;background:#fff;"></iframe>
          <div class="control-row-2" style="margin-top:0.75rem;">
            <div class="control-group"><div class="control-label-row"><span>HTML</span></div><textarea class="plinth-textarea font-mono" rows="5" data-h>${esc(html)}</textarea></div>
            <div class="control-group"><div class="control-label-row"><span>CSS</span></div><textarea class="plinth-textarea font-mono" rows="5" data-c>${esc(css)}</textarea></div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="font-mono" style="font-size:0.76rem;color:var(--fg-3);">Sandboxed iframe (no network/storage)</div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy HTML + CSS</button>
        </div>
      </div>
    `;
    container.querySelector('[data-h]').addEventListener('input', (e) => { html = e.target.value; render(); });
    container.querySelector('[data-c]').addEventListener('input', (e) => { css = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(`<style>\n${css}\n</style>\n${html}`, 'Playground Snippet'));
  }
  render();
}

function mountGlass(container) {
  let blur = 14;
  let alpha = 35;
  let radius = 18;
  function render() {
    const css = `.glass-card {\n  background: rgba(255, 255, 255, ${(alpha / 100).toFixed(2)});\n  backdrop-filter: blur(${blur}px);\n  -webkit-backdrop-filter: blur(${blur}px);\n  border: 1.5px solid rgba(255, 255, 255, 0.45);\n  border-radius: ${radius}px;\n}`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:2rem;border:2px solid var(--fg);border-radius:14px;background:linear-gradient(135deg,#0038ff,#ff4d8d,#ffd84d);display:flex;justify-content:center;">
            <div style="width:240px;padding:1.5rem;background:rgba(255,255,255,${(alpha / 100).toFixed(2)});backdrop-filter:blur(${blur}px);border:1.5px solid rgba(255,255,255,0.5);border-radius:${radius}px;color:#111;font-weight:700;text-align:center;">Frosted Glass Card</div>
          </div>
          <div class="tool-code-panel" style="margin-top:1rem;border-radius:10px;border:1.5px solid var(--fg);">
            <div class="tool-code-head"><span class="tool-code-label">Glassmorphism CSS</span><button type="button" class="seg-btn" data-copy>Copy</button></div>
            <pre class="tool-code-pre">${esc(css)}</pre>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Blur</span><span class="control-val">${blur}px</span></div><input type="range" min="0" max="40" value="${blur}" data-b /></div>
          <div class="control-group"><div class="control-label-row"><span>Opacity</span><span class="control-val">${alpha}%</span></div><input type="range" min="5" max="90" value="${alpha}" data-a /></div>
          <div class="control-group"><div class="control-label-row"><span>Radius</span><span class="control-val">${radius}px</span></div><input type="range" min="0" max="40" value="${radius}" data-r /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy CSS</button>
        </div>
      </div>
    `;
    container.querySelector('[data-b]').addEventListener('input', (e) => { blur = Number(e.target.value); render(); });
    container.querySelector('[data-a]').addEventListener('input', (e) => { alpha = Number(e.target.value); render(); });
    container.querySelector('[data-r]').addEventListener('input', (e) => { radius = Number(e.target.value); render(); });
    container.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copyWithToast(css, 'Glassmorphism CSS')));
  }
  render();
}

function mountNeu(container) {
  let dist = 10;
  let blur = 20;
  let radius = 24;
  function render() {
    const css = `.neu-card {\n  background: #e6e9ef;\n  border-radius: ${radius}px;\n  box-shadow: ${dist}px ${dist}px ${blur}px #c3c6cc, -${dist}px -${dist}px ${blur}px #ffffff;\n}`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:2.5rem;background:#e6e9ef;border:2px solid var(--fg);border-radius:14px;display:flex;justify-content:center;">
            <div style="width:190px;height:120px;background:#e6e9ef;border-radius:${radius}px;box-shadow:${dist}px ${dist}px ${blur}px #c3c6cc, -${dist}px -${dist}px ${blur}px #ffffff;display:grid;place-items:center;font-weight:700;color:#222;">Neumorphic</div>
          </div>
          <div class="tool-code-panel" style="margin-top:1rem;border-radius:10px;border:1.5px solid var(--fg);"><pre class="tool-code-pre">${esc(css)}</pre></div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Distance</span><span class="control-val">${dist}px</span></div><input type="range" min="2" max="28" value="${dist}" data-d /></div>
          <div class="control-group"><div class="control-label-row"><span>Blur</span><span class="control-val">${blur}px</span></div><input type="range" min="4" max="56" value="${blur}" data-b /></div>
          <div class="control-group"><div class="control-label-row"><span>Radius</span><span class="control-val">${radius}px</span></div><input type="range" min="0" max="50" value="${radius}" data-r /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy CSS</button>
        </div>
      </div>
    `;
    container.querySelector('[data-d]').addEventListener('input', (e) => { dist = Number(e.target.value); render(); });
    container.querySelector('[data-b]').addEventListener('input', (e) => { blur = Number(e.target.value); render(); });
    container.querySelector('[data-r]').addEventListener('input', (e) => { radius = Number(e.target.value); render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(css, 'Neumorphism CSS'));
  }
  render();
}

function mountTextShadow(container) {
  let text = 'PLINTHR';
  let x = 4;
  let y = 4;
  let blur = 0;
  let color = '#0038ff';
  function render() {
    const css = `text-shadow: ${x}px ${y}px ${blur}px ${color};`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:2rem;border:2px solid var(--fg);border-radius:14px;background:var(--yellow);color:#1a1a1a;text-align:center;">
            <div style="font-size:3.2rem;font-weight:900;text-shadow:${x}px ${y}px ${blur}px ${color};">${esc(text)}</div>
          </div>
          <div class="tool-code-panel" style="margin-top:1rem;border-radius:10px;border:1.5px solid var(--fg);"><pre class="tool-code-pre">${esc(css)}</pre></div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Text</span></div><input type="text" class="plinth-input" value="${esc(text)}" data-t /></div>
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>X</span></div><input type="range" min="-20" max="20" value="${x}" data-x /></div>
            <div class="control-group"><div class="control-label-row"><span>Y</span></div><input type="range" min="-20" max="20" value="${y}" data-y /></div>
          </div>
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Blur</span></div><input type="range" min="0" max="24" value="${blur}" data-b /></div>
            <div class="control-group"><div class="control-label-row"><span>Shadow</span></div><input type="color" value="${color}" data-c /></div>
          </div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy text-shadow</button>
        </div>
      </div>
    `;
    container.querySelector('[data-t]').addEventListener('input', (e) => { text = e.target.value; render(); });
    container.querySelector('[data-x]').addEventListener('input', (e) => { x = Number(e.target.value); render(); });
    container.querySelector('[data-y]').addEventListener('input', (e) => { y = Number(e.target.value); render(); });
    container.querySelector('[data-b]').addEventListener('input', (e) => { blur = Number(e.target.value); render(); });
    container.querySelector('[data-c]').addEventListener('input', (e) => { color = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(css, 'text-shadow CSS'));
  }
  render();
}

function mountCssButton(container) {
  let label = 'Launch Studio →';
  let bg = '#0038ff';
  let px = 22;
  let py = 12;
  let radius = 10;
  function render() {
    const css = `.plinth-cta {\n  padding: ${py}px ${px}px;\n  background: ${bg};\n  color: #ffffff;\n  font-weight: 700;\n  border: 2px solid #1a1a1a;\n  border-radius: ${radius}px;\n  box-shadow: 4px 4px 0 #1a1a1a;\n  cursor: pointer;\n}`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:2.5rem;border:2px solid var(--fg);border-radius:14px;display:grid;place-items:center;" class="dot-surface">
            <button type="button" style="padding:${py}px ${px}px;background:${bg};color:#fff;font-weight:700;border:2px solid #1a1a1a;border-radius:${radius}px;box-shadow:4px 4px 0 #1a1a1a;">${esc(label)}</button>
          </div>
          <div class="tool-code-panel" style="margin-top:1rem;border-radius:10px;border:1.5px solid var(--fg);"><pre class="tool-code-pre">${esc(css)}</pre></div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Label</span></div><input type="text" class="plinth-input" value="${esc(label)}" data-l /></div>
          <div class="control-group"><div class="control-label-row"><span>Fill</span></div><input type="color" value="${bg}" data-bg /></div>
          <div class="control-group"><div class="control-label-row"><span>Padding X</span></div><input type="range" min="10" max="48" value="${px}" data-px /></div>
          <div class="control-group"><div class="control-label-row"><span>Radius</span></div><input type="range" min="0" max="32" value="${radius}" data-r /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Button CSS</button>
        </div>
      </div>
    `;
    container.querySelector('[data-l]').addEventListener('input', (e) => { label = e.target.value; render(); });
    container.querySelector('[data-bg]').addEventListener('input', (e) => { bg = e.target.value; render(); });
    container.querySelector('[data-px]').addEventListener('input', (e) => { px = Number(e.target.value); render(); });
    container.querySelector('[data-r]').addEventListener('input', (e) => { radius = Number(e.target.value); render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(css, 'Button CSS'));
  }
  render();
}

function mountBorderRadius(container) {
  let tl = 24;
  let tr = 6;
  let br = 24;
  let bl = 6;
  function render() {
    const css = `border-radius: ${tl}px ${tr}px ${br}px ${bl}px;`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:2rem;border:2px solid var(--fg);border-radius:14px;display:grid;place-items:center;" class="dot-surface">
            <div style="width:170px;height:130px;background:var(--pink);border:3px solid #1a1a1a;box-shadow:5px 5px 0 #1a1a1a;border-radius:${tl}px ${tr}px ${br}px ${bl}px;"></div>
          </div>
          <div class="tool-code-panel" style="margin-top:1rem;border-radius:10px;border:1.5px solid var(--fg);"><pre class="tool-code-pre">${esc(css)}</pre></div>
        </div>
        <div class="engine-side-pane">
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Top Left</span><span>${tl}px</span></div><input type="range" min="0" max="64" value="${tl}" data-c="tl" /></div>
            <div class="control-group"><div class="control-label-row"><span>Top Right</span><span>${tr}px</span></div><input type="range" min="0" max="64" value="${tr}" data-c="tr" /></div>
            <div class="control-group"><div class="control-label-row"><span>Bottom Right</span><span>${br}px</span></div><input type="range" min="0" max="64" value="${br}" data-c="br" /></div>
            <div class="control-group"><div class="control-label-row"><span>Bottom Left</span><span>${bl}px</span></div><input type="range" min="0" max="64" value="${bl}" data-c="bl" /></div>
          </div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy border-radius</button>
        </div>
      </div>
    `;
    container.querySelectorAll('[data-c]').forEach((el) =>
      el.addEventListener('input', () => {
        const k = el.getAttribute('data-c');
        const v = Number(el.value);
        if (k === 'tl') tl = v;
        if (k === 'tr') tr = v;
        if (k === 'br') br = v;
        if (k === 'bl') bl = v;
        render();
      })
    );
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(css, 'border-radius CSS'));
  }
  render();
}

function mountColorBlind(container) {
  let colors = ['#0038ff', '#ffd84d', '#ff4d8d', '#00a86b'];
  const filters = [
    ['Normal Vision', 'none'],
    ['Protanopia (Red-Blind)', 'grayscale(0.35) sepia(0.3)'],
    ['Deuteranopia (Green-Blind)', 'sepia(0.45) hue-rotate(-15deg)'],
    ['Tritanopia (Blue-Blind)', 'hue-rotate(40deg) saturate(0.75)'],
    ['Achromatopsia (Monochrome)', 'grayscale(1)'],
  ];
  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;flex-direction:column;gap:0.7rem;">
            ${filters
              .map(
                ([name, flt]) => `
              <div style="padding:0.75rem;border:2px solid var(--fg);border-radius:10px;background:var(--solid);">
                <div class="font-mono" style="font-size:0.74rem;margin-bottom:0.4rem;">${name}</div>
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.4rem;filter:${flt};">
                  ${colors.map((c) => `<div style="height:38px;background:${c};border:1.5px solid #1a1a1a;border-radius:6px;"></div>`).join('')}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-label-row"><span>Test Swatches</span></div>
          ${colors.map((c, idx) => `<input type="color" value="${c}" data-ci="${idx}" style="width:100%;height:38px;" />`).join('')}
        </div>
      </div>
    `;
    container.querySelectorAll('[data-ci]').forEach((el) =>
      el.addEventListener('input', () => {
        colors[Number(el.getAttribute('data-ci'))] = el.value;
        render();
      })
    );
  }
  render();
}
