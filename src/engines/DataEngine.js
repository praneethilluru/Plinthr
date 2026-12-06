import { copyWithToast, downloadBlob, esc, showToast, slugify } from './engineUtils.js';

/**
 * Engine 4: JSON, CSV, TSV, YAML, SQL, Statistics & Mock Data Studio (42+ tools)
 */
export function mountDataEngine(container, tool, initialFile = null) {
  const mode = tool.config?.mode || 'json';

  if (mode === 'stats') return mountStatsCalc(container);
  if (mode === 'mock') return mountMockGen(container);
  if (mode === 'csv') return mountCsvStudio(container, tool, initialFile);
  return mountJsonStudio(container, tool, initialFile);
}

function parseCsvRows(text, delim = ',') {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delim && !inQuotes) {
      row.push(cell);
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell);
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

function toYaml(val, indent = 0) {
  const pad = '  '.repeat(indent);
  if (val === null) return 'null';
  if (typeof val !== 'object') return typeof val === 'string' ? JSON.stringify(val) : String(val);
  if (Array.isArray(val)) {
    if (!val.length) return '[]';
    return val
      .map((item) =>
        typeof item === 'object' && item !== null
          ? `${pad}-\n${toYaml(item, indent + 1)}`
          : `${pad}- ${toYaml(item, 0)}`
      )
      .join('\n');
  }
  const entries = Object.entries(val);
  if (!entries.length) return '{}';
  return entries
    .map(([k, v]) =>
      typeof v === 'object' && v !== null
        ? `${pad}${k}:\n${toYaml(v, indent + 1)}`
        : `${pad}${k}: ${toYaml(v, 0)}`
    )
    .join('\n');
}

function jsonToTs(val, name = 'Root') {
  const infer = (v) => {
    if (v === null) return 'null';
    if (Array.isArray(v)) return v.length ? `${infer(v[0])}[]` : 'unknown[]';
    if (typeof v === 'object') {
      const fields = Object.entries(v)
        .map(([k, child]) => `  ${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${infer(child)};`)
        .join('\n');
      return `{\n${fields}\n}`;
    }
    return typeof v;
  };
  return `export interface ${name} ${infer(val).startsWith('{') ? infer(val) : `{ value: ${infer(val)}; }`}`;
}

function flattenObj(obj, prefix = '', res = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      flattenObj(v, key, res);
    } else {
      res[key] = v;
    }
  }
  return res;
}

function sortKeysDeep(val) {
  if (Array.isArray(val)) return val.map(sortKeysDeep);
  if (val && typeof val === 'object') {
    return Object.keys(val)
      .sort()
      .reduce((acc, k) => {
        acc[k] = sortKeysDeep(val[k]);
        return acc;
      }, {});
  }
  return val;
}

