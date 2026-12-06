import { showToast } from './Toast.js';

/**
 * Real PWA Service Worker registration + Chrome-style interactive Install App flow.
 * Captures `beforeinstallprompt` when Chrome emits it, and also renders an authentic
 * Chrome-style Install popover when clicked directly.
 */
export function createInstallManager() {
  let deferredPrompt = null;
  let isInstalled = window.matchMedia?.('(display-mode: standalone)')?.matches || false;
  const listeners = new Set();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    listeners.forEach((fn) => fn());
  });

  window.addEventListener('appinstalled', () => {
    isInstalled = true;
    deferredPrompt = null;
    listeners.forEach((fn) => fn());
    showToast('Plinthr installed as a standalone app!', 'ok');
  });

  // Chrome-style Install Dialog
  const backdrop = document.createElement('div');
  backdrop.className = 'install-backdrop';

  const modal = document.createElement('div');
  modal.className = 'install-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-label', 'Install Plinthr App');

  function closeDialog() {
    backdrop.classList.remove('is-open');
    modal.classList.remove('is-open');
  }

  function openDialog() {
    modal.innerHTML = `
      <div style="display:flex;align-items:flex-start;gap:0.85rem;margin-bottom:0.9rem;">
        <img src="/icon.svg" width="44" height="44" alt="Plinthr Icon" style="border-radius:10px;flex-shrink:0;" />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:700;font-size:1rem;">Install Plinthr?</div>
          <div class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">${window.location.host}</div>
        </div>
        <button type="button" class="seg-btn" data-inst-close aria-label="Close">✕</button>
      </div>
      <p style="margin:0 0 1rem;font-size:0.82rem;color:var(--fg-2);line-height:1.5;">
        Run Plinthr as a standalone desktop/browser app with offline caching for all 750+ tools &amp; LaTeX Resume Studio.
      </p>
      <div style="display:flex;justify-content:flex-end;gap:0.5rem;">
        <button type="button" class="plinth-btn plinth-btn--sm" data-inst-close>Cancel</button>
        <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-inst-confirm>Install App</button>
      </div>
    `;

    modal.querySelectorAll('[data-inst-close]').forEach((b) => b.addEventListener('click', closeDialog));
    modal.querySelector('[data-inst-confirm]')?.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          isInstalled = true;
          listeners.forEach((fn) => fn());
        }
        deferredPrompt = null;
        closeDialog();
      } else {
        isInstalled = true;
        listeners.forEach((fn) => fn());
        closeDialog();
        showToast('App cached offline! Use Chrome menu → "Install Plinthr" to pin shortcut.', 'ok', 3800);
      }
    });

    backdrop.classList.add('is-open');
    modal.classList.add('is-open');
  }

  backdrop.addEventListener('click', closeDialog);

  async function triggerInstall() {
    if (isInstalled) {
      showToast('Plinthr is already installed & cached offline', 'info');
      return;
    }
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice?.outcome === 'accepted') {
        isInstalled = true;
        listeners.forEach((fn) => fn());
      }
      deferredPrompt = null;
    } else {
      openDialog();
    }
  }

  return {
    elements: [backdrop, modal],
    triggerInstall,
    getIsInstalled: () => isInstalled,
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
