import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/bricolage-grotesque/700.css';
import '@fontsource/bricolage-grotesque/800.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/pixelify-sans/600.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource/space-grotesk/700.css';
import './styles/main.css';

import { ALL_TOOLS, getToolById, matchToolForFile } from './catalog/toolRegistry.js';
import { createNavbar } from './components/Navbar.js';
import { createHero } from './components/Hero.js';
import { createStashDrawer } from './components/StashDrawer.js';
import { createCommandPalette } from './components/CommandPalette.js';
import { createToolWorkspaceModal } from './components/ToolWorkspaceModal.js';
import { createToolDirectory } from './components/ToolDirectory.js';
import { createInstallManager } from './components/InstallPrompt.js';
import { showToast } from './components/Toast.js';

const THEME_KEY = 'plinthr_theme_v1';
const FAV_KEY = 'plinthr_favorites_v1';
const RECENT_KEY = 'plinthr_recent_v1';

const FEATURED_BOXES = [
  {
    toolId: 'resume-texforge-latex-resume-studio',
    num: '00',
    badge: 'LaTeX & ATS',
    color: '#10b981',
    title: 'TeXForge LaTeX & Resume Studio',
    desc: '3-pane LaTeX compiler with live US Letter/A4 preview, ATS score & PDF/.TEX/.ZIP export.',
    preview: `
      <div style="width:100%;height:110px;background:#fff;color:#111;border:1px solid rgba(15,23,42,0.15);border-radius:8px;padding:10px 14px;box-shadow:0 4px 12px rgba(0,0,0,0.08);font-family:Georgia,serif;overflow:hidden;">
        <div style="text-align:center;font-size:0.78rem;font-weight:700;border-bottom:1px solid #111;padding-bottom:3px;margin-bottom:5px;">JORDAN RIVERA — RESUME</div>
        <div style="font-size:0.62rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">Experience</div>
        <div style="height:5px;width:88%;background:#e2e8f0;border-radius:3px;margin:4px 0;"></div>
        <div style="height:5px;width:72%;background:#e2e8f0;border-radius:3px;margin:4px 0;"></div>
        <div style="font-size:0.62rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;margin-top:6px;">Projects &amp; Skills</div>
        <div style="height:5px;width:82%;background:#cbd5e1;border-radius:3px;margin:4px 0;"></div>
      </div>
    `,
  },
  {
    toolId: 'inline-blob',
    num: '01',
    badge: 'SVG + PNG',
    color: '#ec4899',
    title: 'SVG Blob & Shape Generator',
    desc: 'Deterministic Catmull-Rom organic shapes with gradients, stripes & hard drop shadows.',
    preview: `
      <svg viewBox="0 0 220 110" width="100%" height="110" aria-hidden="true">
        <defs><linearGradient id="fb_g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs>
        <path d="M118,16 C152,14 176,34 174,60 C172,88 144,102 108,98 C72,94 46,78 52,50 C58,22 86,18 118,16 Z" transform="translate(5,5)" fill="#0f172a"/>
        <path d="M118,16 C152,14 176,34 174,60 C172,88 144,102 108,98 C72,94 46,78 52,50 C58,22 86,18 118,16 Z" fill="url(#fb_g)" stroke="#0f172a" stroke-width="3"/>
      </svg>
    `,
  },
  {
    toolId: 'inline-shadow',
    num: '02',
    badge: 'CSS Physics',
    color: '#2563eb',
    title: 'Shadow & Border Builder',
    desc: 'Neo-brutal hard offsets, claymorphism inner bevels & interactive press-physics CSS.',
    preview: `
      <div style="display:flex;align-items:center;justify-content:center;height:110px;width:100%;">
        <div class="featured-mini-card" style="padding:0.65rem 1.1rem;background:#fbbf24;color:#0f172a;border:2px solid #0f172a;border-radius:10px;box-shadow:5px 5px 0 #0f172a;font-weight:800;font-size:0.82rem;">
          Click to Launch →
        </div>
      </div>
    `,
  },
  {
    toolId: 'inline-gradient',
    num: '03',
    badge: 'Grain + PNG',
    color: '#f97316',
    title: 'Gradient & Noise Studio',
    desc: 'Multi-stop Linear, Radial & Conic gradients layered with SVG feTurbulence film grain.',
    preview: `
      <div style="width:100%;height:110px;border-radius:10px;border:1px solid var(--line-2);background:linear-gradient(135deg,#2563eb,#ec4899 55%,#f59e0b);position:relative;overflow:hidden;display:flex;align-items:flex-end;padding:8px;">
        <span class="font-mono" style="font-size:0.68rem;background:rgba(15,23,42,0.8);color:#fff;padding:2px 7px;border-radius:5px;">LINEAR · 3 STOPS + GRAIN</span>
      </div>
    `,
  },
  {
    toolId: 'inline-palette',
    num: '04',
    badge: 'WCAG AA/AAA',
    color: '#059669',
    title: 'Palette & Contrast Studio',
    desc: 'Spacebar harmony generator with swatch locking & live WCAG 2.1 contrast checker.',
    preview: `
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;width:100%;height:110px;">
        ${['#0f172a', '#2563eb', '#10b981', '#f59e0b', '#f3f5f9']
          .map((c) => `<div style="background:${c};border-radius:8px;border:1px solid rgba(15,23,42,0.18);"></div>`)
          .join('')}
      </div>
    `,
  },
  {
    toolId: 'inline-pattern',
    num: '05',
    badge: 'Data-URI CSS',
    color: '#7c3aed',
    title: 'SVG Pattern Generator',
    desc: 'Tileable dots, stripes, crosses, grids & checkerboards compiled to inline CSS.',
    preview: `
      <div style="width:100%;height:110px;border-radius:10px;border:1px solid var(--line-2);background-color:#f8fafc;background-image:radial-gradient(#2563eb 2px, transparent 2px);background-size:14px 14px;display:grid;place-items:center;">
        <span class="font-mono" style="font-size:0.7rem;font-weight:700;background:#fff;color:#0f172a;padding:3px 9px;border:1px solid #0f172a;border-radius:6px;">DATA:IMAGE/SVG+XML</span>
      </div>
    `,
  },
  {
    toolId: 'inline-marquee',
    num: '06',
    badge: 'HTML / CSS',
    color: '#0f172a',
    title: 'Marquee & Sticker Maker',
    desc: 'Kinetic CSS ticker strips and tilted sticker badges with standalone HTML & SVG export.',
    preview: `
      <div style="width:100%;height:110px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;overflow:hidden;">
        <div style="width:100%;background:#0f172a;color:#fbbf24;padding:4px 8px;font-family:var(--font-mono);font-size:0.68rem;font-weight:700;white-space:nowrap;border-radius:6px;">LOCAL FIRST ✦ ZERO UPLOADS ✦ INSTANT EXPORT</div>
        <div style="padding:4px 12px;background:#fbbf24;color:#0f172a;border:2px solid #0f172a;border-radius:999px;font-weight:800;font-size:0.75rem;transform:rotate(-3deg);box-shadow:3px 3px 0 #0f172a;">STICKER BADGE</div>
      </div>
    `,
  },
];

