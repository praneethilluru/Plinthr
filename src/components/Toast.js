// Spring-animated neo-brutalist clipboard & export notifications

let toastContainer = null;

function ensureToastRegion() {
  if (toastContainer && document.body.contains(toastContainer)) {
    return toastContainer;
  }
  toastContainer = document.createElement('div');
  toastContainer.className = 'toast-region';
  toastContainer.setAttribute('aria-live', 'polite');
  toastContainer.setAttribute('aria-atomic', 'false');
  document.body.appendChild(toastContainer);
  return toastContainer;
}

/**
 * Display a spring-animated neo-brutalist toast notification.
 * @param {string} message
 * @param {'ok'|'info'|'warn'|'bad'} tone
 * @param {number} durationMs
 */
export function showToast(message, tone = 'ok', durationMs = 2600) {
  const region = ensureToastRegion();

  const card = document.createElement('div');
  card.className = 'toast-card';
  card.innerHTML = `
    <span class="toast-pill toast-pill--${tone}" aria-hidden="true"></span>
    <span style="font-size:0.84rem;font-weight:600;flex:1;"></span>
    <button type="button" class="seg-btn" aria-label="Dismiss notification" style="padding:0.15rem 0.42rem;font-size:0.72rem;">✕</button>
  `;
  card.querySelector('span:nth-child(2)').textContent = message;

  const dismiss = () => {
    if (card.classList.contains('is-leaving')) return;
    card.classList.add('is-leaving');
    setTimeout(() => card.remove(), 200);
  };

  card.querySelector('button').addEventListener('click', dismiss);
  region.appendChild(card);

  // Keep at most 4 stacked toasts
  while (region.children.length > 4) {
    region.firstElementChild.remove();
  }

  setTimeout(dismiss, durationMs);
}

/**
 * Copy text to clipboard with graceful fallback and neo-brutalist toast feedback.
 * @param {string} text
 * @param {string} label
 */
export async function copyWithToast(text, label = 'Snippet') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(`${label} copied to clipboard`, 'ok');
  } catch {
    showToast(`Could not copy ${label}`, 'bad');
  }
}

/**
 * Trigger a client-side file download from a Blob or string.
 * @param {Blob|string} content
 * @param {string} filename
 * @param {string} mimeType
 */
export function downloadBlob(content, filename, mimeType = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Exported ${filename}`, 'info');
}
