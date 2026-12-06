import { getStashCount, onStashChange } from './StashDrawer.js';

const SUN_SVG = `<svg class="theme-icon-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
const MOON_SVG = `<svg class="theme-icon-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
const INSTALL_SVG = `<svg class="install-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M12 7v6M9 10l3 3 3-3"/></svg>`;

/**
 * Clean single-row software Navbar:
 * Left: Plinthr SVG + PLINTHR + Local pill (no Featured/Shapes clutter).
 * Right: Search Ctrl K, animated Install App button, Stash toggle, Invert theme icon.
 */
export function createNavbar({
  onOpenStash,
  onOpenSearch,
  installManager,
  theme,
  onToggleTheme,
}) {
  const header = document.createElement('header');
  header.className = 'navbar';

  let currentTheme = theme;

  function render() {
    const stashCount = getStashCount();
    const isDark = currentTheme === 'dark';
    const installed = installManager?.getIsInstalled?.() || false;

    header.innerHTML = `
      <div class="container navbar-inner">
        <a href="#top" class="brand-lockup" aria-label="Plinthr Home">
          <img src="/icon.svg" width="30" height="30" alt="" style="border-radius:8px;" />
          <span class="brand-wordmark">PLINTHR</span>
          <span class="local-pill" title="100% browser-local processing">
            <span class="local-dot-pulse"></span>
            <span>Local</span>
          </span>
        </a>

        <div class="nav-actions">
          <button type="button" class="plinth-btn plinth-btn--sm" data-open-search aria-label="Search all tools">
            <span>Search</span>
            <span class="kbd-cap">Ctrl K</span>
          </button>

          <button
            type="button"
            class="plinth-btn plinth-btn--sm install-btn ${installed ? 'is-installed' : ''}"
            data-install-app
            aria-label="Install Plinthr App"
          >
            ${installed ? '✓ Installed' : `${INSTALL_SVG}<span>Install</span>`}
          </button>

          <button type="button" class="plinth-btn plinth-btn--sm" data-open-stash aria-label="Open saved creations stash">
            <span>Stash</span>
            <span class="stash-count" data-stash-badge>${stashCount}</span>
          </button>

          <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--ink" data-toggle-theme aria-label="Invert theme">
            ${isDark ? SUN_SVG : MOON_SVG}
            <span>Invert</span>
          </button>
        </div>
      </div>
    `;

    header.querySelector('[data-open-search]')?.addEventListener('click', onOpenSearch);
    header.querySelector('[data-install-app]')?.addEventListener('click', () => installManager?.triggerInstall());
    header.querySelector('[data-open-stash]')?.addEventListener('click', onOpenStash);
    header.querySelector('[data-toggle-theme]')?.addEventListener('click', () => {
      currentTheme = onToggleTheme();
      render();
    });
  }

  onStashChange((items) => {
    const badge = header.querySelector('[data-stash-badge]');
    if (badge) badge.textContent = String(items.length);
  });

  installManager?.onChange?.(() => render());

  render();

  return {
    element: header,
  };
}
