import { copyWithToast, downloadBlob, showToast } from '../components/Toast.js';
import { saveToStash } from '../components/StashDrawer.js';

const PRESETS = [
  {
    name: 'Backbencher Strip',
    state: {
      mode: 'both',
      marqueeItems: 'ZERO UPLOADS, LOCAL FIRST, HARD SHADOWS, SVG EXPORT, PLINTHR STUDIO',
      separator: '✦',
      speed: 14,
      direction: 'left',
      pauseOnHover: true,
      marqueeBg: '#1a1a1a',
      marqueeInk: '#ffd84d',
      badgeLabel: 'LOCAL ONLY',
      badgeTag: 'v1.0',
      badgeShape: 'pill',
      badgeTilt: -3,
      badgeBg: '#ffd84d',
      badgeInk: '#1a1a1a',
      borderColor: '#1a1a1a',
      shadowOffset: 5,
      uppercase: true,
    },
  },
  {
    name: 'Drop Alert',
    state: {
      mode: 'both',
      marqueeItems: 'NEW RELEASE, BUILT IN BROWSER, COPY CSS, DOWNLOAD PNG',
      separator: '→',
      speed: 11,
      direction: 'left',
      pauseOnHover: true,
      marqueeBg: '#0038ff',
      marqueeInk: '#ffffff',
      badgeLabel: 'SHIP IT NOW',
      badgeTag: 'HOT',
      badgeShape: 'slanted',
      badgeTilt: -5,
      badgeBg: '#ff4d8d',
      badgeInk: '#ffffff',
      borderColor: '#1a1a1a',
      shadowOffset: 6,
      uppercase: true,
    },
  },
  {
    name: 'Acid Seal',
    state: {
      mode: 'badge',
      marqueeItems: 'ACID EDITION, NEO BRUTAL, ZERO TRACKERS',
      separator: '■',
      speed: 16,
      direction: 'left',
      pauseOnHover: true,
      marqueeBg: '#1a1a1a',
      marqueeInk: '#d9ff4d',
      badgeLabel: 'VERIFIED 100%',
      badgeTag: 'OK',
      badgeShape: 'seal',
      badgeTilt: 4,
      badgeBg: '#d9ff4d',
      badgeInk: '#1a1a1a',
      borderColor: '#1a1a1a',
      shadowOffset: 6,
      uppercase: true,
    },
  },
  {
    name: 'Chamfer Tag',
    state: {
      mode: 'badge',
      marqueeItems: 'SYSTEM SPEC, DESIGN TOKENS',
      separator: '//',
      speed: 15,
      direction: 'right',
      pauseOnHover: true,
      marqueeBg: '#f4f4f4',
      marqueeInk: '#1a1a1a',
      badgeLabel: 'OPEN SOURCE',
      badgeTag: 'MIT',
      badgeShape: 'chamfer',
      badgeTilt: -2,
      badgeBg: '#ffffff',
      badgeInk: '#1a1a1a',
      borderColor: '#0038ff',
      shadowOffset: 5,
      uppercase: true,
    },
  },
];

