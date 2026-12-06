import { copyWithToast, esc, showToast } from './engineUtils.js';

/**
 * Engine 7: Scientific Calculator, Unit Converters, Math, Finance, Health, Date/Time & Randomizers (85+ tools)
 */
export function mountCalculatorsEngine(container, tool) {
  const mode = tool.config?.mode || 'scientific';
  if (mode === 'units') return mountUnitConverter(container, tool);
  if (mode === 'finance') return mountFinanceCalc(container, tool);
  if (mode === 'math') return mountMathCalc(container, tool);
  if (mode === 'time') return mountTimeStudio(container, tool);
  if (mode === 'timer') return mountTimers(container, tool);
  if (mode === 'health') return mountHealthCalc(container, tool);
  if (mode === 'random') return mountRandomizers(container, tool);
  return mountScientificCalc(container);
}

function safeEvalMath(expr) {
  const cleaned = expr.replace(/[^0-9+\-*/().%\s^]/g, '').replace(/\^/g, '**');
  if (!cleaned.trim()) return 0;
  // eslint-disable-next-line no-new-func
  return Function(`"use strict"; return (${cleaned});`)();
}

function mountScientificCalc(container) {
  let expr = '(24 * 15) + 42';
  function render() {
    let res = '';
    try { res = String(safeEvalMath(expr)); } catch { res = 'Error'; }
    const keys = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', ')', '+', '^', 'C', '='];
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <input type="text" class="plinth-input font-mono" value="${esc(expr)}" data-expr style="font-size:1.3rem;font-weight:700;margin-bottom:0.65rem;" />
          <div style="padding:1rem;border:2px solid var(--fg);border-radius:10px;background:var(--yellow);color:#1a1a1a;font-family:var(--font-mono);font-size:1.8rem;font-weight:800;margin-bottom:0.85rem;">= ${esc(res)}</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.45rem;">
            ${keys.map((k) => `<button type="button" class="plinth-btn plinth-btn--sm" data-k="${k}">${k}</button>`).join('')}
          </div>
        </div>
        <div class="engine-side-pane">
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Result (${esc(res)})</button>
        </div>
      </div>
    `;
    container.querySelector('[data-expr]').addEventListener('input', (e) => { expr = e.target.value; render(); });
    container.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
      const k = b.getAttribute('data-k');
      if (k === 'C') expr = '';
      else if (k === '=') expr = res !== 'Error' ? res : expr;
      else expr += k;
      render();
    }));
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(res, 'Calculation Result'));
  }
  render();
}

function mountUnitConverter(container, tool) {
  const tables = {
    length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
    weight: { kg: 1, g: 0.001, mg: 1e-6, lb: 0.45359237, oz: 0.0283495 },
    speed: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, knot: 0.514444 },
    area: { sqm: 1, sqkm: 1e6, sqft: 0.092903, acre: 4046.86, hectare: 10000 },
    volume: { L: 1, mL: 0.001, gal: 3.78541, cup: 0.236588, m3: 1000 },
    bytes: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 },
  };
  let cat = tool.config?.unit || 'length';
  let val = 100;
  let from = Object.keys(tables[cat] || tables.length)[0];
  let to = Object.keys(tables[cat] || tables.length)[1];

  function render() {
    if (cat === 'temperature') {
      const f = ((val * 9) / 5 + 32).toFixed(2);
      const k = (val + 273.15).toFixed(2);
      container.innerHTML = `
        <div class="engine-split">
          <div class="engine-main-pane">
            <div class="control-group"><div class="control-label-row"><span>Celsius (°C)</span></div><input type="number" class="plinth-input font-mono" value="${val}" data-val /></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;margin-top:0.85rem;">
              <div style="padding:1rem;border:2px solid var(--fg);border-radius:10px;background:var(--solid);"><div class="font-mono" style="font-size:0.72rem;">FAHRENHEIT</div><div class="font-mono" style="font-size:1.5rem;font-weight:700;">${f} °F</div></div>
              <div style="padding:1rem;border:2px solid var(--fg);border-radius:10px;background:var(--solid);"><div class="font-mono" style="font-size:0.72rem;">KELVIN</div><div class="font-mono" style="font-size:1.5rem;font-weight:700;">${k} K</div></div>
            </div>
          </div>
          <div class="engine-side-pane"><button type="button" class="plinth-btn" data-temp-sw>Switch to Length</button></div>
        </div>
      `;
      container.querySelector('[data-val]').addEventListener('input', (e) => { val = Number(e.target.value) || 0; render(); });
      container.querySelector('[data-temp-sw]').addEventListener('click', () => { cat = 'length'; from = 'm'; to = 'ft'; render(); });
      return;
    }

    const tbl = tables[cat] || tables.length;
    const keys = Object.keys(tbl);
    if (!tbl[from]) from = keys[0];
    if (!tbl[to]) to = keys[1] || keys[0];
    const out = ((val * tbl[from]) / tbl[to]).toFixed(6).replace(/\.?0+$/, '');

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Value</span></div><input type="number" class="plinth-input font-mono" value="${val}" data-v /></div>
            <div class="control-group"><div class="control-label-row"><span>Converted</span></div><input type="text" readonly class="plinth-input font-mono" value="${out} ${to}" /></div>
          </div>
          <div class="control-row-2" style="margin-top:0.75rem;">
            <select class="plinth-select" data-from>${keys.map((k) => `<option ${k === from ? 'selected' : ''}>${k}</option>`).join('')}</select>
            <select class="plinth-select" data-to>${keys.map((k) => `<option ${k === to ? 'selected' : ''}>${k}</option>`).join('')}</select>
          </div>
        </div>
        <div class="engine-side-pane">
          <select class="plinth-select" data-cat>${[...Object.keys(tables), 'temperature'].map((c) => `<option value="${c}" ${c === cat ? 'selected' : ''}>${c.toUpperCase()}</option>`).join('')}</select>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy ${out} ${to}</button>
        </div>
      </div>
    `;
    container.querySelector('[data-v]').addEventListener('input', (e) => { val = Number(e.target.value) || 0; render(); });
    container.querySelector('[data-from]').addEventListener('change', (e) => { from = e.target.value; render(); });
    container.querySelector('[data-to]').addEventListener('change', (e) => { to = e.target.value; render(); });
    container.querySelector('[data-cat]').addEventListener('change', (e) => { cat = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(`${out} ${to}`, 'Converted Unit'));
  }
  render();
}