function mountJsonStudio(container, tool, initialFile) {
  let input = JSON.stringify(
    {
      studio: 'Plinthr',
      localOnly: true,
      toolsCount: 550,
      categories: ['Images', 'PDF', 'Data', 'Developer', 'Design'],
      metrics: { uploads: 0, speed: 'instant' },
    },
    null,
    2
  );
  let input2 = JSON.stringify(
    {
      studio: 'Plinthr',
      localOnly: true,
      toolsCount: 552,
      categories: ['Images', 'PDF', 'Data', 'Developer', 'Design', 'Media'],
    },
    null,
    2
  );
  let activeView = tool.config?.view || 'formatted';
  let jsonPathExpr = '$.categories[0]';

  function evalJsonPath(obj, expr) {
    try {
      const cleaned = expr.replace(/^\$\.?/, '');
      if (!cleaned) return obj;
      const parts = cleaned.replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean);
      let cur = obj;
      for (const p of parts) cur = cur?.[p];
      return cur;
    } catch {
      return undefined;
    }
  }

  function computeOutput() {
    try {
      const parsed = JSON.parse(input);
      if (activeView === 'minify') return { ok: true, text: JSON.stringify(parsed) };
      if (activeView === 'sort') return { ok: true, text: JSON.stringify(sortKeysDeep(parsed), null, 2) };
      if (activeView === 'flatten') return { ok: true, text: JSON.stringify(flattenObj(parsed), null, 2) };
      if (activeView === 'yaml') return { ok: true, text: toYaml(parsed) };
      if (activeView === 'ts') return { ok: true, text: jsonToTs(parsed) };
      if (activeView === 'schema') {
        const schema = {
          $schema: 'https://json-schema.org/draft/2020-12/schema',
          type: Array.isArray(parsed) ? 'array' : typeof parsed,
          properties:
            parsed && typeof parsed === 'object' && !Array.isArray(parsed)
              ? Object.fromEntries(Object.entries(parsed).map(([k, v]) => [k, { type: Array.isArray(v) ? 'array' : typeof v }]))
              : undefined,
        };
        return { ok: true, text: JSON.stringify(schema, null, 2) };
      }
      if (activeView === 'sql') {
        const rows = Array.isArray(parsed) ? parsed : [parsed];
        const cols = Object.keys(rows[0] || {});
        const sql = rows
          .map((r) => `INSERT INTO records (${cols.join(', ')}) VALUES (${cols.map((c) => JSON.stringify(r[c] ?? null)).join(', ')});`)
          .join('\n');
        return { ok: true, text: sql };
      }
      if (activeView === 'csv') {
        const rows = Array.isArray(parsed) ? parsed : [parsed];
        const cols = Object.keys(rows[0] || {});
        return {
          ok: true,
          text: [cols.join(','), ...rows.map((r) => cols.map((c) => JSON.stringify(r[c] ?? '')).join(','))].join('\n'),
        };
      }
      if (activeView === 'jsonpath') {
        return { ok: true, text: JSON.stringify(evalJsonPath(parsed, jsonPathExpr), null, 2) };
      }
      if (activeView === 'diff') {
        const b = JSON.parse(input2);
        const keys = new Set([...Object.keys(parsed || {}), ...Object.keys(b || {})]);
        const diffs = [];
        keys.forEach((k) => {
          const av = JSON.stringify(parsed?.[k]);
          const bv = JSON.stringify(b?.[k]);
          if (av !== bv) diffs.push(`${k}:\n  - ${av}\n  + ${bv}`);
        });
        return { ok: true, text: diffs.length ? diffs.join('\n\n') : 'No top-level differences.' };
      }
      return { ok: true, text: JSON.stringify(parsed, null, 2) };
    } catch (err) {
      return { ok: false, text: `JSON Parse Error: ${err.message}` };
    }
  }

  function render() {
    const out = computeOutput();
    const views = [
      ['formatted', 'Format'],
      ['minify', 'Minify'],
      ['sort', 'Sort Keys'],
      ['flatten', 'Flatten'],
      ['yaml', 'YAML'],
      ['ts', 'TypeScript'],
      ['schema', 'Schema'],
      ['csv', 'CSV'],
      ['sql', 'SQL'],
      ['jsonpath', 'JSONPath'],
      ['diff', 'Diff'],
    ];

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="segmented-group" style="margin-bottom:0.75rem;">
            ${views.map(([id, lbl]) => `<button type="button" class="seg-btn ${activeView === id ? 'is-active' : ''}" data-v="${id}">${lbl}</button>`).join('')}
          </div>

          <div class="control-row-2">
            <div class="control-group">
              <div class="control-label-row"><span>Input JSON</span><label class="seg-btn" style="cursor:pointer;">Open .json<input type="file" accept=".json,.txt" hidden data-f /></label></div>
              <textarea class="plinth-textarea font-mono" rows="11" data-in>${esc(input)}</textarea>
            </div>
            <div class="control-group">
              <div class="control-label-row">
                <span>${activeView === 'diff' ? 'Compare JSON B' : 'Output'}</span>
                <span class="control-val" style="color:${out.ok ? 'var(--ok)' : 'var(--bad)'};">${out.ok ? 'VALID' : 'ERROR'}</span>
              </div>
              ${
                activeView === 'diff'
                  ? `<textarea class="plinth-textarea font-mono" rows="5" data-in2>${esc(input2)}</textarea>
                     <pre class="tool-code-pre" style="margin-top:0.5rem;padding:0.6rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);max-height:130px;">${esc(out.text)}</pre>`
                  : `<pre class="tool-code-pre" style="min-height:225px;max-height:260px;padding:0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);">${esc(out.text)}</pre>`
              }
            </div>
          </div>
        </div>

        <div class="engine-side-pane">
          ${
            activeView === 'jsonpath'
              ? `<div class="control-group"><div class="control-label-row"><span>JSONPath Query</span></div><input type="text" class="plinth-input font-mono" value="${esc(jsonPathExpr)}" data-jp /></div>`
              : ''
          }
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Output</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-dl>↓ Export File</button>
          <button type="button" class="plinth-btn" data-sample>Load Array Sample</button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { activeView = b.getAttribute('data-v'); render(); }));
    container.querySelector('[data-in]').addEventListener('input', (e) => { input = e.target.value; render(); });
    container.querySelector('[data-in2]')?.addEventListener('input', (e) => { input2 = e.target.value; render(); });
    container.querySelector('[data-jp]')?.addEventListener('input', (e) => { jsonPathExpr = e.target.value; render(); });
    container.querySelector('[data-f]').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (f) { input = await f.text(); render(); }
    });
    container.querySelector('[data-sample]').addEventListener('click', () => {
      input = JSON.stringify([
        { id: 1, name: 'Blob Generator', category: 'Shapes', local: true },
        { id: 2, name: 'PDF Merger', category: 'PDF', local: true },
        { id: 3, name: 'Contrast Studio', category: 'Color', local: true },
      ], null, 2);
      render();
    });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(out.text, tool.title));
    container.querySelector('[data-dl]').addEventListener('click', () => {
      const ext = activeView === 'yaml' ? 'yaml' : activeView === 'ts' ? 'ts' : activeView === 'csv' ? 'csv' : activeView === 'sql' ? 'sql' : 'json';
      downloadBlob(out.text, `${slugify(tool.title)}.${ext}`);
    });
  }

  if (initialFile) {
    initialFile.text().then((t) => { input = t; render(); });
  } else {
    render();
  }
}

