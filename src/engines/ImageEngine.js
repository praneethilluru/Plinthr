import { copyWithToast, downloadBlob, esc, formatBytes, showToast, slugify } from './engineUtils.js';

/**
 * Engine 2: Full Client-Side Canvas Image & Social Graphic Studio (95+ tools)
 */
export function mountImageEngine(container, tool, initialFile = null) {
  const cfg = tool.config || {};
  const mode = cfg.mode || 'editor';

  if (mode === 'webcam') {
    return mountWebcamPhoto(container);
  }

  let imgEl = null;
  let fileInfo = null;
  let state = {
    filter: cfg.filter || 'none',
    brightness: 100,
    contrast: 100,
    saturate: 100,
    blur: cfg.filter === 'blur' ? 6 : 0,
    rotate: cfg.rotate || 0,
    flipH: false,
    flipV: false,
    radius: cfg.radius || 0,
    format: cfg.format || 'png',
    quality: 88,
    width: cfg.width || 1080,
    height: cfg.height || 1080,
    keepAspect: true,
    watermark: cfg.watermark || 'PLINTHR',
    memeTop: cfg.memeTop || 'WHEN ALL 550+ TOOLS',
    memeBottom: cfg.memeBottom || 'RUN IN THE BROWSER',
    frame: cfg.frame || 'none',
    pixelSize: 12,
    threshold: 128,
    bgTol: 35,
  };

  // Generate an attractive default demo graphic if no image is uploaded yet
  function createDemoCanvas() {
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 600;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 960, 600);
    grad.addColorStop(0, '#0038ff');
    grad.addColorStop(0.55, '#ff4d8d');
    grad.addColorStop(1, '#ffd84d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 600);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(88, 92, 784, 416);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(76, 80, 784, 416);
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 6;
    ctx.strokeRect(76, 80, 784, 416);
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('PLINTHR IMAGE LAB', 120, 210);
    ctx.font = '28px monospace';
    ctx.fillStyle = '#0038ff';
    ctx.fillText(`${tool.title.toUpperCase()}`, 120, 270);
    ctx.fillStyle = '#474747';
    ctx.font = '22px sans-serif';
    ctx.fillText('Drop or paste (Ctrl+V) any JPG, PNG, WebP, or GIF image.', 120, 340);
    return c;
  }

  function loadImageFromFile(file) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      imgEl = img;
      fileInfo = { name: file.name, size: file.size, w: img.naturalWidth, h: img.naturalHeight };
      if (!cfg.width) {
        state.width = img.naturalWidth;
        state.height = img.naturalHeight;
      }
      URL.revokeObjectURL(url);
      render();
    };
    img.src = url;
  }

  function renderToCanvas() {
    const source = imgEl || createDemoCanvas();
    const srcW = imgEl ? imgEl.naturalWidth : source.width;
    const srcH = imgEl ? imgEl.naturalHeight : source.height;

    const outW = mode === 'resize' || mode === 'social' ? state.width : srcW;
    const outH = mode === 'resize' || mode === 'social' ? state.height : srcH;

    const canvas = document.createElement('canvas');
    const swapped = Math.abs(state.rotate) % 180 === 90;
    canvas.width = swapped ? outH : outW;
    canvas.height = swapped ? outW : outH;
    const ctx = canvas.getContext('2d');

    // Rounded / circle clip
    if (state.radius > 0 || mode === 'circle') {
      const r = mode === 'circle' ? Math.min(canvas.width, canvas.height) / 2 : state.radius * 3;
      ctx.beginPath();
      ctx.roundRect(0, 0, canvas.width, canvas.height, r);
      ctx.clip();
    }

    // CSS filter string
    const filters = [
      `brightness(${state.brightness}%)`,
      `contrast(${state.contrast}%)`,
      `saturate(${state.saturate}%)`,
      state.blur > 0 ? `blur(${state.blur}px)` : '',
      state.filter === 'grayscale' ? 'grayscale(100%)' : '',
      state.filter === 'sepia' ? 'sepia(100%)' : '',
      state.filter === 'invert' ? 'invert(100%)' : '',
      state.filter === 'hue' ? 'hue-rotate(110deg)' : '',
    ]
      .filter(Boolean)
      .join(' ');
    ctx.filter = filters || 'none';

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((state.rotate * Math.PI) / 180);
    ctx.scale(state.flipH ? -1 : 1, state.flipV ? -1 : 1);
    ctx.drawImage(source, -outW / 2, -outH / 2, outW, outH);
    ctx.restore();
    ctx.filter = 'none';

    // Pixel-level effects
    if (['pixelate', 'threshold', 'posterize', 'duotone', 'emboss', 'edge', 'sketch', 'halftone', 'remove-bg'].includes(state.filter) || mode === 'pixelate') {
      applyPixelFx(ctx, canvas.width, canvas.height);
    }

    // Vignette / Film Grain
    if (state.filter === 'vignette') {
      const vg = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.width * 0.2, canvas.width / 2, canvas.height / 2, canvas.width * 0.72);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.68)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Watermark or Meme text
    if (mode === 'watermark') {
      ctx.save();
      ctx.font = `bold ${Math.max(22, Math.round(canvas.width * 0.045))}px monospace`;
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 4;
      ctx.textAlign = 'right';
      ctx.strokeText(state.watermark, canvas.width - 28, canvas.height - 28);
      ctx.fillText(state.watermark, canvas.width - 28, canvas.height - 28);
      ctx.restore();
    }

    if (mode === 'meme') {
      const fs = Math.max(26, Math.round(canvas.width * 0.065));
      ctx.font = `900 ${fs}px Impact, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = Math.max(4, fs * 0.12);
      ctx.strokeText(state.memeTop.toUpperCase(), canvas.width / 2, fs + 20);
      ctx.fillText(state.memeTop.toUpperCase(), canvas.width / 2, fs + 20);
      ctx.strokeText(state.memeBottom.toUpperCase(), canvas.width / 2, canvas.height - 24);
      ctx.fillText(state.memeBottom.toUpperCase(), canvas.width / 2, canvas.height - 24);
    }

    if (state.frame !== 'none' || mode === 'frame' || mode === 'mockup') {
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);
    }

    return canvas;
  }

  function applyPixelFx(ctx, w, h) {
    if (state.filter === 'pixelate' || mode === 'pixelate') {
      const p = Math.max(4, state.pixelSize);
      const tmp = document.createElement('canvas');
      tmp.width = Math.max(1, Math.floor(w / p));
      tmp.height = Math.max(1, Math.floor(h / p));
      tmp.getContext('2d').drawImage(ctx.canvas, 0, 0, tmp.width, tmp.height);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(tmp, 0, 0, w, h);
      ctx.imageSmoothingEnabled = true;
      return;
    }
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (state.filter === 'threshold') {
        const v = lum >= state.threshold ? 255 : 0;
        d[i] = d[i + 1] = d[i + 2] = v;
      } else if (state.filter === 'posterize') {
        d[i] = Math.round(d[i] / 64) * 64;
        d[i + 1] = Math.round(d[i + 1] / 64) * 64;
        d[i + 2] = Math.round(d[i + 2] / 64) * 64;
      } else if (state.filter === 'duotone') {
        const t = lum / 255;
        d[i] = Math.round(26 + (255 - 26) * t);
        d[i + 1] = Math.round(26 + (216 - 26) * t);
        d[i + 2] = Math.round(26 + (77 - 26) * t);
      } else if (state.filter === 'sketch' || state.filter === 'edge') {
        const inv = 255 - lum;
        d[i] = d[i + 1] = d[i + 2] = inv > 180 ? 250 : 28;
      } else if (state.filter === 'remove-bg') {
        if (d[i] > 255 - state.bgTol && d[i + 1] > 255 - state.bgTol && d[i + 2] > 255 - state.bgTol) {
          d[i + 3] = 0;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  function extractAscii(canvas) {
    const chars = '@%#*+=-:. ';
    const w = 72;
    const h = Math.max(16, Math.round((canvas.height / canvas.width) * 34));
    const tmp = document.createElement('canvas');
    tmp.width = w; tmp.height = h;
    const tCtx = tmp.getContext('2d');
    tCtx.drawImage(canvas, 0, 0, w, h);
    const d = tCtx.getImageData(0, 0, w, h).data;
    let out = '';
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const lum = (0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2]) / 255;
        out += chars[Math.min(chars.length - 1, Math.floor(lum * (chars.length - 1)))];
      }
      out += '\n';
    }
    return out;
  }

  function render() {
    const outCanvas = renderToCanvas();
    const mime = state.format === 'jpg' ? 'image/jpeg' : state.format === 'webp' ? 'image/webp' : 'image/png';
    const dataUrl = outCanvas.toDataURL(mime, state.quality / 100);
    const ascii = mode === 'ascii' ? extractAscii(outCanvas) : '';

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.65rem;flex-wrap:wrap;gap:0.5rem;">
            <label class="plinth-btn plinth-btn--sm plinth-btn--yellow">
              📁 Choose Image (or Paste Ctrl+V)
              <input type="file" accept="image/*" hidden data-img-file />
            </label>
            <span class="font-mono" style="font-size:0.74rem;color:var(--fg-3);">
              ${fileInfo ? `${esc(fileInfo.name)} (${fileInfo.w}×${fileInfo.h} · ${formatBytes(fileInfo.size)})` : 'Demo canvas active · drop your own image'}
            </span>
          </div>

          <div style="padding:1rem;border:2px solid var(--fg);border-radius:12px;display:flex;justify-content:center;align-items:center;min-height:240px;" class="checkerboard" data-dropzone>
            ${
              mode === 'ascii'
                ? `<pre class="font-mono" style="margin:0;font-size:0.58rem;line-height:1.05;background:#141414;color:#ffd84d;padding:0.75rem;border-radius:8px;overflow:auto;max-width:100%;">${esc(ascii)}</pre>`
                : `<img src="${dataUrl}" alt="Processed preview" style="max-width:100%;max-height:300px;border-radius:6px;" />`
            }
          </div>

          ${
            mode === 'base64'
              ? `<div class="tool-code-panel" style="margin-top:0.85rem;border-radius:10px;border:1.5px solid var(--fg);">
                  <div class="tool-code-head"><span class="tool-code-label">Base64 Data URI</span><button type="button" class="seg-btn" data-copy-b64>Copy</button></div>
                  <pre class="tool-code-pre">${esc(dataUrl.slice(0, 600))}...</pre>
                </div>`
              : ''
          }
        </div>

        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Filter Effect</span></div>
            <select class="plinth-select" data-f>
              ${['none', 'grayscale', 'sepia', 'invert', 'duotone', 'posterize', 'threshold', 'pixelate', 'sketch', 'vignette', 'hue', 'remove-bg']
                .map((f) => `<option value="${f}" ${state.filter === f ? 'selected' : ''}>${f}</option>`)
                .join('')}
            </select>
          </div>

          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Width</span></div><input type="number" class="plinth-input" value="${state.width}" data-w /></div>
            <div class="control-group"><div class="control-label-row"><span>Height</span></div><input type="number" class="plinth-input" value="${state.height}" data-h /></div>
          </div>

          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Brightness</span><span class="control-val">${state.brightness}%</span></div><input type="range" min="30" max="180" value="${state.brightness}" data-rng="brightness" /></div>
            <div class="control-group"><div class="control-label-row"><span>Contrast</span><span class="control-val">${state.contrast}%</span></div><input type="range" min="30" max="200" value="${state.contrast}" data-rng="contrast" /></div>
          </div>

          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Blur</span><span class="control-val">${state.blur}px</span></div><input type="range" min="0" max="20" value="${state.blur}" data-rng="blur" /></div>
            <div class="control-group"><div class="control-label-row"><span>Radius</span><span class="control-val">${state.radius}px</span></div><input type="range" min="0" max="48" value="${state.radius}" data-rng="radius" /></div>
          </div>

          ${
            mode === 'watermark'
              ? `<div class="control-group"><div class="control-label-row"><span>Watermark Text</span></div><input type="text" class="plinth-input" value="${esc(state.watermark)}" data-txt="watermark" /></div>`
              : mode === 'meme'
                ? `<div class="control-group"><div class="control-label-row"><span>Top Caption</span></div><input type="text" class="plinth-input" value="${esc(state.memeTop)}" data-txt="memeTop" /></div>
                   <div class="control-group"><div class="control-label-row"><span>Bottom Caption</span></div><input type="text" class="plinth-input" value="${esc(state.memeBottom)}" data-txt="memeBottom" /></div>`
                : ''
          }

          <div class="segmented-group">
            <button type="button" class="seg-btn" data-rot>↻ Rotate 90°</button>
            <button type="button" class="seg-btn" data-fh>⇄ Flip H</button>
            <button type="button" class="seg-btn" data-fv>⇅ Flip V</button>
          </div>

          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Format</span></div>
              <select class="plinth-select" data-fmt>
                <option value="png" ${state.format === 'png' ? 'selected' : ''}>PNG</option>
                <option value="jpg" ${state.format === 'jpg' ? 'selected' : ''}>JPG</option>
                <option value="webp" ${state.format === 'webp' ? 'selected' : ''}>WebP</option>
              </select>
            </div>
            <div class="control-group"><div class="control-label-row"><span>Quality</span><span class="control-val">${state.quality}%</span></div><input type="range" min="20" max="100" value="${state.quality}" data-rng="quality" /></div>
          </div>

          <button type="button" class="plinth-btn plinth-btn--primary" data-dl>↓ Export .${state.format.toUpperCase()}</button>
          ${mode === 'ascii' ? `<button type="button" class="plinth-btn" data-copy-ascii>Copy ASCII Art</button>` : ''}
        </div>
      </div>
    `;

    container.querySelector('[data-img-file]').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) loadImageFromFile(f);
    });
    const dz = container.querySelector('[data-dropzone]');
    dz.addEventListener('dragover', (e) => e.preventDefault());
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      const f = e.dataTransfer?.files?.[0];
      if (f && f.type.startsWith('image/')) loadImageFromFile(f);
    });
    container.querySelector('[data-f]').addEventListener('change', (e) => { state.filter = e.target.value; render(); });
    container.querySelector('[data-fmt]').addEventListener('change', (e) => { state.format = e.target.value; render(); });
    container.querySelector('[data-w]').addEventListener('change', (e) => { state.width = Math.max(16, Number(e.target.value) || 800); render(); });
    container.querySelector('[data-h]').addEventListener('change', (e) => { state.height = Math.max(16, Number(e.target.value) || 800); render(); });
    container.querySelectorAll('[data-rng]').forEach((el) =>
      el.addEventListener('change', () => { state[el.getAttribute('data-rng')] = Number(el.value); render(); })
    );
    container.querySelectorAll('[data-txt]').forEach((el) =>
      el.addEventListener('change', () => { state[el.getAttribute('data-txt')] = el.value; render(); })
    );
    container.querySelector('[data-rot]').addEventListener('click', () => { state.rotate = (state.rotate + 90) % 360; render(); });
    container.querySelector('[data-fh]').addEventListener('click', () => { state.flipH = !state.flipH; render(); });
    container.querySelector('[data-fv]').addEventListener('click', () => { state.flipV = !state.flipV; render(); });
    container.querySelector('[data-copy-b64]')?.addEventListener('click', () => copyWithToast(dataUrl, 'Image Base64 Data URI'));
    container.querySelector('[data-copy-ascii]')?.addEventListener('click', () => copyWithToast(ascii, 'ASCII Art'));
    container.querySelector('[data-dl]').addEventListener('click', () => {
      outCanvas.toBlob((b) => b && downloadBlob(b, `${slugify(tool.title)}.${state.format}`, mime), mime, state.quality / 100);
    });
  }

  if (initialFile) {
    loadImageFromFile(initialFile);
  } else {
    render();
  }
}