function mountFinanceCalc(container, tool) {
  let principal = 10000;
  let rate = 8;
  let years = 5;
  let cost = 40;
  let revenue = 100;
  let finMode = tool.config?.fin || 'compound';

  function render() {
    let title = '';
    let mainMetric = '';
    let details = '';

    if (finMode === 'loan') {
      const r = rate / 100 / 12;
      const n = years * 12;
      const emi = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      title = 'Monthly Payment (EMI)';
      mainMetric = `$${emi.toFixed(2)} / mo`;
      details = `Total paid: $${(emi * n).toFixed(2)} · Total interest: $${(emi * n - principal).toFixed(2)}`;
    } else if (finMode === 'margin') {
      const profit = revenue - cost;
      const margin = revenue ? (profit / revenue) * 100 : 0;
      const markup = cost ? (profit / cost) * 100 : 0;
      title = 'Gross Margin & Markup';
      mainMetric = `${margin.toFixed(1)}% Margin`;
      details = `Profit: $${profit.toFixed(2)} · Markup: ${markup.toFixed(1)}%`;
    } else if (finMode === 'roi') {
      const roi = cost ? ((revenue - cost) / cost) * 100 : 0;
      title = 'Return on Investment (ROI)';
      mainMetric = `${roi.toFixed(2)}%`;
      details = `Net gain: $${(revenue - cost).toFixed(2)}`;
    } else if (finMode === 'salary') {
      const annual = principal * 2080;
      title = 'Hourly ↔ Annual Salary (2080h)';
      mainMetric = `$${annual.toLocaleString()} / yr`;
      details = `$${principal}/hr · $${(annual / 12).toFixed(0)}/mo`;
    } else {
      const fv = principal * Math.pow(1 + rate / 100, years);
      const rule72 = rate > 0 ? (72 / rate).toFixed(1) : '∞';
      title = 'Compound Future Value';
      mainMetric = `$${fv.toFixed(2)}`;
      details = `Gain: $${(fv - principal).toFixed(2)} · Rule of 72 double time: ${rule72} yrs`;
    }

    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:1.4rem;border:2px solid var(--fg);border-radius:12px;background:var(--yellow);color:#1a1a1a;">
            <div class="font-mono" style="font-size:0.74rem;font-weight:700;">${title.toUpperCase()}</div>
            <div class="font-heading" style="font-size:2.3rem;font-weight:800;margin:0.25rem 0;">${mainMetric}</div>
            <div class="font-mono" style="font-size:0.82rem;">${details}</div>
          </div>
        </div>
        <div class="engine-side-pane">
          <select class="plinth-select" data-fm>
            <option value="compound" ${finMode === 'compound' ? 'selected' : ''}>Compound Interest / Rule of 72</option>
            <option value="loan" ${finMode === 'loan' ? 'selected' : ''}>Loan / EMI / Mortgage</option>
            <option value="margin" ${finMode === 'margin' ? 'selected' : ''}>Profit Margin &amp; Markup</option>
            <option value="roi" ${finMode === 'roi' ? 'selected' : ''}>ROI / ROAS</option>
            <option value="salary" ${finMode === 'salary' ? 'selected' : ''}>Hourly ↔ Annual Salary</option>
          </select>
          ${
            finMode === 'margin' || finMode === 'roi'
              ? `<div class="control-group"><div class="control-label-row"><span>Cost ($)</span></div><input type="number" class="plinth-input" value="${cost}" data-k="cost" /></div>
                 <div class="control-group"><div class="control-label-row"><span>Revenue / Return ($)</span></div><input type="number" class="plinth-input" value="${revenue}" data-k="revenue" /></div>`
              : `<div class="control-group"><div class="control-label-row"><span>${finMode === 'salary' ? 'Hourly Rate ($)' : 'Principal ($)'}</span></div><input type="number" class="plinth-input" value="${principal}" data-k="principal" /></div>
                 <div class="control-row-2">
                   <div class="control-group"><div class="control-label-row"><span>Rate (%)</span></div><input type="number" step="0.1" class="plinth-input" value="${rate}" data-k="rate" /></div>
                   <div class="control-group"><div class="control-label-row"><span>Years</span></div><input type="number" class="plinth-input" value="${years}" data-k="years" /></div>
                 </div>`
          }
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Result</button>
        </div>
      </div>
    `;
    container.querySelector('[data-fm]').addEventListener('change', (e) => { finMode = e.target.value; render(); });
    container.querySelectorAll('[data-k]').forEach((el) => el.addEventListener('input', () => {
      const k = el.getAttribute('data-k');
      const v = Number(el.value) || 0;
      if (k === 'principal') principal = v;
      if (k === 'rate') rate = v;
      if (k === 'years') years = Math.max(1, v);
      if (k === 'cost') cost = v;
      if (k === 'revenue') revenue = v;
      render();
    }));
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(`${mainMetric} — ${details}`, title));
  }
  render();
}

function mountMathCalc(container) {
  let a = 24;
  let b = 36;
  const gcd = (x, y) => (y === 0 ? Math.abs(x) : gcd(y, x % y));
  const isPrime = (n) => {
    if (n < 2) return false;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  };
  const toRoman = (n) => {
    if (n <= 0 || n > 3999) return '1..3999 only';
    const map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let res = '';
    for (const [v, s] of map) { while (n >= v) { res += s; n -= v; } }
    return res;
  };
  function render() {
    const g = gcd(a, b);
    const lcm = g ? Math.abs(a * b) / g : 0;
    const pctChange = a ? (((b - a) / a) * 100).toFixed(2) : '0';
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.65rem;">
            ${[
              ['A% of B', ((a / 100) * b).toFixed(2)],
              ['% Change (A → B)', `${pctChange}%`],
              ['GCD / LCM', `${g} / ${lcm}`],
              [`Is ${a} Prime?`, isPrime(Math.floor(a)) ? 'YES (Prime)' : 'NO (Composite)'],
              [`${a} in Roman`, toRoman(Math.floor(a))],
              ['A mod B', b ? a % b : 0],
            ].map(([k, v]) => `<div style="padding:0.75rem;border:2px solid var(--fg);border-radius:10px;background:var(--solid);"><div class="font-mono" style="font-size:0.7rem;color:var(--fg-3);">${k}</div><div class="font-mono" style="font-size:1.1rem;font-weight:700;">${v}</div></div>`).join('')}
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Number A</span></div><input type="number" class="plinth-input" value="${a}" data-a /></div>
          <div class="control-group"><div class="control-label-row"><span>Number B</span></div><input type="number" class="plinth-input" value="${b}" data-b /></div>
        </div>
      </div>
    `;
    container.querySelector('[data-a]').addEventListener('input', (e) => { a = Number(e.target.value) || 0; render(); });
    container.querySelector('[data-b]').addEventListener('input', (e) => { b = Number(e.target.value) || 0; render(); });
  }
  render();
}