function mountCsvStudio(container, tool, initialFile) {
  let csv = `tool,category,speed_ms,local\nBlob SVG,Design,12,true\nPDF Merge,PDF,45,true\nJSON Studio,Data,8,true\nQR Generator,Utilities,15,true\nBlob SVG,Design,12,true`;
  let delim = ',';
  let view = tool.config?.view || 'table';

  function render() {
    const rows = parseCsvRows(csv, delim);
    const headers = rows[0] || [];
    const dataRows = rows.slice(1);
    const seen = new Set();
    const deduped = [headers, ...dataRows.filter((r) => { const k = r.join('|'); if (seen.has(k)) return false; seen.add(k); return true; })];

    let outputText = '';
    if (view === 'json') {
      outputText = JSON.stringify(
        dataRows.map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? '']))),
        null,
        2
      );
    } else if (view === 'tsv') {
      outputText = rows.map((r) => r.join('\t')).join('\n');
    } else if (view === 'sql') {
      outputText = dataRows
        .map((r) => `INSERT INTO data (${headers.join(', ')}) VALUES (${r.map((v) => `'${String(v).replace(/'/g, "''")}'`).join(', ')});`)
        .join('\n');
    } else if (view === 'dedupe') {
      outputText = deduped.map((r) => r.join(',')).join('\n');
    } else {
      outputText = `${dataRows.length} rows · ${headers.length} columns · ${dataRows.length - (deduped.length - 1)} duplicate rows`;
    }

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="segmented-group" style="margin-bottom:0.75rem;">
            ${[
              ['table', 'Table & Profile'],
              ['json', 'To JSON'],
              ['tsv', 'To TSV'],
              ['sql', 'To SQL'],
              ['dedupe', 'Dedupe Rows'],
            ].map(([id, l]) => `<button type="button" class="seg-btn ${view === id ? 'is-active' : ''}" data-v="${id}">${l}</button>`).join('')}
          </div>
          <textarea class="plinth-textarea font-mono" rows="6" data-csv>${esc(csv)}</textarea>
          ${
            view === 'table'
              ? `<div style="margin-top:0.75rem;overflow:auto;border:1.5px solid var(--fg);border-radius:8px;max-height:200px;">
                   <table style="width:100%;border-collapse:collapse;font-size:0.78rem;">
                     <thead><tr style="background:var(--yellow);color:#1a1a1a;">${headers.map((h) => `<th style="padding:0.4rem 0.6rem;border-bottom:1.5px solid var(--fg);text-align:left;">${esc(h)}</th>`).join('')}</tr></thead>
                     <tbody>${dataRows.map((r) => `<tr>${headers.map((_, i) => `<td style="padding:0.35rem 0.6rem;border-bottom:1px solid var(--line);">${esc(r[i] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody>
                   </table>
                 </div>`
              : `<pre class="tool-code-pre" style="margin-top:0.75rem;padding:0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);max-height:200px;">${esc(outputText)}</pre>`
          }
        </div>
        <div class="engine-side-pane">
          <label class="plinth-btn plinth-btn--sm" style="width:100%;">Open .CSV / .TSV<input type="file" accept=".csv,.tsv,.txt" hidden data-f /></label>
          <div class="control-group"><div class="control-label-row"><span>Delimiter</span></div>
            <select class="plinth-select" data-d>
              <option value="," ${delim === ',' ? 'selected' : ''}>Comma (,)</option>
              <option value=";" ${delim === ';' ? 'selected' : ''}>Semicolon (;)</option>
              <option value="\t" ${delim === '\t' ? 'selected' : ''}>Tab (TSV)</option>
            </select>
          </div>
          <div class="font-mono" style="font-size:0.76rem;color:var(--fg-3);">${dataRows.length} data rows · ${headers.length} columns</div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Output</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-dl>↓ Export</button>
        </div>
      </div>
    `;
    container.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { view = b.getAttribute('data-v'); render(); }));
    container.querySelector('[data-csv]').addEventListener('input', (e) => { csv = e.target.value; render(); });
    container.querySelector('[data-d]').addEventListener('change', (e) => { delim = e.target.value; render(); });
    container.querySelector('[data-f]').addEventListener('change', async (e) => { const f = e.target.files?.[0]; if (f) { csv = await f.text(); render(); } });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(outputText, tool.title));
    container.querySelector('[data-dl]').addEventListener('click', () => downloadBlob(outputText, `${slugify(tool.title)}.${view === 'json' ? 'json' : view === 'sql' ? 'sql' : 'csv'}`));
  }

  if (initialFile) {
    initialFile.text().then((t) => { csv = t; render(); });
  } else {
    render();
  }
}

function mountStatsCalc(container) {
  let raw = '12, 18, 22, 24, 24, 31, 35, 42, 48';
  function render() {
    const nums = raw.split(/[\s,;]+/).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
    const n = nums.length;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = n ? sum / n : 0;
    const median = n ? (n % 2 ? nums[(n - 1) / 2] : (nums[n / 2 - 1] + nums[n / 2]) / 2) : 0;
    const variance = n ? nums.reduce((a, x) => a + Math.pow(x - mean, 2), 0) / n : 0;
    const stdDev = Math.sqrt(variance);
    const p90 = n ? nums[Math.min(n - 1, Math.floor(0.9 * (n - 1)))] : 0;

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <textarea class="plinth-textarea font-mono" rows="4" data-raw>${esc(raw)}</textarea>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.65rem;margin-top:0.85rem;">
            ${[
              ['Count', n],
              ['Sum', sum.toFixed(2)],
              ['Mean', mean.toFixed(3)],
              ['Median', median.toFixed(3)],
              ['Std Dev', stdDev.toFixed(3)],
              ['90th %ile', p90.toFixed(2)],
            ].map(([k, v]) => `<div style="padding:0.75rem;border:2px solid var(--fg);border-radius:10px;background:var(--solid);"><div class="font-mono" style="font-size:0.7rem;color:var(--fg-3);">${k}</div><div class="font-mono" style="font-size:1.15rem;font-weight:700;">${v}</div></div>`).join('')}
          </div>
        </div>
        <div class="engine-side-pane">
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Summary</button>
        </div>
      </div>
    `;
    container.querySelector('[data-raw]').addEventListener('input', (e) => { raw = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () =>
      copyWithToast(`Count=${n}, Sum=${sum}, Mean=${mean.toFixed(3)}, Median=${median}, StdDev=${stdDev.toFixed(3)}, P90=${p90}`, 'Stats Summary')
    );
  }
  render();
}

function mountMockGen(container) {
  let count = 5;
  let fmt = 'json';
  const names = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Linus Torvalds', 'Margaret Hamilton', 'Ken Thompson', 'Barbara Liskov'];
  const roles = ['Designer', 'Engineer', 'Architect', 'Researcher'];
  function generate() {
    const rows = Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      name: names[i % names.length],
      email: `user${i + 1}@plinthr.local`,
      role: roles[i % roles.length],
      score: Math.floor(60 + Math.random() * 40),
    }));
    return fmt === 'csv'
      ? ['id,name,email,role,score', ...rows.map((r) => `${r.id},"${r.name}",${r.email},${r.role},${r.score}`)].join('\n')
      : JSON.stringify(rows, null, 2);
  }
  function render() {
    const out = generate();
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane"><pre class="tool-code-pre" style="min-height:240px;max-height:290px;padding:0.85rem;border:2px solid var(--fg);border-radius:10px;background:var(--bg-2);">${esc(out)}</pre></div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Rows</span><span class="control-val">${count}</span></div><input type="range" min="1" max="50" value="${count}" data-c /></div>
          <div class="segmented-group">
            <button type="button" class="seg-btn ${fmt === 'json' ? 'is-active' : ''}" data-f="json">JSON</button>
            <button type="button" class="seg-btn ${fmt === 'csv' ? 'is-active' : ''}" data-f="csv">CSV</button>
          </div>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-roll>🎲 Regenerate</button>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Mock Data</button>
          <button type="button" class="plinth-btn" data-dl>↓ Download .${fmt}</button>
        </div>
      </div>
    `;
    container.querySelector('[data-c]').addEventListener('input', (e) => { count = Number(e.target.value); render(); });
    container.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { fmt = b.getAttribute('data-f'); render(); }));
    container.querySelector('[data-roll]').addEventListener('click', render);
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(out, 'Mock Data'));
    container.querySelector('[data-dl]').addEventListener('click', () => downloadBlob(out, `mock-data.${fmt}`));
  }
  render();
}
