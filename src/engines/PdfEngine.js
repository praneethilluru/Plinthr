import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { downloadBlob, esc, formatBytes, showToast, slugify } from './engineUtils.js';

/**
 * Engine 3: Real Client-Side PDF Studio powered by pdf-lib (56+ PDF tools)
 */
export function mountPdfEngine(container, tool, initialFile = null) {
  const mode = tool.config?.mode || 'studio';
  let files = [];
  let inspectInfo = null;
  let watermarkText = 'PLINTHR CONFIDENTIAL';
  let pageRange = '1-2';
  let rotateDeg = 90;
  let textSource = `# Plinthr PDF Document\n\nGenerated 100% locally in your browser using pdf-lib.\nNo servers, no uploads, instant export.`;
  let pdfTitle = tool.title;

  async function addFiles(fileList) {
    for (const f of fileList) {
      const buf = await f.arrayBuffer();
      files.push({ name: f.name, size: f.size, type: f.type, buffer: buf });
    }
    await refreshInspect();
    render();
  }

  async function refreshInspect() {
    if (!files.length) {
      inspectInfo = null;
      return;
    }
    const first = files[0];
    if (first.name.toLowerCase().endsWith('.pdf') || first.type === 'application/pdf') {
      try {
        const doc = await PDFDocument.load(first.buffer, { ignoreEncryption: true });
        const pages = doc.getPages();
        const firstSize = pages[0]?.getSize() || { width: 612, height: 792 };
        inspectInfo = {
          pages: pages.length,
          title: doc.getTitle() || '(none)',
          author: doc.getAuthor() || '(none)',
          size: `${Math.round(firstSize.width)} × ${Math.round(firstSize.height)} pt`,
        };
      } catch {
        inspectInfo = { error: 'Encrypted or malformed PDF' };
      }
    }
  }

  async function createSamplePdf() {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    for (let i = 1; i <= 3; i++) {
      const page = doc.addPage([612, 792]);
      page.drawRectangle({ x: 36, y: 36, width: 540, height: 720, borderColor: rgb(0.1, 0.1, 0.1), borderWidth: 3 });
      page.drawText(`PLINTHR SAMPLE PDF — PAGE ${i}`, { x: 64, y: 700, size: 22, font, color: rgb(0, 0.22, 1) });
      page.drawText(`Loaded for "${tool.title}"`, { x: 64, y: 660, size: 14, font });
    }
    doc.setTitle('Plinthr Sample Document');
    const bytes = await doc.save();
    files.push({ name: 'sample-3-pages.pdf', size: bytes.length, type: 'application/pdf', buffer: bytes.buffer });
    await refreshInspect();
    render();
    showToast('Generated 3-page sample PDF', 'info');
  }

  function parsePageIndices(rangeStr, total) {
    const indices = new Set();
    rangeStr.split(',').forEach((part) => {
      const clean = part.trim();
      if (clean.includes('-')) {
        const [a, b] = clean.split('-').map((n) => parseInt(n, 10));
        if (Number.isFinite(a) && Number.isFinite(b)) {
          for (let p = Math.max(1, a); p <= Math.min(total, b); p++) indices.add(p - 1);
        }
      } else {
        const n = parseInt(clean, 10);
        if (Number.isFinite(n) && n >= 1 && n <= total) indices.add(n - 1);
      }
    });
    return [...indices];
  }

  async function runPdfAction(action) {
    try {
      if (action === 'from-text') {
        const doc = await PDFDocument.create();
        const font = await doc.embedFont(StandardFonts.Courier);
        const page = doc.addPage([612, 792]);
        const lines = textSource.split('\n');
        lines.slice(0, 40).forEach((ln, idx) => {
          page.drawText(ln.slice(0, 82), { x: 48, y: 740 - idx * 16, size: 11, font, color: rgb(0.1, 0.1, 0.1) });
        });
        doc.setTitle(pdfTitle);
        const bytes = await doc.save();
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${slugify(pdfTitle)}.pdf`, 'application/pdf');
        return;
      }

      if (action === 'images-to-pdf') {
        const imgFiles = files.filter((f) => f.type.startsWith('image/'));
        if (!imgFiles.length) return showToast('Add PNG/JPG images first', 'warn');
        const doc = await PDFDocument.create();
        for (const f of imgFiles) {
          const isPng = f.type.includes('png') || f.name.toLowerCase().endsWith('.png');
          const img = isPng ? await doc.embedPng(f.buffer) : await doc.embedJpg(f.buffer);
          const page = doc.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        }
        const bytes = await doc.save();
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), 'plinthr-images.pdf', 'application/pdf');
        return;
      }

      if (!files.length) return showToast('Load a PDF or click "Sample PDF" first', 'warn');

      if (action === 'merge') {
        const out = await PDFDocument.create();
        for (const f of files) {
          const src = await PDFDocument.load(f.buffer, { ignoreEncryption: true });
          const copied = await out.copyPages(src, src.getPageIndices());
          copied.forEach((p) => out.addPage(p));
        }
        const bytes = await out.save();
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), 'plinthr-merged.pdf', 'application/pdf');
        return;
      }

      const doc = await PDFDocument.load(files[0].buffer, { ignoreEncryption: true });
      const total = doc.getPageCount();

      if (action === 'extract' || action === 'delete') {
        const selected = parsePageIndices(pageRange, total);
        const keep = action === 'extract'
          ? selected
          : doc.getPageIndices().filter((i) => !selected.includes(i));
        if (!keep.length) return showToast('No pages remain after selection', 'warn');
        const out = await PDFDocument.create();
        const copied = await out.copyPages(doc, keep);
        copied.forEach((p) => out.addPage(p));
        const bytes = await out.save();
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `plinthr-${action}.pdf`, 'application/pdf');
        return;
      }

      if (action === 'reverse') {
        const out = await PDFDocument.create();
        const reversed = doc.getPageIndices().reverse();
        const copied = await out.copyPages(doc, reversed);
        copied.forEach((p) => out.addPage(p));
        const bytes = await out.save();
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), 'plinthr-reversed.pdf', 'application/pdf');
        return;
      }

      if (action === 'rotate') {
        doc.getPages().forEach((p) => p.setRotation(degrees((p.getRotation().angle + rotateDeg) % 360)));
      } else if (action === 'watermark') {
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        doc.getPages().forEach((p) => {
          const { width, height } = p.getSize();
          p.drawText(watermarkText, {
            x: width * 0.18,
            y: height * 0.48,
            size: 36,
            font,
            color: rgb(0, 0.22, 1),
            opacity: 0.28,
            rotate: degrees(32),
          });
        });
      } else if (action === 'page-numbers') {
        const font = await doc.embedFont(StandardFonts.Helvetica);
        doc.getPages().forEach((p, idx) => {
          const { width } = p.getSize();
          p.drawText(`Page ${idx + 1} of ${total}`, { x: width / 2 - 30, y: 24, size: 10, font, color: rgb(0.2, 0.2, 0.2) });
        });
      } else if (action === 'strip-meta') {
        doc.setTitle('');
        doc.setAuthor('');
        doc.setSubject('');
        doc.setKeywords([]);
        doc.setProducer('');
        doc.setCreator('');
      }

      const bytes = await doc.save();
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${slugify(tool.title)}.pdf`, 'application/pdf');
    } catch (err) {
      showToast(`PDF operation failed: ${err.message}`, 'bad');
    }
  }

  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          ${
            mode === 'from-text'
              ? `<div class="control-group">
                   <div class="control-label-row"><span>Document Text / Markdown Content</span></div>
                   <textarea class="plinth-textarea font-mono" rows="10" data-txt>${esc(textSource)}</textarea>
                 </div>`
              : `<div style="padding:1.25rem;border:2px dashed var(--fg);border-radius:12px;background:var(--solid-2);text-align:center;" data-dz>
                   <div class="font-heading" style="font-size:1.2rem;font-weight:700;margin-bottom:0.4rem;">Drop PDF or Image files here</div>
                   <div style="display:flex;justify-content:center;gap:0.5rem;flex-wrap:wrap;">
                     <label class="plinth-btn plinth-btn--sm plinth-btn--yellow">Choose PDF / Images<input type="file" multiple accept=".pdf,application/pdf,image/png,image/jpeg" hidden data-f /></label>
                     <button type="button" class="plinth-btn plinth-btn--sm" data-sample>Load Sample 3-Page PDF</button>
                   </div>
                 </div>
                 <div style="margin-top:0.9rem;display:flex;flex-direction:column;gap:0.45rem;">
                   ${files.map((f, i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:0.45rem 0.7rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--solid);"><span class="font-mono" style="font-size:0.78rem;">${esc(f.name)} (${formatBytes(f.size)})</span><button type="button" class="seg-btn" data-rm="${i}">✕</button></div>`).join('')}
                 </div>
                 ${
                   inspectInfo
                     ? `<div style="margin-top:0.85rem;padding:0.85rem;border:2px solid var(--fg);border-radius:10px;background:var(--solid);font-family:var(--font-mono);font-size:0.76rem;">
                          Pages: ${inspectInfo.pages || 0} · Size: ${inspectInfo.size || '-'} · Title: ${esc(inspectInfo.title || '-')}
                        </div>`
                     : ''
                 }`
          }
        </div>

        <div class="engine-side-pane">
          ${
            mode === 'from-text'
              ? `<div class="control-group"><div class="control-label-row"><span>PDF Title</span></div><input type="text" class="plinth-input" value="${esc(pdfTitle)}" data-title /></div>
                 <button type="button" class="plinth-btn plinth-btn--primary" data-act="from-text">↓ Generate &amp; Download .PDF</button>`
              : `<div class="control-group"><div class="control-label-row"><span>Page Range (e.g. 1-2,3)</span></div><input type="text" class="plinth-input font-mono" value="${esc(pageRange)}" data-range /></div>
                 <div class="control-group"><div class="control-label-row"><span>Watermark Text</span></div><input type="text" class="plinth-input" value="${esc(watermarkText)}" data-wm /></div>
                 <div class="control-group"><div class="control-label-row"><span>Rotate Angle</span></div>
                   <select class="plinth-select" data-rot><option value="90" ${rotateDeg === 90 ? 'selected' : ''}>90° CW</option><option value="180" ${rotateDeg === 180 ? 'selected' : ''}>180°</option><option value="270" ${rotateDeg === 270 ? 'selected' : ''}>270° CCW</option></select>
                 </div>
                 <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.45rem;">
                   <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-act="merge">Merge PDFs</button>
                   <button type="button" class="plinth-btn plinth-btn--sm" data-act="extract">Extract Pages</button>
                   <button type="button" class="plinth-btn plinth-btn--sm" data-act="delete">Delete Pages</button>
                   <button type="button" class="plinth-btn plinth-btn--sm" data-act="rotate">Rotate Pages</button>
                   <button type="button" class="plinth-btn plinth-btn--sm" data-act="reverse">Reverse Order</button>
                   <button type="button" class="plinth-btn plinth-btn--sm" data-act="watermark">+ Watermark</button>
                   <button type="button" class="plinth-btn plinth-btn--sm" data-act="page-numbers">+ Page #</button>
                   <button type="button" class="plinth-btn plinth-btn--sm" data-act="strip-meta">Strip Metadata</button>
                   <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--yellow" style="grid-column:span 2;" data-act="images-to-pdf">Images → PDF</button>
                 </div>`
          }
        </div>
      </div>
    `;

    container.querySelector('[data-txt]')?.addEventListener('input', (e) => { textSource = e.target.value; });
    container.querySelector('[data-title]')?.addEventListener('input', (e) => { pdfTitle = e.target.value; });
    container.querySelector('[data-f]')?.addEventListener('change', (e) => e.target.files?.length && addFiles(e.target.files));
    container.querySelector('[data-dz]')?.addEventListener('dragover', (e) => e.preventDefault());
    container.querySelector('[data-dz]')?.addEventListener('drop', (e) => { e.preventDefault(); e.dataTransfer?.files?.length && addFiles(e.dataTransfer.files); });
    container.querySelector('[data-sample]')?.addEventListener('click', createSamplePdf);
    container.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { files.splice(Number(b.getAttribute('data-rm')), 1); render(); }));
    container.querySelector('[data-range]')?.addEventListener('input', (e) => { pageRange = e.target.value; });
    container.querySelector('[data-wm]')?.addEventListener('input', (e) => { watermarkText = e.target.value; });
    container.querySelector('[data-rot]')?.addEventListener('change', (e) => { rotateDeg = Number(e.target.value); });
    container.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => runPdfAction(b.getAttribute('data-act'))));
  }

  if (initialFile) {
    addFiles([initialFile]);
  } else {
    render();
  }
}
