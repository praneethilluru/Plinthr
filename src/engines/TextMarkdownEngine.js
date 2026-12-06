import { marked } from 'marked';
import { copyWithToast, downloadBlob, esc, slugify } from './engineUtils.js';

/**
 * Engine 6: Markdown, Text Analysis, Cleaners, Extractors, Case & Unicode Fonts (68+ tools)
 */
export function mountTextMarkdownEngine(container, tool, initialFile = null) {
  const mode = tool.config?.mode || 'text';
  if (mode === 'markdown') return mountMarkdownStudio(container, tool, initialFile);
  if (mode === 'lorem') return mountLoremStudio(container);
  return mountTextWorkbench(container, tool, initialFile);
}

function sanitizeHtml(html) {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

function mountMarkdownStudio(container, tool, initialFile) {
  let md = `# Plinthr Markdown Studio\n\nWrite **GFM Markdown** on the left, inspect sanitized HTML on the right.\n\n- Zero uploads\n- Instant HTML & \`.md\` export\n- [Local-first philosophy](#top)\n\n\`\`\`js\nconsole.log('Plinthr runs 100% locally');\n\`\`\``;
  let loadRemote = false;

  function render() {
    let html = sanitizeHtml(marked.parse(md));
    if (!loadRemote) {
      html = html.replace(/<img\b[^>]*>/gi, '<span class="kbd-cap">[Remote image blocked]</span>');
    }
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-row-2">
            <div><div class="control-label-row"><span>Markdown Source</span></div><textarea class="plinth-textarea font-mono" rows="12" data-md>${esc(md)}</textarea></div>
            <div><div class="control-label-row"><span>Sanitized Preview</span></div><div style="min-height:245px;max-height:290px;overflow:auto;padding:0.85rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--solid);" data-prev>${html}</div></div>
          </div>
        </div>
        <div class="engine-side-pane">
          <label class="plinth-btn plinth-btn--sm" style="width:100%;">Open .MD File<input type="file" accept=".md,.markdown,.txt" hidden data-f /></label>
          <label class="toggle-check"><input type="checkbox" ${loadRemote ? 'checked' : ''} data-rem /><span>Load remote images</span></label>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy-html>Copy HTML</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-dl-md>↓ Export .MD</button>
          <button type="button" class="plinth-btn" data-dl-html>↓ Export .HTML</button>
        </div>
      </div>
    `;
    container.querySelector('[data-md]').addEventListener('input', (e) => { md = e.target.value; render(); });
    container.querySelector('[data-rem]').addEventListener('change', (e) => { loadRemote = e.target.checked; render(); });
    container.querySelector('[data-f]').addEventListener('change', async (e) => { const f = e.target.files?.[0]; if (f) { md = await f.text(); render(); } });
    container.querySelector('[data-copy-html]').addEventListener('click', () => copyWithToast(html, 'Rendered HTML'));
    container.querySelector('[data-dl-md]').addEventListener('click', () => downloadBlob(md, `${slugify(tool.title)}.md`, 'text/markdown'));
    container.querySelector('[data-dl-html]').addEventListener('click', () => downloadBlob(html, `${slugify(tool.title)}.html`, 'text/html'));
  }

  if (initialFile) initialFile.text().then((t) => { md = t; render(); });
  else render();
}

function mountLoremStudio(container) {
  let paras = 3;
  const sentences = [
    'Hard edges and honest pixels define tactile software interfaces.',
    'Everything runs directly inside browser memory with zero network roundtrips.',
    'High-contrast borders anchor dense developer utilities in clear hierarchy.',
    'Export clean SVG, CSS, JSON, and PDF artifacts in one click.',
    'Local-first tools stay fast even when the internet drops.',
  ];
  function build() {
    return Array.from({ length: paras }, (_, i) => sentences.map((_, j) => sentences[(i + j) % sentences.length]).join(' ')).join('\n\n');
  }
  function render() {
    const out = build();
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane"><textarea class="plinth-textarea" rows="10" readonly>${esc(out)}</textarea></div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Paragraphs</span><span class="control-val">${paras}</span></div><input type="range" min="1" max="10" value="${paras}" data-p /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Text</button>
        </div>
      </div>
    `;
    container.querySelector('[data-p]').addEventListener('input', (e) => { paras = Number(e.target.value); render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(out, 'Lorem Ipsum'));
  }
  render();
}

function toFancy(str, style) {
  const mapRange = (ch, upperStart, lowerStart) => {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(upperStart + c - 65);
    if (c >= 97 && c <= 122) return String.fromCodePoint(lowerStart + c - 97);
    return ch;
  };
  if (style === 'bold') return [...str].map((c) => mapRange(c, 0x1d400, 0x1d41a)).join('');
  if (style === 'italic') return [...str].map((c) => mapRange(c, 0x1d434, 0x1d44e)).join('');
  if (style === 'cursive') return [...str].map((c) => mapRange(c, 0x1d49c, 0x1d4b6)).join('');
  if (style === 'strike') return [...str].map((c) => c + '\u0336').join('');
  if (style === 'bubble') return [...str].map((c) => mapRange(c, 0x24b6, 0x24d0)).join('');
  if (style === 'smallcaps') {
    const sc = 'ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ';
    return str.toLowerCase().replace(/[a-z]/g, (c) => sc[c.charCodeAt(0) - 97]);
  }
  if (style === 'upside') {
    const m = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z' };
    return [...str.toLowerCase()].reverse().map((c) => m[c] || c).join('');
  }
  return str;
}

function mountTextWorkbench(container, tool, initialFile) {
  let op = tool.config?.op || 'analyze';
  let text = `Plinthr Design Toolkit\nhello@plinthr.local\nhttps://plinthr.local/tools\n#NeoBrutalism @studio\nPlinthr Design Toolkit\n\nClean, transform, and analyze text 100% locally.`;
  let findStr = 'Plinthr';
  let replaceStr = 'PLINTHR';

  const ops = [
    ['analyze', 'Analyze Stats'],
    ['dedupe', 'Remove Duplicate Lines'],
    ['sort', 'Sort Lines A-Z'],
    ['reverse', 'Reverse Lines'],
    ['empty', 'Remove Empty Lines'],
    ['trim', 'Trim & Collapse Spaces'],
    ['strip-html', 'Strip HTML Tags'],
    ['line-numbers', 'Add Line Numbers'],
    ['find-replace', 'Find & Replace'],
    ['redact', 'Redact Emails/Phones'],
    ['urls', 'Extract URLs'],
    ['emails', 'Extract Emails'],
    ['hashtags', 'Extract Hashtags'],
    ['mentions', 'Extract Mentions'],
    ['camel', 'camelCase'],
    ['pascal', 'PascalCase'],
    ['snake', 'snake_case'],
    ['kebab', 'kebab-case'],
    ['constant', 'CONSTANT_CASE'],
    ['slug', 'slug-generator'],
    ['upper', 'UPPERCASE'],
    ['lower', 'lowercase'],
    ['title', 'Title Case'],
    ['fancy-bold', '𝐁𝐨𝐥𝐝 Unicode'],
    ['fancy-italic', '𝐼𝑡𝑎𝑙𝑖𝑐 Unicode'],
    ['fancy-cursive', '𝒞𝓊𝓇𝓈𝒾𝓋𝑒 Unicode'],
    ['fancy-bubble', 'Ⓑⓤⓑⓑⓛⓔ Unicode'],
    ['fancy-smallcaps', 'sᴍᴀʟʟ ᴄᴀᴘs'],
    ['fancy-strike', 'S̶t̶r̶i̶k̶e̶'],
    ['fancy-upside', 'uʍop ǝpᴉsdn'],
    ['thread', 'Thread Splitter (280c)'],
  ];

  const wordsOf = (s) => s.trim().split(/[\s_-]+/).filter(Boolean);

  function compute() {
    const lines = text.split('\n');
    const words = text.trim() ? text.trim().split(/\s+/) : [];
    if (op === 'analyze') {
      return `Words: ${words.length}\nCharacters: ${text.length}\nCharacters (no spaces): ${text.replace(/\s/g, '').length}\nLines: ${lines.length}\nReading time: ~${Math.max(1, Math.ceil(words.length / 200))} min`;
    }
    if (op === 'dedupe') return [...new Set(lines)].join('\n');
    if (op === 'sort') return [...lines].sort((a, b) => a.localeCompare(b)).join('\n');
    if (op === 'reverse') return [...lines].reverse().join('\n');
    if (op === 'empty') return lines.filter((l) => l.trim() !== '').join('\n');
    if (op === 'trim') return lines.map((l) => l.trim().replace(/\s+/g, ' ')).join('\n');
    if (op === 'strip-html') return text.replace(/<[^>]+>/g, '');
    if (op === 'line-numbers') return lines.map((l, i) => `${String(i + 1).padStart(2, '0')} | ${l}`).join('\n');
    if (op === 'find-replace') return findStr ? text.split(findStr).join(replaceStr) : text;
    if (op === 'redact') return text.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]').replace(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g, '[REDACTED_PHONE]');
    if (op === 'urls') return (text.match(/https?:\/\/[^\s]+/gi) || ['No URLs found']).join('\n');
    if (op === 'emails') return (text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || ['No emails found']).join('\n');
    if (op === 'hashtags') return (text.match(/#[A-Za-z0-9_]+/g) || ['No hashtags found']).join('\n');
    if (op === 'mentions') return (text.match(/@[A-Za-z0-9_]+/g) || ['No mentions found']).join('\n');
    if (op === 'camel') return wordsOf(text).map((w, i) => i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()).join('');
    if (op === 'pascal') return wordsOf(text).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('');
    if (op === 'snake') return wordsOf(text).map((w) => w.toLowerCase()).join('_');
    if (op === 'kebab' || op === 'slug') return slugify(text);
    if (op === 'constant') return wordsOf(text).map((w) => w.toUpperCase()).join('_');
    if (op === 'upper') return text.toUpperCase();
    if (op === 'lower') return text.toLowerCase();
    if (op === 'title') return text.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
    if (op.startsWith('fancy-')) return toFancy(text, op.replace('fancy-', ''));
    if (op === 'thread') {
      const chunks = [];
      let cur = '';
      for (const w of words) {
        if ((cur + ' ' + w).trim().length > 268) { chunks.push(cur.trim()); cur = w; }
        else cur += ' ' + w;
      }
      if (cur.trim()) chunks.push(cur.trim());
      return chunks.map((c, i) => `[${i + 1}/${chunks.length}] ${c}`).join('\n\n');
    }
    return text;
  }

  function render() {
    const out = compute();
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-group"><div class="control-label-row"><span>Input Text</span><span class="control-val">${text.length} chars</span></div><textarea class="plinth-textarea font-mono" rows="6" data-in>${esc(text)}</textarea></div>
          <div class="control-group" style="margin-top:0.75rem;"><div class="control-label-row"><span>Result</span></div><pre class="tool-code-pre" style="min-height:130px;padding:0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);">${esc(out)}</pre></div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Text Operation</span></div>
            <select class="plinth-select" data-op>${ops.map(([id, l]) => `<option value="${id}" ${op === id ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </div>
          ${
            op === 'find-replace'
              ? `<input type="text" class="plinth-input" placeholder="Find" value="${esc(findStr)}" data-fn />
                 <input type="text" class="plinth-input" placeholder="Replace with" value="${esc(replaceStr)}" data-rp />`
              : ''
          }
          <label class="plinth-btn plinth-btn--sm" style="width:100%;">Load .TXT File<input type="file" accept=".txt,.md,.csv,.log" hidden data-f /></label>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Output</button>
          <button type="button" class="plinth-btn" data-dl>↓ Download .TXT</button>
        </div>
      </div>
    `;
    container.querySelector('[data-in]').addEventListener('input', (e) => { text = e.target.value; render(); });
    container.querySelector('[data-op]').addEventListener('change', (e) => { op = e.target.value; render(); });
    container.querySelector('[data-fn]')?.addEventListener('input', (e) => { findStr = e.target.value; render(); });
    container.querySelector('[data-rp]')?.addEventListener('input', (e) => { replaceStr = e.target.value; render(); });
    container.querySelector('[data-f]').addEventListener('change', async (e) => { const f = e.target.files?.[0]; if (f) { text = await f.text(); render(); } });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(out, tool.title));
    container.querySelector('[data-dl]').addEventListener('click', () => downloadBlob(out, `${slugify(tool.title)}.txt`));
  }

  if (initialFile) initialFile.text().then((t) => { text = t; render(); });
  else render();
}
