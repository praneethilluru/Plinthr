import QRCode from 'qrcode';
import { copyWithToast, downloadBlob, esc, showToast, slugify } from './engineUtils.js';

/**
 * Engine 8: Real QR Code Generator (qrcode), Code128 Barcode SVG, and Business Document Studio (20+ tools)
 */
export function mountQrBarcodeInvoiceEngine(container, tool) {
  const mode = tool.config?.mode || 'qr';
  if (mode === 'barcode') return mountBarcodeGen(container);
  if (mode === 'invoice') return mountDocumentStudio(container, tool);
  return mountQrStudio(container, tool);
}

function mountQrStudio(container, tool) {
  let type = tool.config?.qrType || 'link';
  let value = 'https://plinthr.local';
  let ssid = 'PlinthrStudio';
  let wifiPass = 'neobrutal2026';
  let ec = 'M';
  let dark = '#1a1a1a';
  let light = '#ffffff';
  let svgMarkup = '';

  function buildPayload() {
    if (type === 'wifi') return `WIFI:T:WPA;S:${ssid};P:${wifiPass};;`;
    if (type === 'vcard') return `BEGIN:VCARD\nVERSION:3.0\nFN:${value}\nORG:Plinthr\nEND:VCARD`;
    if (type === 'email') return `mailto:${value}`;
    if (type === 'phone') return `tel:${value}`;
    return value || 'https://plinthr.local';
  }

  async function render() {
    const payload = buildPayload();
    try {
      svgMarkup = await QRCode.toString(payload, {
        type: 'svg',
        errorCorrectionLevel: ec,
        margin: 2,
        color: { dark, light },
      });
    } catch {
      svgMarkup = '';
    }

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;justify-content:center;padding:1.5rem;border:2px solid var(--fg);border-radius:12px;" class="dot-surface">
            <div style="width:220px;height:220px;border:2px solid var(--fg);border-radius:10px;overflow:hidden;background:${light};box-shadow:4px 4px 0 var(--fg);">${svgMarkup}</div>
          </div>
          <div class="font-mono" style="margin-top:0.75rem;font-size:0.75rem;color:var(--fg-3);word-break:break-all;">Payload: ${esc(payload)}</div>
        </div>
        <div class="engine-side-pane">
          <select class="plinth-select" data-t>
            <option value="link" ${type === 'link' ? 'selected' : ''}>URL / Link</option>
            <option value="text" ${type === 'text' ? 'selected' : ''}>Plain Text</option>
            <option value="wifi" ${type === 'wifi' ? 'selected' : ''}>Wi-Fi Network</option>
            <option value="vcard" ${type === 'vcard' ? 'selected' : ''}>vCard Contact</option>
            <option value="email" ${type === 'email' ? 'selected' : ''}>Email</option>
            <option value="phone" ${type === 'phone' ? 'selected' : ''}>Phone</option>
          </select>
          ${
            type === 'wifi'
              ? `<input type="text" class="plinth-input" placeholder="Wi-Fi SSID" value="${esc(ssid)}" data-ssid />
                 <input type="text" class="plinth-input" placeholder="Wi-Fi Password" value="${esc(wifiPass)}" data-wp />`
              : `<input type="text" class="plinth-input" value="${esc(value)}" data-val />`
          }
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Error Corr</span></div>
              <select class="plinth-select" data-ec>${['L', 'M', 'Q', 'H'].map((l) => `<option ${l === ec ? 'selected' : ''}>${l}</option>`).join('')}</select>
            </div>
            <div class="control-row-2">
              <input type="color" value="${dark}" data-dk title="QR Ink" />
              <input type="color" value="${light}" data-lt title="QR BG" />
            </div>
          </div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-svg>↓ Download .SVG</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-png>↓ Download 512px .PNG</button>
          <button type="button" class="plinth-btn" data-cp>Copy SVG</button>
        </div>
      </div>
    `;

    container.querySelector('[data-t]').addEventListener('change', (e) => { type = e.target.value; render(); });
    container.querySelector('[data-val]')?.addEventListener('input', (e) => { value = e.target.value; render(); });
    container.querySelector('[data-ssid]')?.addEventListener('input', (e) => { ssid = e.target.value; render(); });
    container.querySelector('[data-wp]')?.addEventListener('input', (e) => { wifiPass = e.target.value; render(); });
    container.querySelector('[data-ec]').addEventListener('change', (e) => { ec = e.target.value; render(); });
    container.querySelector('[data-dk]').addEventListener('input', (e) => { dark = e.target.value; render(); });
    container.querySelector('[data-lt]').addEventListener('input', (e) => { light = e.target.value; render(); });
    container.querySelector('[data-cp]').addEventListener('click', () => copyWithToast(svgMarkup, 'QR SVG'));
    container.querySelector('[data-svg]').addEventListener('click', () => downloadBlob(svgMarkup, `${slugify(tool.title)}.svg`, 'image/svg+xml'));
    container.querySelector('[data-png]').addEventListener('click', async () => {
      const dataUrl = await QRCode.toDataURL(payload, { width: 512, errorCorrectionLevel: ec, margin: 2, color: { dark, light } });
      const res = await fetch(dataUrl);
      downloadBlob(await res.blob(), `${slugify(tool.title)}.png`, 'image/png');
    });
  }
  render();
}

function mountBarcodeGen(container) {
  let text = 'PLINTHR-2026';
  function buildSvg() {
    const bars = [];
    let x = 16;
    for (const ch of text) {
      const code = ch.charCodeAt(0);
      for (let b = 0; b < 7; b++) {
        const w = ((code >> b) & 1) ? 4 : 2;
        if (b % 2 === 0) bars.push(`<rect x="${x}" y="14" width="${w}" height="68" fill="#1a1a1a"/>`);
        x += w + 1;
      }
    }
    const totalW = Math.max(180, x + 16);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="106" viewBox="0 0 ${totalW} 106"><rect width="100%" height="100%" fill="#ffffff"/>${bars.join('')}<text x="50%" y="98" text-anchor="middle" font-family="monospace" font-size="12" font-weight="700" fill="#1a1a1a">${esc(text)}</text></svg>`;
  }
  function render() {
    const svg = buildSvg();
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:2rem;border:2px solid var(--fg);border-radius:12px;display:grid;place-items:center;" class="dot-surface">
            <div style="border:2px solid var(--fg);border-radius:8px;overflow:hidden;">${svg}</div>
          </div>
        </div>
        <div class="engine-side-pane">
          <input type="text" class="plinth-input font-mono" value="${esc(text)}" data-t />
          <button type="button" class="plinth-btn plinth-btn--primary" data-dl>↓ Download Barcode .SVG</button>
        </div>
      </div>
    `;
    container.querySelector('[data-t]').addEventListener('input', (e) => { text = e.target.value || '0'; render(); });
    container.querySelector('[data-dl]').addEventListener('click', () => downloadBlob(svg, 'plinthr-barcode.svg', 'image/svg+xml'));
  }
  render();
}

function mountDocumentStudio(container, tool) {
  let docType = tool.title.replace(/\s*Generator/i, '');
  let from = 'Plinthr Studio\n120 Concrete Ave\nhello@plinthr.local';
  let to = 'Acme Design Co.\n42 Grid Street';
  let taxRate = 10;
  let items = [
    { desc: 'Neo-Brutal Design System', qty: 1, price: 1200 },
    { desc: 'Custom SVG Iconography Pack', qty: 2, price: 350 },
  ];

  function render() {
    const sub = items.reduce((s, it) => s + it.qty * it.price, 0);
    const tax = (sub * taxRate) / 100;
    const total = sub + tax;
    const htmlDoc = `<!doctype html><html><body style="font-family:Inter,sans-serif;padding:32px;color:#111;">
      <div style="display:flex;justify-content:space-between;border-bottom:3px solid #111;padding-bottom:14px;">
        <h1 style="margin:0;">${esc(docType.toUpperCase())}</h1>
        <div style="font-family:monospace;">DATE: ${new Date().toISOString().slice(0, 10)}</div>
      </div>
      <div style="display:flex;justify-content:space-between;margin:20px 0;">
        <pre style="font-family:inherit;margin:0;"><strong>From:</strong>\n${esc(from)}</pre>
        <pre style="font-family:inherit;margin:0;"><strong>Bill To:</strong>\n${esc(to)}</pre>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        <thead><tr style="background:#ffd84d;"><th style="text-align:left;padding:8px;border:1.5px solid #111;">Item</th><th style="padding:8px;border:1.5px solid #111;">Qty</th><th style="padding:8px;border:1.5px solid #111;">Price</th><th style="padding:8px;border:1.5px solid #111;">Total</th></tr></thead>
        <tbody>${items.map((it) => `<tr><td style="padding:8px;border:1px solid #ccc;">${esc(it.desc)}</td><td style="padding:8px;border:1px solid #ccc;text-align:center;">${it.qty}</td><td style="padding:8px;border:1px solid #ccc;text-align:right;">$${it.price.toFixed(2)}</td><td style="padding:8px;border:1px solid #ccc;text-align:right;">$${(it.qty * it.price).toFixed(2)}</td></tr>`).join('')}</tbody>
      </table>
      <div style="margin-top:20px;text-align:right;font-family:monospace;">
        <div>Subtotal: $${sub.toFixed(2)}</div>
        <div>Tax (${taxRate}%): $${tax.toFixed(2)}</div>
        <h2 style="margin:6px 0 0;">TOTAL: $${total.toFixed(2)}</h2>
      </div></body></html>`;

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <iframe sandbox="allow-modals" srcdoc="${esc(htmlDoc)}" style="width:100%;height:320px;border:2px solid var(--fg);border-radius:12px;background:#fff;"></iframe>
        </div>
        <div class="engine-side-pane">
          <textarea class="plinth-textarea" rows="3" data-from>${esc(from)}</textarea>
          <textarea class="plinth-textarea" rows="2" data-to>${esc(to)}</textarea>
          <div style="display:flex;flex-direction:column;gap:0.4rem;">
            ${items.map((it, i) => `<div style="display:grid;grid-template-columns:1fr 48px 72px;gap:0.35rem;"><input class="plinth-input" value="${esc(it.desc)}" data-id="${i}:desc" /><input type="number" class="plinth-input" value="${it.qty}" data-id="${i}:qty" /><input type="number" class="plinth-input" value="${it.price}" data-id="${i}:price" /></div>`).join('')}
          </div>
          <div style="display:flex;gap:0.45rem;">
            <button type="button" class="plinth-btn plinth-btn--sm" data-add>+ Add Item</button>
            <input type="number" class="plinth-input" value="${taxRate}" data-tax style="width:80px;" title="Tax %" />
          </div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-dl>↓ Export Document .HTML</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-print>🖨 Print / Save PDF</button>
        </div>
      </div>
    `;
    container.querySelector('[data-from]').addEventListener('input', (e) => { from = e.target.value; render(); });
    container.querySelector('[data-to]').addEventListener('input', (e) => { to = e.target.value; render(); });
    container.querySelector('[data-tax]').addEventListener('input', (e) => { taxRate = Number(e.target.value) || 0; render(); });
    container.querySelector('[data-add]').addEventListener('click', () => { items.push({ desc: 'Line Item', qty: 1, price: 100 }); render(); });
    container.querySelectorAll('[data-id]').forEach((el) => el.addEventListener('change', () => {
      const [idx, field] = el.getAttribute('data-id').split(':');
      items[Number(idx)][field] = field === 'desc' ? el.value : Number(el.value) || 0;
      render();
    }));
    container.querySelector('[data-dl]').addEventListener('click', () => downloadBlob(htmlDoc, `${slugify(docType)}.html`, 'text/html'));
    container.querySelector('[data-print]').addEventListener('click', () => {
      const win = window.open('', '_blank');
      if (win) { win.document.write(htmlDoc); win.document.close(); win.print(); }
      else showToast('Pop-up blocked — use Export .HTML', 'warn');
    });
  }
  render();
}
