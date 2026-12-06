import { TOOL_CATEGORIES } from '../catalog/toolRegistry.js';
import { mountDesignUnitsEngine } from '../engines/DesignUnitsEngine.js';
import { mountImageEngine } from '../engines/ImageEngine.js';
import { mountPdfEngine } from '../engines/PdfEngine.js';
import { mountDataEngine } from '../engines/DataEngine.js';
import { mountDevCryptoEngine } from '../engines/DevCryptoEngine.js';
import { mountTextMarkdownEngine } from '../engines/TextMarkdownEngine.js';
import { mountCalculatorsEngine } from '../engines/CalculatorsEngine.js';
import { mountQrBarcodeInvoiceEngine } from '../engines/QrBarcodeInvoiceEngine.js';
import { mountFilesMediaEngine } from '../engines/FilesMediaEngine.js';
import { mountResumeOverleafEngine } from '../engines/ResumeOverleafEngine.js';

import { createBlobGenerator } from '../tools/BlobGenerator.js';
import { createShadowBuilder } from '../tools/ShadowBuilder.js';
import { createGradientNoiseStudio } from '../tools/GradientNoiseStudio.js';
import { createPaletteContrast } from '../tools/PaletteContrast.js';
import { createPatternGenerator } from '../tools/PatternGenerator.js';
import { createMarqueeBadgeMaker } from '../tools/MarqueeBadgeMaker.js';
import { saveToStash } from './StashDrawer.js';
import { showToast } from './Toast.js';

function captureWorkspaceSnapshot(bodyEl, tool) {
  const fields = [];
  bodyEl.querySelectorAll('input, textarea, select').forEach((el, index) => {
    if (el.type === 'file') return;
    fields.push({
      index,
      tag: el.tagName.toLowerCase(),
      type: el.type || '',
      value: el.type === 'checkbox' ? Boolean(el.checked) : el.value,
    });
  });

  const pre = bodyEl.querySelector('pre');
  const svgEl = bodyEl.querySelector('svg[viewBox]');
  const firstTextarea = bodyEl.querySelector('textarea');
  const firstTextInput = bodyEl.querySelector('input:not([type="file"]):not([type="checkbox"]):not([type="range"])');

  let code = '';
  if (pre?.textContent?.trim()) {
    code = pre.textContent.trim();
  } else if (svgEl && svgEl.outerHTML) {
    code = svgEl.outerHTML;
  } else if (firstTextarea?.value?.trim()) {
    code = firstTextarea.value.trim();
  } else if (firstTextInput?.value?.trim()) {
    code = firstTextInput.value.trim();
  } else {
    code = `${tool.title} — ${tool.desc}`;
  }

  const previewLine = code.replace(/\s+/g, ' ').slice(0, 72);
  return {
    payload: { fields },
    code,
    summary: previewLine || tool.desc,
  };
}

