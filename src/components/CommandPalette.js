import { ALL_TOOLS, TOOL_CATEGORIES } from '../catalog/toolRegistry.js';

/**
 * Ctrl+K / Search Everything Command Palette across all 546+ Plinthr tools.
 */
export function createCommandPalette({ onLaunchTool }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'cmd-backdrop';

  const modal = document.createElement('div');
  modal.className = 'cmd-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-label', 'Search all Plinthr tools');

  let query = '';
  let activeIdx = 0;

  const catMap = Object.fromEntries(TOOL_CATEGORIES.map((c) => [c.id, c]));

  function getMatches() {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_TOOLS.slice(0, 18);
    return ALL_TOOLS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    ).slice(0, 32);
  }

  function close() {
    backdrop.classList.remove('is-open');
    modal.classList.remove('is-open');
  }

  function open() {
    query = '';
    activeIdx = 0;
    backdrop.classList.add('is-open');
    modal.classList.add('is-open');
    render();
    requestAnimationFrame(() => modal.querySelector('[data-cmd-input]')?.focus());
  }

  function render() {
    const matches = getMatches();
    if (activeIdx >= matches.length) activeIdx = Math.max(0, matches.length - 1);

    modal.innerHTML = `
      <div class="cmd-head">
        <span class="font-mono" style="font-size:0.85rem;font-weight:700;color:var(--accent);">⌘K</span>
        <input
          type="text"
          class="cmd-input"
          placeholder="Search ${ALL_TOOLS.length} tools, formats, or categories..."
          value="${query.replace(/"/g, '&quot;')}"
          data-cmd-input
        />
        <button type="button" class="kbd-cap" data-cmd-close>ESC</button>
      </div>
      <div class="cmd-list" data-cmd-list>
        ${
          matches.length === 0
            ? `<div style="padding:2rem;text-align:center;color:var(--fg-3);">No matching tools for "${query}"</div>`
            : matches
                .map((t, idx) => {
                  const cat = catMap[t.category] || { label: t.category, color: '#0038ff' };
                  return `
                <button type="button" class="cmd-row ${idx === activeIdx ? 'is-selected' : ''}" data-cmd-pick="${t.id}">
                  <span class="cmd-badge" style="background:${cat.color};">${cat.label.slice(0, 3).toUpperCase()}</span>
                  <div style="flex:1;min-width:0;text-align:left;">
                    <div style="font-weight:700;font-size:0.9rem;">${t.title}</div>
                    <div style="font-size:0.76rem;color:var(--fg-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t.desc}</div>
                  </div>
                  <span class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">${cat.label} ↵</span>
                </button>
              `;
                })
                .join('')
        }
      </div>
      <div class="cmd-foot">
        <span>↑ ↓ move · ↵ open · esc close</span>
        <span>${ALL_TOOLS.length} local browser tools</span>
      </div>
    `;

    const input = modal.querySelector('[data-cmd-input]');
    input?.addEventListener('input', () => {
      query = input.value;
      activeIdx = 0;
      updateListOnly();
    });

    input?.addEventListener('keydown', (e) => {
      const cur = getMatches();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIdx = Math.min(cur.length - 1, activeIdx + 1);
        updateListOnly();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIdx = Math.max(0, activeIdx - 1);
        updateListOnly();
      } else if (e.key === 'Enter' && cur[activeIdx]) {
        e.preventDefault();
        close();
        onLaunchTool(cur[activeIdx]);
      }
    });

    modal.querySelector('[data-cmd-close]')?.addEventListener('click', close);
    bindListClicks();
  }

  function updateListOnly() {
    const matches = getMatches();
    if (activeIdx >= matches.length) activeIdx = Math.max(0, matches.length - 1);
    const list = modal.querySelector('[data-cmd-list]');
    if (!list) return;
    list.innerHTML =
      matches.length === 0
        ? `<div style="padding:2rem;text-align:center;color:var(--fg-3);">No matching tools</div>`
        : matches
            .map((t, idx) => {
              const cat = catMap[t.category] || { label: t.category, color: '#0038ff' };
              return `
            <button type="button" class="cmd-row ${idx === activeIdx ? 'is-selected' : ''}" data-cmd-pick="${t.id}">
              <span class="cmd-badge" style="background:${cat.color};">${cat.label.slice(0, 3).toUpperCase()}</span>
              <div style="flex:1;min-width:0;text-align:left;">
                <div style="font-weight:700;font-size:0.9rem;">${t.title}</div>
                <div style="font-size:0.76rem;color:var(--fg-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t.desc}</div>
              </div>
              <span class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">${cat.label} ↵</span>
            </button>
          `;
            })
            .join('');
    bindListClicks();
  }

  function bindListClicks() {
    modal.querySelectorAll('[data-cmd-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-cmd-pick');
        const found = ALL_TOOLS.find((t) => t.id === id);
        if (found) {
          close();
          onLaunchTool(found);
        }
      });
    });
  }

  backdrop.addEventListener('click', close);
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.classList.contains('is-open')) close();
      else open();
    } else if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      close();
    }
  });

  return {
    elements: [backdrop, modal],
    open,
    close,
  };
}