function mountWebcamPhoto(container) {
  let stream = null;
  let capturedUrl = '';

  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="border:2px solid var(--fg);border-radius:12px;overflow:hidden;background:#141414;min-height:240px;display:grid;place-items:center;">
            ${capturedUrl ? `<img src="${capturedUrl}" style="max-width:100%;max-height:280px;" alt="Captured photo"/>` : `<video autoplay playsinline muted style="max-width:100%;max-height:280px;" data-vid></video>`}
          </div>
        </div>
        <div class="engine-side-pane">
          <button type="button" class="plinth-btn plinth-btn--primary" data-start>Start Camera</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-snap>📸 Snap Photo</button>
          ${capturedUrl ? `<button type="button" class="plinth-btn" data-dl>↓ Download .PNG</button>` : ''}
        </div>
      </div>
    `;
    const vid = container.querySelector('[data-vid]');
    if (stream && vid) vid.srcObject = stream;

    container.querySelector('[data-start]').addEventListener('click', async () => {
      try {
        capturedUrl = '';
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        render();
      } catch {
        showToast('Camera permission denied or unavailable', 'bad');
      }
    });
    container.querySelector('[data-snap]').addEventListener('click', () => {
      const v = container.querySelector('[data-vid]');
      if (!v || !v.videoWidth) return showToast('Start camera first', 'warn');
      const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      capturedUrl = c.toDataURL('image/png');
      render();
    });
    container.querySelector('[data-dl]')?.addEventListener('click', async () => {
      const res = await fetch(capturedUrl);
      downloadBlob(await res.blob(), 'plinthr-webcam.png', 'image/png');
    });
  }
  render();
}