const DEFAULT_STATE = { ...PRESETS[0].state };

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function createMarqueeBadgeMaker() {
  const section = document.createElement('section');
  section.className = 'tool-section';
  section.id = 'tool-marquee';
  section.dataset.category = 'components';

  let state = { ...DEFAULT_STATE };

  function getParsedItems() {
    const raw = state.marqueeItems
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return raw.length ? raw : ['PLINTHR STUDIO'];
  }

  function getBadgeShapeCss() {
    if (state.badgeShape === 'pill') return 'border-radius: 999px;';
    if (state.badgeShape === 'chamfer') return 'border-radius: 6px; clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);';
    if (state.badgeShape === 'seal') return 'border-radius: 18px; border-style: dashed;';
    return 'border-radius: 4px;';
  }

  function generateBadgeSvg() {
    const label = state.uppercase ? state.badgeLabel.toUpperCase() : state.badgeLabel;
    const tag = state.uppercase ? state.badgeTag.toUpperCase() : state.badgeTag;
    const w = Math.max(200, (label.length + tag.length) * 11 + 64);
    const h = 68;
    const rx = state.badgeShape === 'pill' ? 28 : state.badgeShape === 'seal' ? 16 : 6;
    const off = state.shadowOffset;

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w + off + 16}" height="${h + off + 16}" viewBox="0 0 ${w + off + 16} ${h + off + 16}">
  <g transform="translate(8, 8) rotate(${state.badgeTilt} ${w / 2} ${h / 2})">
    <rect x="${off}" y="${off}" width="${w}" height="${h}" rx="${rx}" fill="${state.borderColor}" />
    <rect x="0" y="0" width="${w}" height="${h}" rx="${rx}" fill="${state.badgeBg}" stroke="${state.borderColor}" stroke-width="3" />
    <text x="20" y="40" font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="800" fill="${state.badgeInk}">${escapeHtml(label)}</text>
    ${
      tag
        ? `<rect x="${w - 64}" y="17" width="48" height="34" rx="8" fill="${state.borderColor}" />
    <text x="${w - 40}" y="39" text-anchor="middle" font-family="monospace" font-size="13" font-weight="700" fill="${state.badgeBg}">${escapeHtml(tag)}</text>`
        : ''
    }
  </g>
</svg>`;
  }

  function generateExportHtmlCss() {
    const items = getParsedItems();
    const spanList = items
      .map((item) => `      <span>${escapeHtml(item)}</span><span class="sep">${escapeHtml(state.separator)}</span>`)
      .join('\n');

    const marqueeCss =
      state.mode === 'badge'
        ? ''
        : `.plinth-marquee {
  overflow: hidden;
  background: ${state.marqueeBg};
  color: ${state.marqueeInk};
  border: 2px solid ${state.borderColor};
  padding: 12px 0;
  font-family: ui-monospace, monospace;
  font-weight: 700;
  text-transform: uppercase;
}
.plinth-marquee-track {
  display: flex;
  gap: 24px;
  width: max-content;
  animation: plinth-scroll ${state.speed}s linear infinite ${state.direction === 'right' ? 'reverse' : 'normal'};
}
${state.pauseOnHover ? `.plinth-marquee:hover .plinth-marquee-track { animation-play-state: paused; }\n` : ''}@keyframes plinth-scroll {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}\n\n`;

    const badgeCss =
      state.mode === 'marquee'
        ? ''
        : `.plinth-sticker {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 18px;
  background: ${state.badgeBg};
  color: ${state.badgeInk};
  border: 2.5px solid ${state.borderColor};
  ${getBadgeShapeCss()}
  box-shadow: ${state.shadowOffset}px ${state.shadowOffset}px 0 ${state.borderColor};
  transform: rotate(${state.badgeTilt}deg);
  font-weight: 800;
  ${state.uppercase ? 'text-transform: uppercase;' : ''}
}
.plinth-sticker-tag {
  padding: 3px 8px;
  background: ${state.borderColor};
  color: ${state.badgeBg};
  border-radius: 6px;
  font-family: ui-monospace, monospace;
  font-size: 0.78em;
}`;

    const marqueeHtml =
      state.mode === 'badge'
        ? ''
        : `<div class="plinth-marquee">
  <div class="plinth-marquee-track">
${spanList}
${spanList}
  </div>
</div>\n\n`;

    const badgeHtml =
      state.mode === 'marquee'
        ? ''
        : `<div class="plinth-sticker">
  <span>${escapeHtml(state.badgeLabel)}</span>
  ${state.badgeTag ? `<span class="plinth-sticker-tag">${escapeHtml(state.badgeTag)}</span>` : ''}
</div>`;

    return `<style>\n${marqueeCss}${badgeCss}\n</style>\n\n${marqueeHtml}${badgeHtml}`.trim();
  }

  function updateLivePreview() {
    const items = getParsedItems();
    const marqueeEl = section.querySelector('[data-live-marquee]');
    const trackEl = section.querySelector('[data-live-track]');
    const badgeEl = section.querySelector('[data-live-badge]');
    const codeEl = section.querySelector('[data-marquee-code]');

    if (marqueeEl && trackEl) {
      marqueeEl.style.display = state.mode === 'badge' ? 'none' : 'block';
      marqueeEl.style.background = state.marqueeBg;
      marqueeEl.style.color = state.marqueeInk;
      marqueeEl.style.borderColor = state.borderColor;
      trackEl.style.animationDuration = `${state.speed}s`;
      trackEl.style.animationDirection = state.direction === 'right' ? 'reverse' : 'normal';
      marqueeEl.classList.toggle('pause-hover', state.pauseOnHover);

      const strip = items
        .map(
          (t) =>
            `<span style="white-space:nowrap;">${escapeHtml(t)}</span><span style="opacity:0.65;">${escapeHtml(state.separator)}</span>`
        )
        .join('');
      trackEl.innerHTML = strip + strip;
    }

    if (badgeEl) {
      badgeEl.style.display = state.mode === 'marquee' ? 'none' : 'inline-flex';
      badgeEl.style.background = state.badgeBg;
      badgeEl.style.color = state.badgeInk;
      badgeEl.style.border = `2.5px solid ${state.borderColor}`;
      badgeEl.style.boxShadow = `${state.shadowOffset}px ${state.shadowOffset}px 0 ${state.borderColor}`;
      badgeEl.style.transform = `rotate(${state.badgeTilt}deg) ${state.badgeShape === 'slanted' ? 'skewX(-10deg)' : ''}`;
      badgeEl.style.textTransform = state.uppercase ? 'uppercase' : 'none';
      badgeEl.style.borderRadius =
        state.badgeShape === 'pill' ? '999px' : state.badgeShape === 'seal' ? '18px' : '6px';
      badgeEl.style.borderStyle = state.badgeShape === 'seal' ? 'dashed' : 'solid';
      badgeEl.style.clipPath =
        state.badgeShape === 'chamfer'
          ? 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)'
          : 'none';

      badgeEl.innerHTML = `
        <span style="font-weight:800;font-size:1.05rem;letter-spacing:-0.02em;">${escapeHtml(state.badgeLabel)}</span>
        ${
          state.badgeTag
            ? `<span class="font-mono" style="padding:0.2rem 0.5rem;border-radius:6px;background:${state.borderColor};color:${state.badgeBg};font-size:0.74rem;font-weight:700;">${escapeHtml(state.badgeTag)}</span>`
            : ''
        }
      `;
    }

    if (codeEl) codeEl.textContent = generateExportHtmlCss();
    const speedVal = section.querySelector('[data-val="speed"]');
    if (speedVal) speedVal.textContent = `${state.speed}s`;
    const tiltVal = section.querySelector('[data-val="badgeTilt"]');
    if (tiltVal) tiltVal.textContent = `${state.badgeTilt}°`;
    const shadowVal = section.querySelector('[data-val="shadowOffset"]');
    if (shadowVal) shadowVal.textContent = `${state.shadowOffset}px`;
  }

  function render() {
    section.innerHTML = `
      <div class="tool-banner">
        <div class="tool-banner-left">
          <div class="tool-index-badge" style="background:var(--fg);color:var(--yellow);">06</div>
          <div>
            <h2 class="tool-title">Marquee &amp; Sticker Badge Maker</h2>
            <p class="tool-desc">Build kinetic neo-brutalist tickers and tilted sticker badges with standalone HTML/CSS &amp; SVG export.</p>
          </div>
        </div>
        <div class="tool-banner-actions">
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-mq-copy>Copy HTML/CSS</button>
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--yellow" data-mq-svg>↓ Badge .SVG</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-mq-stash>★ Stash</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-mq-reset>Reset</button>
        </div>
      </div>

      <div class="tool-body">
        <div class="tool-stage-col">
          <div class="tool-stage-toolbar">
            <span class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">PRESETS</span>
            <div class="preset-strip">
              ${PRESETS.map((p, i) => `<button type="button" class="seg-btn" data-mq-preset="${i}">${p.name}</button>`).join('')}
            </div>
          </div>

          <div class="tool-stage dot-surface" style="flex-direction:column;gap:2rem;padding:1.5rem 0;">
            <div
              data-live-marquee
              style="width:100%;overflow:hidden;border-top:2px solid;border-bottom:2px solid;padding:0.7rem 0;font-family:var(--font-mono);font-size:0.86rem;font-weight:700;text-transform:uppercase;"
            >
              <div data-live-track style="display:flex;gap:1.25rem;width:max-content;animation:plinth-marquee 14s linear infinite;"></div>
            </div>

            <div
              data-live-badge
              style="display:inline-flex;align-items:center;gap:0.65rem;padding:0.65rem 1.1rem;transition:transform 0.15s ease;"
            ></div>
          </div>

          <div class="tool-code-panel">
            <div class="tool-code-head">
              <span class="tool-code-label">Standalone HTML + CSS</span>
              <button type="button" class="seg-btn" data-mq-copy-inline>Copy</button>
            </div>
            <pre class="tool-code-pre" data-marquee-code></pre>
          </div>
        </div>

        <div class="tool-controls-col">
          <div class="control-group">
            <div class="control-label-row"><span>Component Output</span></div>
            <div class="segmented-group">
              <button type="button" class="seg-btn ${state.mode === 'both' ? 'is-active' : ''}" data-mq-mode="both">Both</button>
              <button type="button" class="seg-btn ${state.mode === 'marquee' ? 'is-active' : ''}" data-mq-mode="marquee">Marquee Only</button>
              <button type="button" class="seg-btn ${state.mode === 'badge' ? 'is-active' : ''}" data-mq-mode="badge">Badge Only</button>
            </div>
          </div>

          ${
            state.mode !== 'badge'
              ? `<div class="control-group">
                  <div class="control-label-row"><span>Marquee Items (comma-separated)</span></div>
                  <input type="text" class="plinth-input" value="${escapeHtml(state.marqueeItems)}" data-text="marqueeItems" />
                </div>
                <div class="control-row-2">
                  <div class="control-group">
                    <div class="control-label-row"><span>Separator</span></div>
                    <select class="plinth-select" data-select="separator">
                      ${['✦', '//', '→', '■', '★'].map((sep) => `<option value="${sep}" ${state.separator === sep ? 'selected' : ''}>${sep}</option>`).join('')}
                    </select>
                  </div>
                  <div class="control-group">
                    <div class="control-label-row"><span>Loop Duration</span><span class="control-val" data-val="speed">${state.speed}s</span></div>
                    <input type="range" min="4" max="30" value="${state.speed}" data-input="speed" />
                  </div>
                </div>
                <div class="control-row-2">
                  <div class="control-group">
                    <div class="control-label-row"><span>Marquee BG</span></div>
                    <div class="color-field">
                      <input type="color" value="${state.marqueeBg}" data-color="marqueeBg" />
                      <input type="text" class="plinth-input font-mono" value="${state.marqueeBg}" data-hex="marqueeBg" />
                    </div>
                  </div>
                  <div class="control-group">
                    <div class="control-label-row"><span>Marquee Ink</span></div>
                    <div class="color-field">
                      <input type="color" value="${state.marqueeInk}" data-color="marqueeInk" />
                      <input type="text" class="plinth-input font-mono" value="${state.marqueeInk}" data-hex="marqueeInk" />
                    </div>
                  </div>
                </div>
                <div class="control-row-2">
                  <div class="segmented-group">
                    <button type="button" class="seg-btn ${state.direction === 'left' ? 'is-active' : ''}" data-dir="left">← Left</button>
                    <button type="button" class="seg-btn ${state.direction === 'right' ? 'is-active' : ''}" data-dir="right">Right →</button>
                  </div>
                  <label class="toggle-check">
                    <input type="checkbox" ${state.pauseOnHover ? 'checked' : ''} data-check="pauseOnHover" />
                    <span>Pause on hover</span>
                  </label>
                </div>`
              : ''
          }

          ${
            state.mode !== 'marquee'
              ? `<div style="border-top:${state.mode === 'both' ? '1.5px dashed var(--line-2)' : 'none'};padding-top:${state.mode === 'both' ? '0.75rem' : '0'};display:flex;flex-direction:column;gap:0.75rem;">
                  <div class="control-row-2">
                    <div class="control-group">
                      <div class="control-label-row"><span>Sticker Label</span></div>
                      <input type="text" class="plinth-input" value="${escapeHtml(state.badgeLabel)}" data-text="badgeLabel" />
                    </div>
                    <div class="control-group">
                      <div class="control-label-row"><span>Sub-Tag</span></div>
                      <input type="text" class="plinth-input font-mono" value="${escapeHtml(state.badgeTag)}" data-text="badgeTag" />
                    </div>
                  </div>

                  <div class="control-group">
                    <div class="control-label-row"><span>Badge Shape</span></div>
                    <div class="segmented-group">
                      ${[
                        ['pill', 'Pill'],
                        ['chamfer', 'Chamfered'],
                        ['seal', 'Dashed Seal'],
                        ['slanted', 'Slanted'],
                      ]
                        .map(
                          ([id, label]) =>
                            `<button type="button" class="seg-btn ${state.badgeShape === id ? 'is-active' : ''}" data-shape="${id}">${label}</button>`
                        )
                        .join('')}
                    </div>
                  </div>

                  <div class="control-row-2">
                    <div class="control-group">
                      <div class="control-label-row"><span>Tilt</span><span class="control-val" data-val="badgeTilt">${state.badgeTilt}°</span></div>
                      <input type="range" min="-12" max="12" value="${state.badgeTilt}" data-input="badgeTilt" />
                    </div>
                    <div class="control-group">
                      <div class="control-label-row"><span>Hard Shadow</span><span class="control-val" data-val="shadowOffset">${state.shadowOffset}px</span></div>
                      <input type="range" min="0" max="10" value="${state.shadowOffset}" data-input="shadowOffset" />
                    </div>
                  </div>

                  <div class="control-row-2">
                    <div class="control-group">
                      <div class="control-label-row"><span>Badge Fill</span></div>
                      <div class="color-field">
                        <input type="color" value="${state.badgeBg}" data-color="badgeBg" />
                        <input type="text" class="plinth-input font-mono" value="${state.badgeBg}" data-hex="badgeBg" />
                      </div>
                    </div>
                    <div class="control-group">
                      <div class="control-label-row"><span>Badge Ink</span></div>
                      <div class="color-field">
                        <input type="color" value="${state.badgeInk}" data-color="badgeInk" />
                        <input type="text" class="plinth-input font-mono" value="${state.badgeInk}" data-hex="badgeInk" />
                      </div>
                    </div>
                  </div>

                  <div class="control-row-2">
                    <div class="control-group">
                      <div class="control-label-row"><span>Border &amp; Shadow</span></div>
                      <div class="color-field">
                        <input type="color" value="${state.borderColor}" data-color="borderColor" />
                        <input type="text" class="plinth-input font-mono" value="${state.borderColor}" data-hex="borderColor" />
                      </div>
                    </div>
                    <div class="control-group" style="justify-content:flex-end;">
                      <label class="toggle-check">
                        <input type="checkbox" ${state.uppercase ? 'checked' : ''} data-check="uppercase" />
                        <span>Uppercase Text</span>
                      </label>
                    </div>
                  </div>
                </div>`
              : ''
          }
        </div>
      </div>

      <div class="tool-status-bar">
        <span>Component mode: ${state.mode} · ${state.badgeShape} badge (${state.badgeTilt}°)</span>
        <span>Zero JS required for exported marquee CSS</span>
      </div>
    `;

    // Add pause-on-hover scoped style
    let styleTag = section.querySelector('#marquee-hover-style');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'marquee-hover-style';
      section.appendChild(styleTag);
    }
    styleTag.textContent = `#tool-marquee [data-live-marquee].pause-hover:hover [data-live-track] { animation-play-state: paused !important; }`;

    updateLivePreview();
    bindEvents();
  }

  function bindEvents() {
    section.querySelectorAll('[data-mq-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.getAttribute('data-mq-mode');
        render();
      });
    });

    section.querySelectorAll('[data-mq-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = PRESETS[Number(btn.getAttribute('data-mq-preset'))];
        state = { ...p.state };
        render();
        showToast(`Applied "${p.name}" preset`, 'info');
      });
    });

    section.querySelectorAll('[data-shape]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.badgeShape = btn.getAttribute('data-shape');
        render();
      });
    });

    section.querySelectorAll('[data-dir]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.direction = btn.getAttribute('data-dir');
        render();
      });
    });

    section.querySelectorAll('[data-text]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.getAttribute('data-text')] = el.value;
        updateLivePreview();
      });
    });

    section.querySelectorAll('[data-input]').forEach((el) => {
      el.addEventListener('input', () => {
        state[el.getAttribute('data-input')] = Number(el.value);
        updateLivePreview();
      });
    });

    section.querySelectorAll('[data-select]').forEach((el) => {
      el.addEventListener('change', () => {
        state[el.getAttribute('data-select')] = el.value;
        updateLivePreview();
      });
    });

    section.querySelectorAll('[data-color]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.getAttribute('data-color');
        state[key] = el.value;
        const hex = section.querySelector(`[data-hex="${key}"]`);
        if (hex) hex.value = el.value;
        updateLivePreview();
      });
    });

    section.querySelectorAll('[data-hex]').forEach((el) => {
      el.addEventListener('change', () => {
        const key = el.getAttribute('data-hex');
        if (/^#[0-9a-fA-F]{6}$/.test(el.value.trim())) {
          state[key] = el.value.trim();
          const col = section.querySelector(`[data-color="${key}"]`);
          if (col) col.value = state[key];
          updateLivePreview();
        }
      });
    });

    section.querySelectorAll('[data-check]').forEach((el) => {
      el.addEventListener('change', () => {
        state[el.getAttribute('data-check')] = el.checked;
        updateLivePreview();
      });
    });

    const copyFn = () => copyWithToast(generateExportHtmlCss(), 'HTML & CSS');
    section.querySelector('[data-mq-copy]')?.addEventListener('click', copyFn);
    section.querySelector('[data-mq-copy-inline]')?.addEventListener('click', copyFn);

    section.querySelector('[data-mq-svg]')?.addEventListener('click', () => {
      downloadBlob(generateBadgeSvg(), 'plinthr-sticker-badge.svg', 'image/svg+xml;charset=utf-8');
    });

    section.querySelector('[data-mq-stash]')?.addEventListener('click', () => {
      saveToStash({
        toolId: 'marquee',
        toolLabel: 'Marquee & Badge',
        title: `${state.badgeLabel} (${state.badgeShape})`,
        summary: `${state.mode} · ${state.marqueeItems.split(',').length} ticker items`,
        swatch: state.badgeBg,
        payload: { ...state },
        code: generateExportHtmlCss(),
      });
    });

    section.querySelector('[data-mq-reset]')?.addEventListener('click', () => {
      state = { ...DEFAULT_STATE };
      render();
      showToast('Reset Marquee & Badge Maker', 'info');
    });
  }

  render();

  return {
    id: 'marquee',
    element: section,
    category: 'components',
    loadState(payload) {
      state = { ...DEFAULT_STATE, ...payload };
      render();
    },
  };
}
