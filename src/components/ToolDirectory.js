import { ALL_TOOLS, TOOL_CATEGORIES } from '../catalog/toolRegistry.js';

/**
 * Full 748-tool Directory (Backbencher editorial grid + Jellykit search/filter/favorites/recent).
 */
export function createToolDirectory({ favorites, recent, onLaunchTool, onToggleFavorite }) {
  const section = document.createElement('section');
  section.className = 'directory-section';
  section.id = 'directory';

  let activeCat = 'all';
  let inputFilter = 'all';
  let searchQuery = '';
  let sortMode = 'recommended';
  let showAll = false;

  const catMap = Object.fromEntries(TOOL_CATEGORIES.map((c) => [c.id, c]));

  function getFilteredTools() {
    let list = ALL_TOOLS;
    if (activeCat !== 'all') {
      list = list.filter((t) => t.category === activeCat);
    }
    if (inputFilter !== 'all') {
      list = list.filter((t) => t.inputs?.includes(inputFilter));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }
    if (sortMode === 'az') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }

  function render() {
    const filtered = getFilteredTools();
    const visible = showAll || searchQuery.trim() || activeCat !== 'all' ? filtered : filtered.slice(0, 72);
    const favTools = favorites.map((id) => ALL_TOOLS.find((t) => t.id === id)).filter(Boolean);
    const recentTools = recent.map((id) => ALL_TOOLS.find((t) => t.id === id)).filter(Boolean);

    section.innerHTML = `
      <div class="container">
        <div class="directory-head">
          <div>
            <span class="hero-eyebrow" style="margin-bottom:0.5rem;">02 · COMPLETE BROWSER CATALOG</span>
            <h2 class="font-display" style="margin:0;font-size:clamp(2.2rem,4.5vw,3.4rem);">All ${ALL_TOOLS.length} tools, ready locally.</h2>
          </div>
          <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
            <input type="text" class="plinth-input" style="width:240px;" placeholder="Filter ${ALL_TOOLS.length} tools..." value="${searchQuery.replace(/"/g, '&quot;')}" data-dir-search />
            <select class="plinth-select" style="width:auto;" data-dir-sort>
              <option value="recommended" ${sortMode === 'recommended' ? 'selected' : ''}>Recommended</option>
              <option value="az" ${sortMode === 'az' ? 'selected' : ''}>A – Z</option>
            </select>
          </div>
        </div>

        <div class="recent-fav-grid">
          <div class="plinth-card" style="padding:1rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;">
              <span class="font-mono" style="font-size:0.76rem;font-weight:700;">★ FAVORITES (${favTools.length})</span>
            </div>
            ${
              favTools.length === 0
                ? `<div class="empty-dashed">Star any tool card to pin it here.</div>`
                : `<div class="preset-strip">${favTools.slice(0, 8).map((t) => `<button type="button" class="plinth-pill" data-launch="${t.id}">★ ${t.title}</button>`).join('')}</div>`
            }
          </div>
          <div class="plinth-card" style="padding:1rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;">
              <span class="font-mono" style="font-size:0.76rem;font-weight:700;">⏱ RECENTLY USED (${recentTools.length})</span>
            </div>
            ${
              recentTools.length === 0
                ? `<div class="empty-dashed">Launch any tool below to track history locally.</div>`
                : `<div class="preset-strip">${recentTools.slice(0, 8).map((t) => `<button type="button" class="plinth-pill" data-launch="${t.id}">${t.title}</button>`).join('')}</div>`
            }
          </div>
        </div>

        <div class="cat-pills-bar" role="tablist" aria-label="All 12 tool categories">
          <button type="button" class="plinth-pill ${activeCat === 'all' ? 'is-active' : ''}" data-dir-cat="all">
            <span>All Categories</span>
            <span class="font-mono" style="font-size:0.7rem;">${ALL_TOOLS.length}</span>
          </button>
          ${TOOL_CATEGORIES.map((c) => {
            const cnt = ALL_TOOLS.filter((t) => t.category === c.id).length;
            return `
            <button type="button" class="plinth-pill ${activeCat === c.id ? 'is-active' : ''}" data-dir-cat="${c.id}">
              <span style="width:9px;height:9px;border-radius:3px;background:${c.color};border:1px solid var(--fg);"></span>
              <span>${c.label}</span>
              <span class="font-mono" style="font-size:0.7rem;">${cnt}</span>
            </button>
          `;
          }).join('')}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:1rem;flex-wrap:wrap;">
          <div class="segmented-group">
            ${['all', 'Image', 'PDF', 'JSON', 'CSV', 'Text', 'SVG', 'ZIP', 'Audio', 'Video']
              .map((inp) => `<button type="button" class="seg-btn ${inputFilter === inp ? 'is-active' : ''}" data-dir-inp="${inp}">${inp === 'all' ? 'All Formats' : `Works with ${inp}`}</button>`)
              .join('')}
          </div>
          <span class="font-mono" style="font-size:0.75rem;color:var(--fg-3);">Showing ${visible.length} of ${filtered.length} matching tools</span>
        </div>

        <div class="dir-grid" data-dir-grid>
          ${renderCardsHtml(visible)}
        </div>

        ${
          visible.length < filtered.length
            ? `<div style="text-align:center;margin-top:1.75rem;">
                 <button type="button" class="plinth-btn plinth-btn--primary" data-show-all>Show All ${filtered.length} Tools ↓</button>
               </div>`
            : ''
        }
      </div>
    `;

    bindEvents();
  }

  function renderCardsHtml(list) {
    if (!list.length) {
      return `<div class="empty-dashed" style="grid-column:1/-1;">No tools match your filter.</div>`;
    }
    return list
      .map((t, idx) => {
        const cat = catMap[t.category] || { label: t.category, color: '#0038ff' };
        const isFav = favorites.includes(t.id);
        return `
        <article class="dir-card" data-launch-card="${t.id}" tabindex="0">
          <div class="dir-card-top">
            <span class="dir-squircle" style="background:${cat.color};">${cat.label.slice(0, 2).toUpperCase()}</span>
            <div style="display:flex;align-items:center;gap:0.35rem;">
              <span class="font-mono" style="font-size:0.68rem;color:var(--fg-4);">${String(idx + 1).padStart(3, '0')}</span>
              <button type="button" class="dir-star ${isFav ? 'is-fav' : ''}" data-fav="${t.id}" aria-label="Favorite ${t.title}" title="Favorite">${isFav ? '★' : '☆'}</button>
            </div>
          </div>
          <div class="dir-card-title">${t.title} <span class="dir-arrow">↗</span></div>
          <div class="dir-card-desc">${t.desc}</div>
          <div class="dir-card-cat">${cat.label}${t.engine.startsWith('studio-') ? ' · FEATURED STUDIO' : ''}</div>
        </article>
      `;
      })
      .join('');
  }

  function bindEvents() {
    section.querySelector('[data-dir-search]')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      const grid = section.querySelector('[data-dir-grid]');
      if (grid) {
        grid.innerHTML = renderCardsHtml(getFilteredTools());
        bindCardClicks();
      }
    });

    section.querySelector('[data-dir-sort]')?.addEventListener('change', (e) => {
      sortMode = e.target.value;
      render();
    });

    section.querySelectorAll('[data-dir-cat]').forEach((btn) =>
      btn.addEventListener('click', () => {
        activeCat = btn.getAttribute('data-dir-cat');
        showAll = false;
        render();
      })
    );

    section.querySelectorAll('[data-dir-inp]').forEach((btn) =>
      btn.addEventListener('click', () => {
        inputFilter = btn.getAttribute('data-dir-inp');
        if (inputFilter !== 'all' && activeCat !== 'all') {
          const matchesInCat = ALL_TOOLS.some(
            (t) => t.category === activeCat && t.inputs?.includes(inputFilter)
          );
          if (!matchesInCat) {
            activeCat = 'all';
          }
        }
        render();
      })
    );

    section.querySelector('[data-show-all]')?.addEventListener('click', () => {
      showAll = true;
      render();
    });

    bindCardClicks();
  }

  function bindCardClicks() {
    section.querySelectorAll('[data-launch]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const found = ALL_TOOLS.find((t) => t.id === btn.getAttribute('data-launch'));
        if (found) onLaunchTool(found);
      })
    );

    section.querySelectorAll('[data-fav]').forEach((btn) =>
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-fav');
        onToggleFavorite(id);
        render();
      })
    );

    section.querySelectorAll('[data-launch-card]').forEach((card) => {
      const open = () => {
        const found = ALL_TOOLS.find((t) => t.id === card.getAttribute('data-launch-card'));
        if (found) onLaunchTool(found);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  render();

  return {
    element: section,
    refresh() {
      render();
    },
  };
}