function mountTimeStudio(container) {
  let unix = Math.floor(Date.now() / 1000);
  let d1 = new Date().toISOString().slice(0, 10);
  let d2 = '2026-12-31';
  function render() {
    const dt = new Date(unix * 1000);
    const diffDays = Math.round((new Date(d2) - new Date(d1)) / 86400000);
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:1rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);margin-bottom:0.85rem;">
            <div class="font-mono" style="font-size:0.74rem;color:var(--fg-3);">ISO 8601 · LOCAL</div>
            <div class="font-mono" style="font-size:1.1rem;font-weight:700;">${dt.toISOString()}</div>
            <div class="font-mono" style="font-size:0.85rem;margin-top:0.25rem;">${dt.toLocaleString()}</div>
          </div>
          <div style="padding:1rem;border:2px solid var(--fg);border-radius:12px;background:var(--yellow);color:#1a1a1a;">
            <div class="font-mono" style="font-size:0.74rem;">DATE DIFFERENCE</div>
            <div class="font-mono" style="font-size:1.4rem;font-weight:800;">${diffDays} days (${(diffDays / 7).toFixed(1)} weeks)</div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Unix Timestamp (sec)</span></div><input type="number" class="plinth-input font-mono" value="${unix}" data-u /></div>
          <button type="button" class="plinth-btn plinth-btn--sm" data-now>Set to Now</button>
          <div class="control-row-2">
            <input type="date" class="plinth-input" value="${d1}" data-d1 />
            <input type="date" class="plinth-input" value="${d2}" data-d2 />
          </div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy ISO Timestamp</button>
        </div>
      </div>
    `;
    container.querySelector('[data-u]').addEventListener('input', (e) => { unix = Number(e.target.value) || 0; render(); });
    container.querySelector('[data-now]').addEventListener('click', () => { unix = Math.floor(Date.now() / 1000); render(); });
    container.querySelector('[data-d1]').addEventListener('change', (e) => { d1 = e.target.value; render(); });
    container.querySelector('[data-d2]').addEventListener('change', (e) => { d2 = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(dt.toISOString(), 'ISO Timestamp'));
  }
  render();
}

function mountTimers(container, tool) {
  let seconds = tool.title.toLowerCase().includes('pomodoro') ? 25 * 60 : 60;
  let running = false;
  let interval = null;

  function fmt(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:2rem;border:2px solid var(--fg);border-radius:14px;background:var(--yellow);color:#1a1a1a;text-align:center;">
            <div class="font-mono" style="font-size:3.5rem;font-weight:800;">${fmt(seconds)}</div>
            <div class="font-mono" style="font-size:0.8rem;">${running ? 'RUNNING' : 'PAUSED'}</div>
          </div>
        </div>
        <div class="engine-side-pane">
          <button type="button" class="plinth-btn plinth-btn--primary" data-tog>${running ? '⏸ Pause' : '▶ Start'}</button>
          <button type="button" class="plinth-btn" data-reset>↻ Reset 25:00</button>
          <button type="button" class="plinth-btn" data-1m>Set 01:00</button>
        </div>
      </div>
    `;
    container.querySelector('[data-tog]').addEventListener('click', () => {
      running = !running;
      clearInterval(interval);
      if (running) {
        interval = setInterval(() => {
          if (!container.isConnected) { clearInterval(interval); return; }
          if (seconds > 0) { seconds--; render(); }
          else { running = false; clearInterval(interval); showToast('Timer finished!', 'ok'); render(); }
        }, 1000);
      }
      render();
    });
    container.querySelector('[data-reset]').addEventListener('click', () => { running = false; clearInterval(interval); seconds = 25 * 60; render(); });
    container.querySelector('[data-1m]').addEventListener('click', () => { running = false; clearInterval(interval); seconds = 60; render(); });
  }
  render();
}