function restoreWorkspaceSnapshot(bodyEl, payload) {
  if (!payload?.fields?.length) return;
  for (const saved of payload.fields) {
    const controls = [...bodyEl.querySelectorAll('input, textarea, select')].filter((el) => el.type !== 'file');
    const target = controls[saved.index];
    if (!target) continue;
    if (saved.type === 'checkbox') {
      if (Boolean(target.checked) !== Boolean(saved.value)) {
        target.checked = Boolean(saved.value);
        target.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } else if (target.value !== String(saved.value)) {
      target.value = String(saved.value);
      target.dispatchEvent(new Event(target.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    }
  }
}

/**
 * Interactive Workspace Modal for launching & stashing ANY of Plinthr's 756 tools.
 */
export function createToolWorkspaceModal({ isFavorite, onToggleFavorite }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'runner-backdrop';

  const modal = document.createElement('div');
  modal.className = 'runner-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-label', 'Tool Workspace');

  const catMap = Object.fromEntries(TOOL_CATEGORIES.map((c) => [c.id, c]));
  let activeInstance = null;

  function close() {
    backdrop.classList.remove('is-open');
    modal.classList.remove('is-open');
    activeInstance = null;
  }

  function mountEngine(bodyEl, tool, initialFile, initialPayload = null) {
    bodyEl.innerHTML = '';
    activeInstance = null;

    const mountStudio = (factory) => {
      const studio = factory();
      studio.element.style.border = 'none';
      studio.element.style.boxShadow = 'none';
      studio.element.style.borderRadius = '0';
      bodyEl.appendChild(studio.element);
      if (initialPayload) studio.loadState(initialPayload);
      activeInstance = studio;
    };

    switch (tool.engine) {
      case 'studio-blob':
        mountStudio(createBlobGenerator);
        break;
      case 'studio-shadow':
        mountStudio(createShadowBuilder);
        break;
      case 'studio-gradient':
        mountStudio(createGradientNoiseStudio);
        break;
      case 'studio-palette':
        mountStudio(createPaletteContrast);
        break;
      case 'studio-pattern':
        mountStudio(createPatternGenerator);
        break;
      case 'studio-marquee':
        mountStudio(createMarqueeBadgeMaker);
        break;
      case 'design':
        mountDesignUnitsEngine(bodyEl, tool);
        break;
      case 'image':
        mountImageEngine(bodyEl, tool, initialFile);
        break;
      case 'pdf':
        mountPdfEngine(bodyEl, tool, initialFile);
        break;
      case 'data':
        mountDataEngine(bodyEl, tool, initialFile);
        break;
      case 'dev':
        mountDevCryptoEngine(bodyEl, tool);
        break;
      case 'text':
        mountTextMarkdownEngine(bodyEl, tool, initialFile);
        break;
      case 'calc':
        mountCalculatorsEngine(bodyEl, tool);
        break;
      case 'qr':
        mountQrBarcodeInvoiceEngine(bodyEl, tool);
        break;
      case 'files':
        mountFilesMediaEngine(bodyEl, tool, initialFile);
        break;
      case 'resume': {
        const api = mountResumeOverleafEngine(bodyEl, tool);
        if (initialPayload) api.loadState(initialPayload);
        activeInstance = api;
        break;
      }
      default:
        mountDevCryptoEngine(bodyEl, tool);
    }

    if (initialPayload?.fields && !tool.engine.startsWith('studio-') && tool.engine !== 'resume') {
      requestAnimationFrame(() => restoreWorkspaceSnapshot(bodyEl, initialPayload));
    }
  }

  function open(tool, initialFile = null, initialPayload = null) {
    const cat = catMap[tool.category] || { label: tool.category, color: '#2563eb' };
    const fav = isFavorite(tool.id);
    const hasNativeStash = tool.engine.startsWith('studio-') || tool.engine === 'resume';

    modal.innerHTML = `
      <div class="runner-header">
        <div style="display:flex;align-items:center;gap:0.75rem;min-width:0;">
          <span class="tool-index-badge" style="background:${cat.color};width:34px;height:34px;font-size:0.75rem;">${cat.num || '★'}</span>
          <div style="min-width:0;">
            <div class="font-mono" style="font-size:0.68rem;color:var(--fg-3);text-transform:uppercase;">${cat.label} · 100% LOCAL</div>
            <h2 class="font-heading" style="margin:0;font-size:1.22rem;line-height:1.15;">${tool.title}</h2>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
          ${
            hasNativeStash
              ? ''
              : `<button type="button" class="plinth-btn plinth-btn--sm plinth-btn--yellow" data-runner-stash>★ Stash</button>`
          }
          <button type="button" class="plinth-btn plinth-btn--sm ${fav ? 'plinth-btn--yellow' : ''}" data-runner-fav>${fav ? '★ Favorited' : '☆ Favorite'}</button>
          <button type="button" class="plinth-btn plinth-btn--sm" data-runner-reset>↻ Reset</button>
          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--ink" data-runner-close>✕ Close (ESC)</button>
        </div>
      </div>
      <div class="runner-body" data-runner-body></div>
    `;

    const bodyEl = modal.querySelector('[data-runner-body]');
    mountEngine(bodyEl, tool, initialFile, initialPayload);

    modal.querySelector('[data-runner-stash]')?.addEventListener('click', () => {
      const snap = captureWorkspaceSnapshot(bodyEl, tool);
      saveToStash({
        toolId: tool.id,
        toolLabel: tool.title,
        title: tool.title,
        summary: snap.summary,
        swatch: cat.color,
        payload: snap.payload,
        code: snap.code,
      });
    });

    modal.querySelector('[data-runner-close]')?.addEventListener('click', close);
    modal.querySelector('[data-runner-reset]')?.addEventListener('click', () => {
      mountEngine(bodyEl, tool, null, null);
      showToast(`Reset ${tool.title}`, 'info', 1500);
    });
    modal.querySelector('[data-runner-fav]')?.addEventListener('click', (e) => {
      const nextFav = onToggleFavorite(tool.id);
      e.currentTarget.textContent = nextFav ? '★ Favorited' : '☆ Favorite';
      e.currentTarget.classList.toggle('plinth-btn--yellow', nextFav);
    });

    backdrop.classList.add('is-open');
    modal.classList.add('is-open');
  }

  backdrop.addEventListener('click', close);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
  });

  return {
    elements: [backdrop, modal],
    open,
    close,
    getActiveInstance: () => activeInstance,
  };
}