const STASH_TOOL_ID_MAP = {
  blob: 'inline-blob',
  shadow: 'inline-shadow',
  gradient: 'inline-gradient',
  palette: 'inline-palette',
  pattern: 'inline-pattern',
  marquee: 'inline-marquee',
  resume: 'resume-texforge-latex-resume-studio',
};

function readJsonArray(key) {
  try {
    const arr = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const initial = saved === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', initial);
  return initial;
}

function bootstrap() {
  const app = document.getElementById('app');
  let currentTheme = initTheme();

  const favorites = readJsonArray(FAV_KEY);
  const recent = readJsonArray(RECENT_KEY);

  const installManager = createInstallManager();

  function jumpToSection(elementId) {
    document.getElementById(elementId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function recordRecent(toolId) {
    const idx = recent.indexOf(toolId);
    if (idx !== -1) recent.splice(idx, 1);
    recent.unshift(toolId);
    if (recent.length > 16) recent.length = 16;
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
    directory.refresh();
  }

  function toggleFavorite(toolId) {
    const idx = favorites.indexOf(toolId);
    let added = false;
    if (idx === -1) {
      favorites.unshift(toolId);
      added = true;
    } else {
      favorites.splice(idx, 1);
    }
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
    directory.refresh();
    showToast(added ? 'Pinned to Favorites' : 'Removed from Favorites', 'info', 1500);
    return added;
  }

  const runnerModal = createToolWorkspaceModal({
    isFavorite: (id) => favorites.includes(id),
    onToggleFavorite: toggleFavorite,
  });

  function launchTool(tool, initialFile = null, initialPayload = null) {
    if (!tool) return;
    recordRecent(tool.id);
    runnerModal.open(tool, initialFile, initialPayload);
  }

  function launchToolById(id, initialFile = null, initialPayload = null) {
    const found = getToolById(id);
    if (found) launchTool(found, initialFile, initialPayload);
  }

  function routeFile(file) {
    const matched = matchToolForFile(file);
    if (matched) {
      showToast(`Matched "${file.name}" → ${matched.title}`, 'info');
      if (matched.engine === 'resume' && file.name.toLowerCase().endsWith('.tex')) {
        file.text().then((tex) => launchTool(matched, null, { tex }));
        return;
      }
      launchTool(matched, file);
    }
  }

  const commandPalette = createCommandPalette({
    onLaunchTool: (tool) => launchTool(tool),
  });

  const stashDrawer = createStashDrawer({
    onReload(item) {
      const targetId = STASH_TOOL_ID_MAP[item.toolId] || item.toolId;
      launchToolById(targetId, null, item.payload);
    },
  });

  const directory = createToolDirectory({
    favorites,
    recent,
    onLaunchTool: (tool) => launchTool(tool),
    onToggleFavorite: toggleFavorite,
  });

  const hero = createHero({
    onLaunchToolId: (id) => launchToolById(id),
    onJumpToSection: jumpToSection,
    onSendToShadowBuilder(payload) {
      launchToolById('inline-shadow', null, payload);
      showToast('Loaded Hero specimen into Shadow & Border Builder', 'info');
    },
    onOpenSearch: () => commandPalette.open(),
    onFileRouted: routeFile,
    installManager,
  });

  const navbar = createNavbar({
    theme: currentTheme,
    installManager,
    onOpenStash: () => stashDrawer.open(),
    onOpenSearch: () => commandPalette.open(),
    onToggleTheme() {
      currentTheme = currentTheme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', currentTheme);
      localStorage.setItem(THEME_KEY, currentTheme);
      hero.refreshTheme();
      showToast(`Inverted to ${currentTheme} mode`, 'info', 1600);
      return currentTheme;
    },
  });

  // Featured Interactive Launcher Boxes Section (#workbench)
  const main = document.createElement('main');
  main.className = 'workspace-main';
  main.id = 'workbench';
  main.innerHTML = `
    <div class="container">
      <div class="workspace-header-bar">
        <div>
          <span class="font-mono" style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:var(--accent);">01 · FEATURED INTERACTIVE STUDIOS</span>
          <h2 class="font-display" style="margin:0.2rem 0 0;font-size:clamp(2rem, 4vw, 3rem);">Pick a studio box to launch.</h2>
        </div>
        <button type="button" class="plinth-btn plinth-btn--sm" data-scroll-dir>Browse all ${ALL_TOOLS.length} tools ↓</button>
      </div>

      <div class="featured-grid">
        ${FEATURED_BOXES.map(
          (box) => `
          <article class="featured-box" data-open-featured="${box.toolId}" tabindex="0" role="button" aria-label="Open ${box.title}">
            <div class="featured-box-preview">${box.preview}</div>
            <div class="featured-box-body">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <span class="font-mono" style="font-size:0.68rem;font-weight:700;padding:0.15rem 0.48rem;border-radius:6px;background:${box.color};color:#fff;">${box.num} · ${box.badge}</span>
                <span class="featured-box-cta">Open Studio →</span>
              </div>
              <h3 class="font-heading" style="margin:0.35rem 0 0.2rem;font-size:1.05rem;">${box.title}</h3>
              <p style="margin:0;font-size:0.8rem;color:var(--fg-3);line-height:1.45;">${box.desc}</p>
            </div>
          </article>
        `
        ).join('')}
      </div>
    </div>
  `;

  main.querySelector('[data-scroll-dir]')?.addEventListener('click', () => jumpToSection('directory'));
  main.querySelectorAll('[data-open-featured]').forEach((box) => {
    const open = () => launchToolById(box.getAttribute('data-open-featured'));
    box.addEventListener('click', open);
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <div style="display:flex;align-items:center;gap:0.6rem;margin-bottom:0.65rem;">
            <img src="/icon.svg" width="28" height="28" alt="" style="border-radius:7px;" />
            <span class="font-heading" style="font-size:1.3rem;font-weight:700;">PLINTHR</span>
            <span class="local-pill"><span class="local-dot-pulse"></span><span>Local</span></span>
          </div>
          <p style="margin:0;color:var(--fg-3);font-size:0.86rem;max-width:40ch;line-height:1.55;">
            A local-first software suite uniting the TeXForge LaTeX Resume Studio, 6 visual design studios, and ${ALL_TOOLS.length} client-side utilities—zero tracking, zero uploads.
          </p>
        </div>

        <div>
          <div class="footer-col-title">Workspaces</div>
          <div class="footer-links">
            <button type="button" data-f-latex>TeXForge LaTeX &amp; Resume Studio</button>
            <button type="button" data-fj="workbench">Featured Interactive Studios</button>
            <button type="button" data-fj="directory">All ${ALL_TOOLS.length} Local Tools</button>
          </div>
        </div>

        <div>
          <div class="footer-col-title">App &amp; Shortcuts</div>
          <div class="footer-links">
            <button type="button" data-f-search>Command Palette (Ctrl+K)</button>
            <button type="button" data-f-stash>Open Local Stash</button>
            <button type="button" data-f-install>Install Desktop / PWA App</button>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="engineered-badge">
          <span style="width:8px;height:8px;border-radius:99px;background:var(--mint);"></span>
          <span>Engineered by Praneeth Reddy</span>
        </div>
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <span class="font-mono" style="font-size:0.73rem;color:var(--fg-3);">© ${new Date().getFullYear()} Plinthr · 100% Client-Side</span>
          <a href="#top" class="plinth-btn plinth-btn--sm">↑ Top</a>
        </div>
      </div>
    </div>
  `;

  footer.querySelector('[data-f-latex]')?.addEventListener('click', () => launchToolById('resume-texforge-latex-resume-studio'));
  footer.querySelectorAll('[data-fj]').forEach((b) =>
    b.addEventListener('click', () => jumpToSection(b.getAttribute('data-fj')))
  );
  footer.querySelector('[data-f-search]')?.addEventListener('click', () => commandPalette.open());
  footer.querySelector('[data-f-stash]')?.addEventListener('click', () => stashDrawer.open());
  footer.querySelector('[data-f-install]')?.addEventListener('click', () => installManager.triggerInstall());

  window.addEventListener('paste', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const file = e.clipboardData?.files?.[0];
    if (file) {
      e.preventDefault();
      routeFile(file);
    }
  });

  app.appendChild(navbar.element);
  app.appendChild(hero.element);
  app.appendChild(main);
  app.appendChild(directory.element);
  app.appendChild(footer);
  stashDrawer.elements.forEach((el) => app.appendChild(el));
  commandPalette.elements.forEach((el) => app.appendChild(el));
  runnerModal.elements.forEach((el) => app.appendChild(el));
  installManager.elements.forEach((el) => app.appendChild(el));
}

bootstrap();