function mountHealthCalc(container) {
  let kg = 70;
  let cm = 175;
  let age = 26;
  function render() {
    const bmi = kg / Math.pow(cm / 100, 2);
    const bmr = 10 * kg + 6.25 * cm - 5 * age + 5;
    const tdee = Math.round(bmr * 1.45);
    const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
            <div style="padding:1.1rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);"><div class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">BMI</div><div class="font-mono" style="font-size:1.8rem;font-weight:800;">${bmi.toFixed(1)}</div><div class="font-mono" style="font-size:0.76rem;">${cat}</div></div>
            <div style="padding:1.1rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);"><div class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">EST. TDEE (LIGHT ACTIVE)</div><div class="font-mono" style="font-size:1.8rem;font-weight:800;">${tdee} kcal</div></div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Weight (kg)</span></div><input type="number" class="plinth-input" value="${kg}" data-k /></div>
          <div class="control-group"><div class="control-label-row"><span>Height (cm)</span></div><input type="number" class="plinth-input" value="${cm}" data-c /></div>
          <div class="control-group"><div class="control-label-row"><span>Age</span></div><input type="number" class="plinth-input" value="${age}" data-a /></div>
        </div>
      </div>
    `;
    container.querySelector('[data-k]').addEventListener('input', (e) => { kg = Math.max(1, Number(e.target.value) || 70); render(); });
    container.querySelector('[data-c]').addEventListener('input', (e) => { cm = Math.max(50, Number(e.target.value) || 175); render(); });
    container.querySelector('[data-a]').addEventListener('input', (e) => { age = Math.max(1, Number(e.target.value) || 26); render(); });
  }
  render();
}

function mountRandomizers(container) {
  let items = 'Blob Studio\nShadow Builder\nGradient Noise\nPalette Contrast\nPattern Tiles\nMarquee Sticker';
  let result = 'Roll to pick!';
  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:1.4rem;border:2px solid var(--fg);border-radius:12px;background:var(--yellow);color:#1a1a1a;font-size:1.5rem;font-weight:800;text-align:center;margin-bottom:0.8rem;">${esc(result)}</div>
          <textarea class="plinth-textarea font-mono" rows="5" data-i>${esc(items)}</textarea>
        </div>
        <div class="engine-side-pane">
          <button type="button" class="plinth-btn plinth-btn--primary" data-pick>🎯 Pick Random Item</button>
          <button type="button" class="plinth-btn" data-dice>🎲 Roll d6 + Coin</button>
          <button type="button" class="plinth-btn" data-num>🔢 Random 1–1000</button>
        </div>
      </div>
    `;
    container.querySelector('[data-i]').addEventListener('input', (e) => { items = e.target.value; });
    container.querySelector('[data-pick]').addEventListener('click', () => {
      const list = items.split('\n').map((s) => s.trim()).filter(Boolean);
      result = list.length ? list[Math.floor(Math.random() * list.length)] : 'Add items';
      render();
    });
    container.querySelector('[data-dice]').addEventListener('click', () => {
      result = `🎲 d6: ${Math.floor(Math.random() * 6) + 1} · 🪙 ${Math.random() < 0.5 ? 'HEADS' : 'TAILS'}`;
      render();
    });
    container.querySelector('[data-num]').addEventListener('click', () => {
      result = `#${Math.floor(Math.random() * 1000) + 1}`;
      render();
    });
  }
  render();
}
