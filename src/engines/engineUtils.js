// Shared DOM & export helpers for Plinthr's 550+ client-side tool engines
import { copyWithToast, downloadBlob, showToast } from '../components/Toast.js';
import { saveToStash } from '../components/StashDrawer.js';

export { copyWithToast, downloadBlob, showToast, saveToStash };

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function slugify(str) {
  return String(str || 'output')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'output';
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Helper to create a neo-brutalist split workspace inside a tool runner container.
 */
export function buildSplitShell(container, { leftHtml, rightHtml, statusText = 'Runs 100% locally in browser · 0 uploads' }) {
  container.innerHTML = `
    <div class="engine-split">
      <div class="engine-main-pane">${leftHtml}</div>
      <div class="engine-side-pane">${rightHtml}</div>
    </div>
    <div class="tool-status-bar">
      <span>${esc(statusText)}</span>
      <span>Client-side Web APIs · Instant Export</span>
    </div>
  `;
}
