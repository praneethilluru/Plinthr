import { copyWithToast, showToast } from './Toast.js';

const STORAGE_KEY = 'plinthr_stash_v1';

const listeners = new Set();

function readStash() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStash(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    showToast('Local storage quota exceeded', 'bad');
  }
  listeners.forEach((fn) => fn(items));
}

export function getStashItems() {
  return readStash();
}

export function getStashCount() {
  return readStash().length;
}

export function onStashChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Save a creation into localStorage stash.
 * @param {{ toolId: string, toolLabel: string, title: string, summary: string, swatch?: string, payload: object, code: string }} entry
 */
export function saveToStash(entry) {
  const items = readStash();
  const item = {
    id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    swatch: '#0038ff',
    ...entry,
  };
  items.unshift(item);
  writeStash(items.slice(0, 60));
  showToast(`Stashed "${item.title}" locally`, 'ok');
  return item;
}

function formatBytes(str) {
  const bytes = new Blob([str]).size;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

/**
 * Mounts the StashDrawer component and returns an API to open/close it.
 * @param {{ onReload: (item: any) => void }} options
 */
export function createStashDrawer({ onReload }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'stash-backdrop';

  const drawer = document.createElement('aside');
  drawer.className = 'stash-drawer';
  drawer.setAttribute('aria-label', 'Saved Creations Stash');
  drawer.setAttribute('aria-hidden', 'true');

  let filterTool = 'all';

  function close() {
    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function open() {
    render();
    backdrop.classList.add('is-open');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
  }

  function render() {
    const allItems = readStash();
    const visible = filterTool === 'all' ? allItems : allItems.filter((i) => i.toolId === filterTool);
    const rawSize = localStorage.getItem(STORAGE_KEY) || '[]';

    const toolCounts = allItems.reduce((acc, item) => {
      acc[item.toolId] = (acc[item.toolId] || 0) + 1;
      return acc;
    }, {});

    drawer.innerHTML = `
      <div class="stash-header">
        <div>
          <div style="display:flex;align-items:center;gap:0.5rem;">
            <span class="font-mono" style="font-size:0.72rem;font-weight:700;padding:0.15rem 0.45rem;background:var(--yellow);color:#1a1a1a;border:1.5px solid var(--fg);border-radius:5px;">STASH</span>
            <h2 class="font-heading" style="margin:0;font-size:1.15rem;">Saved Creations (${allItems.length})</h2>
          </div>
          <p class="font-mono" style="margin:0.2rem 0 0;font-size:0.7rem;color:var(--fg-3);">Stored locally in browser · ${formatBytes(rawSize)}</p>
        </div>
        <button type="button" class="plinth-btn plinth-btn--sm" data-stash-close aria-label="Close Stash">✕ Close</button>
      </div>

      <div style="padding:0.65rem 1.2rem;border-bottom:1.5px solid var(--line);display:flex;gap:0.35rem;flex-wrap:wrap;background:var(--solid-2);">
        <button type="button" class="seg-btn ${filterTool === 'all' ? 'is-active' : ''}" data-stash-filter="all">All (${allItems.length})</button>
        ${Object.entries(toolCounts)
          .map(
            ([id, count]) =>
              `<button type="button" class="seg-btn ${filterTool === id ? 'is-active' : ''}" data-stash-filter="${id}">${id} (${count})</button>`
          )
          .join('')}
      </div>

      <div class="stash-body">
        ${
          visible.length === 0
            ? `<div style="text-align:center;padding:3rem 1rem;border:2px dashed var(--line-2);border-radius:14px;background:var(--solid-2);">
                <div class="font-display" style="font-size:2rem;margin-bottom:0.35rem;">Nothing stashed yet.</div>
                <p style="margin:0;font-size:0.84rem;color:var(--fg-3);">Hit <strong>Save to Stash</strong> inside any Plinthr generator to keep snapshots here across refreshes.</p>
              </div>`
            : visible
                .map(
                  (item) => `
              <article class="stash-item" data-stash-id="${item.id}">
                <div class="stash-item-top">
                  <div style="display:flex;align-items:center;gap:0.6rem;min-width:0;">
                    <span style="width:26px;height:26px;border-radius:7px;border:1.5px solid var(--fg);background:${item.swatch || '#0038ff'};flex-shrink:0;"></span>
                    <div style="min-width:0;">
                      <div style="font-weight:700;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.title)}</div>
                      <div class="font-mono" style="font-size:0.7rem;color:var(--fg-3);">${escapeHtml(item.toolLabel)} · ${formatTime(item.createdAt)}</div>
                    </div>
                  </div>
                  <button type="button" class="seg-btn" data-stash-delete="${item.id}" title="Delete" aria-label="Delete stashed item">🗑</button>
                </div>
                <div style="font-size:0.78rem;color:var(--fg-2);">${escapeHtml(item.summary)}</div>
                <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                  <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-stash-reload="${item.id}">↻ Reload in Tool</button>
                  <button type="button" class="plinth-btn plinth-btn--sm" data-stash-copy="${item.id}">Copy Output</button>
                </div>
              </article>
            `
                )
                .join('')
        }
      </div>

      <div class="stash-footer">
        <span class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">0 uploads · localStorage</span>
        ${
          allItems.length > 0
            ? `<button type="button" class="plinth-btn plinth-btn--sm" data-stash-clear>Clear All</button>`
            : ''
        }
      </div>
    `;

    drawer.querySelector('[data-stash-close]')?.addEventListener('click', close);

    drawer.querySelectorAll('[data-stash-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterTool = btn.getAttribute('data-stash-filter');
        render();
      });
    });

    drawer.querySelectorAll('[data-stash-reload]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-stash-reload');
        const found = readStash().find((x) => x.id === id);
        if (found) {
          onReload(found);
          close();
          showToast(`Loaded "${found.title}" into ${found.toolLabel}`, 'info');
        }
      });
    });

    drawer.querySelectorAll('[data-stash-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-stash-copy');
        const found = readStash().find((x) => x.id === id);
        if (found) {
          copyWithToast(found.code, found.toolLabel);
        }
      });
    });

    drawer.querySelectorAll('[data-stash-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-stash-delete');
        const next = readStash().filter((x) => x.id !== id);
        writeStash(next);
        render();
        showToast('Removed from Stash', 'warn');
      });
    });

    drawer.querySelector('[data-stash-clear]')?.addEventListener('click', () => {
      writeStash([]);
      filterTool = 'all';
      render();
      showToast('Cleared all stashed creations', 'warn');
    });
  }

  backdrop.addEventListener('click', close);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      close();
    }
  });

  onStashChange(() => {
    if (drawer.classList.contains('is-open')) {
      render();
    }
  });

  render();

  return {
    elements: [backdrop, drawer],
    open,
    close,
  };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
