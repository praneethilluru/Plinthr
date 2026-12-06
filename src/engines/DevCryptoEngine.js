import { copyWithToast, downloadBlob, esc, showToast, slugify } from './engineUtils.js';

/**
 * Engine 5: Developer, Encoders, Regex, Diff, JWT, Web Crypto, API, Git, Infra (125+ tools)
 */
export function mountDevCryptoEngine(container, tool) {
  const mode = tool.config?.mode || 'encoder';
  if (mode === 'regex') return mountRegexTester(container);
  if (mode === 'diff') return mountDiffChecker(container);
  if (mode === 'jwt') return mountJwtStudio(container);
  if (mode === 'password') return mountPasswordGen(container, tool);
  if (mode === 'hash') return mountHashStudio(container);
  if (mode === 'totp') return mountTotpStudio(container);
  if (mode === 'keys') return mountKeyPairGen(container);
  if (mode === 'aes') return mountAesText(container);
  if (mode === 'url') return mountUrlStudio(container);
  if (mode === 'api') return mountApiGen(container);
  if (mode === 'subnet') return mountSubnetCalc(container);
  if (mode === 'chmod') return mountChmodCalc(container);
  if (mode === 'base-conv') return mountBaseConverter(container);
  if (mode === 'git') return mountGitHelper(container);
  if (mode === 'cron') return mountCronHelper(container);
  if (mode === 'formatter') return mountCodeFormatter(container, tool);
  if (mode === 'ref') return mountReferenceTable(container, tool);
  return mountEncoderStudio(container, tool);
}

function mountEncoderStudio(container, tool) {
  let op = tool.config?.op || 'base64-encode';
  let input = 'Plinthr Neo-Brutalist Studio 2026!';
  const ops = [
    ['base64-encode', 'Base64 Encode'],
    ['base64-decode', 'Base64 Decode'],
    ['url-encode', 'URL Encode'],
    ['url-decode', 'URL Decode'],
    ['html-encode', 'HTML Encode'],
    ['html-decode', 'HTML Decode'],
    ['hex-encode', 'Text → Hex'],
    ['hex-decode', 'Hex → Text'],
    ['bin-encode', 'Text → Binary'],
    ['bin-decode', 'Binary → Text'],
    ['rot13', 'ROT13'],
    ['morse', 'Morse Code'],
    ['unicode-esc', 'Unicode Escape'],
    ['uuid', 'UUID / NanoID Batch'],
  ];

  function transform() {
    try {
      const bytes = new TextEncoder().encode(input);
      if (op === 'base64-encode') return btoa(String.fromCharCode(...bytes));
      if (op === 'base64-decode') return new TextDecoder().decode(Uint8Array.from(atob(input.trim()), (c) => c.charCodeAt(0)));
      if (op === 'url-encode') return encodeURIComponent(input);
      if (op === 'url-decode') return decodeURIComponent(input);
      if (op === 'html-encode') return esc(input);
      if (op === 'html-decode') { const d = document.createElement('textarea'); d.innerHTML = input; return d.value; }
      if (op === 'hex-encode') return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join(' ');
      if (op === 'hex-decode') return new TextDecoder().decode(new Uint8Array(input.trim().split(/\s+/).map((h) => parseInt(h, 16))));
      if (op === 'bin-encode') return [...bytes].map((b) => b.toString(2).padStart(8, '0')).join(' ');
      if (op === 'bin-decode') return new TextDecoder().decode(new Uint8Array(input.trim().split(/\s+/).map((b) => parseInt(b, 2))));
      if (op === 'rot13') return input.replace(/[a-zA-Z]/g, (c) => String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c = c.charCodeAt(0) + 13) ? c : c - 26));
      if (op === 'morse') {
        const m = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', ' ': '/' };
        return input.toUpperCase().split('').map((c) => m[c] || c).join(' ');
      }
      if (op === 'unicode-esc') return [...input].map((c) => `\\u{${c.codePointAt(0).toString(16).toUpperCase()}}`).join('');
      if (op === 'uuid') {
        return Array.from({ length: 6 }, () => crypto.randomUUID()).join('\n');
      }
      return input;
    } catch (e) {
      return `Error: ${e.message}`;
    }
  }

  function render() {
    const out = transform();
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-group"><div class="control-label-row"><span>Input</span></div><textarea class="plinth-textarea font-mono" rows="5" data-in>${esc(input)}</textarea></div>
          <div class="control-group" style="margin-top:0.75rem;"><div class="control-label-row"><span>Output</span></div><pre class="tool-code-pre" style="min-height:110px;padding:0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);">${esc(out)}</pre></div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Operation</span></div>
            <select class="plinth-select" data-op>${ops.map(([id, l]) => `<option value="${id}" ${op === id ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Result</button>
          <button type="button" class="plinth-btn" data-swap>⇄ Swap Input/Output</button>
        </div>
      </div>
    `;
    container.querySelector('[data-in]').addEventListener('input', (e) => { input = e.target.value; render(); });
    container.querySelector('[data-op]').addEventListener('change', (e) => { op = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(out, 'Encoded Output'));
    container.querySelector('[data-swap]').addEventListener('click', () => { input = out; render(); });
  }
  render();
}

function mountRegexTester(container) {
  let pattern = '\\b[a-z]+\\d+\\b';
  let flags = 'gi';
  let sample = 'item12, test, badge99, plinthr2026, studio';
  function render() {
    let matches = [];
    let err = '';
    try {
      const re = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`);
      matches = [...sample.matchAll(re)].map((m) => `${m[0]} (index ${m.index})`);
    } catch (e) {
      err = e.message;
    }
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-row-2">
            <div class="control-group"><div class="control-label-row"><span>Pattern</span></div><input type="text" class="plinth-input font-mono" value="${esc(pattern)}" data-p /></div>
            <div class="control-group"><div class="control-label-row"><span>Flags</span></div><input type="text" class="plinth-input font-mono" value="${esc(flags)}" data-f /></div>
          </div>
          <div class="control-group" style="margin-top:0.75rem;"><div class="control-label-row"><span>Test Text</span></div><textarea class="plinth-textarea font-mono" rows="5" data-s>${esc(sample)}</textarea></div>
          <pre class="tool-code-pre" style="margin-top:0.75rem;padding:0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);">${err ? esc(err) : esc(matches.length ? matches.join('\n') : 'No matches')}</pre>
        </div>
        <div class="engine-side-pane">
          <div class="font-mono" style="font-size:0.8rem;">Matches found: <strong>${matches.length}</strong></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Matches</button>
        </div>
      </div>
    `;
    container.querySelector('[data-p]').addEventListener('input', (e) => { pattern = e.target.value; render(); });
    container.querySelector('[data-f]').addEventListener('input', (e) => { flags = e.target.value; render(); });
    container.querySelector('[data-s]').addEventListener('input', (e) => { sample = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(matches.join('\n'), 'Regex Matches'));
  }
  render();
}

function mountDiffChecker(container) {
  let a = 'line 1: plinthr\nline 2: jellykit\nline 3: local';
  let b = 'line 1: plinthr\nline 2: backbencher\nline 3: local\nline 4: fast';
  function render() {
    const la = a.split('\n');
    const lb = b.split('\n');
    const max = Math.max(la.length, lb.length);
    const out = [];
    for (let i = 0; i < max; i++) {
      if (la[i] === lb[i]) out.push(`  ${la[i] ?? ''}`);
      else {
        if (la[i] !== undefined) out.push(`- ${la[i]}`);
        if (lb[i] !== undefined) out.push(`+ ${lb[i]}`);
      }
    }
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-row-2">
            <textarea class="plinth-textarea font-mono" rows="6" data-a>${esc(a)}</textarea>
            <textarea class="plinth-textarea font-mono" rows="6" data-b>${esc(b)}</textarea>
          </div>
          <pre class="tool-code-pre" style="margin-top:0.75rem;padding:0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);">${esc(out.join('\n'))}</pre>
        </div>
        <div class="engine-side-pane"><button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Diff</button></div>
      </div>
    `;
    container.querySelector('[data-a]').addEventListener('input', (e) => { a = e.target.value; render(); });
    container.querySelector('[data-b]').addEventListener('input', (e) => { b = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(out.join('\n'), 'Line Diff'));
  }
  render();
}

function mountJwtStudio(container) {
  let token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJwbGludGhyIiwibG9jYWwiOnRydWUsImlhdCI6MTc5NjU0NDAwMH0.signature';
  let secret = 'plinthr-dev-secret';

  const b64u = (s) => btoa(s).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  async function signSample() {
    const header = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = b64u(JSON.stringify({ sub: 'plinthr', iat: Math.floor(Date.now() / 1000), local: true }));
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`${header}.${payload}`));
    const sigStr = btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    token = `${header}.${payload}.${sigStr}`;
    render();
    showToast('Signed fresh HS256 JWT', 'ok');
  }

  function decodePart(part) {
    try {
      const padded = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
      return JSON.stringify(JSON.parse(atob(padded)), null, 2);
    } catch {
      return 'Invalid Base64URL segment';
    }
  }

  function render() {
    const parts = token.split('.');
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-group"><div class="control-label-row"><span>JWT Token</span></div><textarea class="plinth-textarea font-mono" rows="3" data-t>${esc(token)}</textarea></div>
          <div class="control-row-2" style="margin-top:0.75rem;">
            <div><div class="control-label-row"><span>Header</span></div><pre class="tool-code-pre" style="padding:0.65rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);">${esc(decodePart(parts[0] || ''))}</pre></div>
            <div><div class="control-label-row"><span>Payload</span></div><pre class="tool-code-pre" style="padding:0.65rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);">${esc(decodePart(parts[1] || ''))}</pre></div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>HS256 Signing Secret</span></div><input type="text" class="plinth-input font-mono" value="${esc(secret)}" data-s /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-sign>Sign Fresh JWT</button>
          <button type="button" class="plinth-btn" data-copy>Copy Token</button>
        </div>
      </div>
    `;
    container.querySelector('[data-t]').addEventListener('input', (e) => { token = e.target.value; render(); });
    container.querySelector('[data-s]').addEventListener('input', (e) => { secret = e.target.value; });
    container.querySelector('[data-sign]').addEventListener('click', signSample);
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(token, 'JWT Token'));
  }
  render();
}

function mountPasswordGen(container) {
  let len = 20;
  let upper = true;
  let digits = true;
  let symbols = true;
  let list = [];
  function roll() {
    const chars = 'abcdefghijkmnopqrstuvwxyz' + (upper ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : '') + (digits ? '23456789' : '') + (symbols ? '!@#$%^&*-_+=?' : '');
    list = Array.from({ length: 5 }, () => {
      const arr = new Uint32Array(len);
      crypto.getRandomValues(arr);
      return [...arr].map((n) => chars[n % chars.length]).join('');
    });
    render();
  }
  function render() {
    if (!list.length) { roll(); return; }
    const entropy = Math.round(len * Math.log2((upper ? 24 : 0) + 25 + (digits ? 8 : 0) + (symbols ? 13 : 0)));
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;flex-direction:column;gap:0.5rem;">
            ${list.map((p) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:0.65rem 0.8rem;border:2px solid var(--fg);border-radius:10px;background:var(--solid);"><span class="font-mono" style="font-size:0.9rem;font-weight:700;word-break:break-all;">${esc(p)}</span><button type="button" class="seg-btn" data-cp="${esc(p)}">Copy</button></div>`).join('')}
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Length</span><span class="control-val">${len} chars · ~${entropy} bits</span></div><input type="range" min="8" max="64" value="${len}" data-l /></div>
          <label class="toggle-check"><input type="checkbox" ${upper ? 'checked' : ''} data-c="upper" /><span>Uppercase</span></label>
          <label class="toggle-check"><input type="checkbox" ${digits ? 'checked' : ''} data-c="digits" /><span>Digits</span></label>
          <label class="toggle-check"><input type="checkbox" ${symbols ? 'checked' : ''} data-c="symbols" /><span>Symbols</span></label>
          <button type="button" class="plinth-btn plinth-btn--primary" data-roll>⚡ Generate CSPRNG</button>
        </div>
      </div>
    `;
    container.querySelector('[data-l]').addEventListener('input', (e) => { len = Number(e.target.value); roll(); });
    container.querySelectorAll('[data-c]').forEach((el) => el.addEventListener('change', () => {
      const k = el.getAttribute('data-c');
      if (k === 'upper') upper = el.checked;
      if (k === 'digits') digits = el.checked;
      if (k === 'symbols') symbols = el.checked;
      roll();
    }));
    container.querySelector('[data-roll]').addEventListener('click', roll);
    container.querySelectorAll('[data-cp]').forEach((b) => b.addEventListener('click', () => copyWithToast(b.getAttribute('data-cp'), 'Password')));
  }
  roll();
}

function mountHashStudio(container) {
  let text = 'plinthr-local-hash';
  let hashes = {};
  async function compute(buf) {
    const data = buf || new TextEncoder().encode(text);
    for (const alg of ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']) {
      const digest = await crypto.subtle.digest(alg, data);
      hashes[alg] = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    render();
  }
  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <textarea class="plinth-textarea font-mono" rows="3" data-t>${esc(text)}</textarea>
          <div style="display:flex;flex-direction:column;gap:0.5rem;margin-top:0.75rem;">
            ${Object.entries(hashes).map(([a, h]) => `<div style="padding:0.55rem 0.7rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--solid);"><div style="display:flex;justify-content:space-between;"><strong class="font-mono" style="font-size:0.74rem;">${a}</strong><button type="button" class="seg-btn" data-cp="${h}">Copy</button></div><div class="font-mono" style="font-size:0.72rem;word-break:break-all;margin-top:0.2rem;">${h}</div></div>`).join('')}
          </div>
        </div>
        <div class="engine-side-pane">
          <label class="plinth-btn plinth-btn--sm" style="width:100%;">Hash Local File<input type="file" hidden data-f /></label>
        </div>
      </div>
    `;
    container.querySelector('[data-t]').addEventListener('input', (e) => { text = e.target.value; compute(); });
    container.querySelector('[data-f]').addEventListener('change', async (e) => { const f = e.target.files?.[0]; if (f) compute(await f.arrayBuffer()); });
    container.querySelectorAll('[data-cp]').forEach((b) => b.addEventListener('click', () => copyWithToast(b.getAttribute('data-cp'), 'Hash')));
  }
  compute();
}

function mountTotpStudio(container) {
  let secret = 'JBSWY3DPEHPK3PXP';
  function base32ToBytes(str) {
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bits = '';
    for (const c of str.toUpperCase().replace(/[^A-Z2-7]/g, '')) bits += alpha.indexOf(c).toString(2).padStart(5, '0');
    const out = [];
    for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2));
    return new Uint8Array(out);
  }
  async function generateCode() {
    const keyBytes = base32ToBytes(secret);
    const step = Math.floor(Date.now() / 30000);
    const buf = new ArrayBuffer(8);
    new DataView(buf).setUint32(4, step);
    const key = await crypto.subtle.importKey('raw', keyBytes.length ? keyBytes : new Uint8Array([1]), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, buf));
    const off = sig[sig.length - 1] & 0xf;
    const code = (((sig[off] & 0x7f) << 24) | (sig[off + 1] << 16) | (sig[off + 2] << 8) | sig[off + 3]) % 1000000;
    const rem = 30 - (Math.floor(Date.now() / 1000) % 30);
    return { code: String(code).padStart(6, '0'), rem };
  }
  async function render() {
    const { code, rem } = await generateCode();
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:1.5rem;border:2px solid var(--fg);border-radius:12px;background:var(--yellow);color:#1a1a1a;text-align:center;">
            <div class="font-mono" style="font-size:2.6rem;font-weight:800;letter-spacing:0.15em;">${code}</div>
            <div class="font-mono" style="font-size:0.78rem;">Valid for ~${rem}s (30s TOTP window)</div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Base32 Secret</span></div><input type="text" class="plinth-input font-mono" value="${esc(secret)}" data-s /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy 6-Digit Code</button>
          <button type="button" class="plinth-btn" data-ref>↻ Refresh Now</button>
        </div>
      </div>
    `;
    container.querySelector('[data-s]').addEventListener('input', (e) => { secret = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(code, 'TOTP Code'));
    container.querySelector('[data-ref]').addEventListener('click', render);
  }
  render();
}

function mountKeyPairGen(container) {
  let pubPem = '';
  let privPem = '';
  const toPem = (buf, label) => {
    const b64 = btoa(String.fromCharCode(...new Uint8Array(buf))).match(/.{1,64}/g).join('\n');
    return `-----BEGIN ${label}-----\n${b64}\n-----END ${label}-----`;
  };
  async function gen() {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    pubPem = toPem(await crypto.subtle.exportKey('spki', kp.publicKey), 'PUBLIC KEY');
    privPem = toPem(await crypto.subtle.exportKey('pkcs8', kp.privateKey), 'PRIVATE KEY');
    render();
  }
  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-row-2">
            <div><div class="control-label-row"><span>Public Key (PEM)</span></div><pre class="tool-code-pre" style="padding:0.65rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);max-height:200px;">${esc(pubPem)}</pre></div>
            <div><div class="control-label-row"><span>Private Key (PEM)</span></div><pre class="tool-code-pre" style="padding:0.65rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);max-height:200px;">${esc(privPem)}</pre></div>
          </div>
        </div>
        <div class="engine-side-pane">
          <button type="button" class="plinth-btn plinth-btn--primary" data-gen>⚡ Generate P-256 Key Pair</button>
          <button type="button" class="plinth-btn" data-cp>Copy Public Key</button>
        </div>
      </div>
    `;
    container.querySelector('[data-gen]').addEventListener('click', gen);
    container.querySelector('[data-cp]').addEventListener('click', () => copyWithToast(pubPem, 'Public Key'));
  }
  gen();
}

function mountAesText(container) {
  let plain = 'Secret browser-only payload';
  let pass = 'plinthr-passphrase';
  let cipher = '';
  async function deriveKey(pw, salt) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function encrypt() {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(pass, salt);
    const enc = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain)));
    const combined = new Uint8Array([...salt, ...iv, ...enc]);
    cipher = btoa(String.fromCharCode(...combined));
    render();
    showToast('Encrypted with AES-256-GCM', 'ok');
  }
  async function decrypt() {
    try {
      const bin = Uint8Array.from(atob(cipher.trim()), (c) => c.charCodeAt(0));
      const key = await deriveKey(pass, bin.slice(0, 16));
      const dec = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bin.slice(16, 28) }, key, bin.slice(28));
      plain = new TextDecoder().decode(dec);
      render();
      showToast('Decrypted successfully', 'ok');
    } catch {
      showToast('Wrong passphrase or invalid ciphertext', 'bad');
    }
  }
  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-group"><div class="control-label-row"><span>Plaintext</span></div><textarea class="plinth-textarea font-mono" rows="4" data-p>${esc(plain)}</textarea></div>
          <div class="control-group" style="margin-top:0.75rem;"><div class="control-label-row"><span>AES-256-GCM Ciphertext (Base64)</span></div><textarea class="plinth-textarea font-mono" rows="4" data-c>${esc(cipher)}</textarea></div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Passphrase</span></div><input type="text" class="plinth-input" value="${esc(pass)}" data-pw /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-enc>🔒 Encrypt Text</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-dec>🔓 Decrypt Text</button>
        </div>
      </div>
    `;
    container.querySelector('[data-p]').addEventListener('input', (e) => { plain = e.target.value; });
    container.querySelector('[data-c]').addEventListener('input', (e) => { cipher = e.target.value; });
    container.querySelector('[data-pw]').addEventListener('input', (e) => { pass = e.target.value; });
    container.querySelector('[data-enc]').addEventListener('click', encrypt);
    container.querySelector('[data-dec]').addEventListener('click', decrypt);
  }
  render();
}

function mountUrlStudio(container) {
  let raw = 'https://plinthr.local/tools?cat=design&utm_source=x&utm_medium=social&ref=123#studio';
  function render() {
    let parsed = null;
    try { parsed = new URL(raw); } catch { parsed = null; }
    let cleanUrl = raw;
    if (parsed) {
      const clean = new URL(parsed.href);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'].forEach((k) => clean.searchParams.delete(k));
      cleanUrl = clean.href;
    }
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <input type="text" class="plinth-input font-mono" value="${esc(raw)}" data-u />
          <pre class="tool-code-pre" style="margin-top:0.75rem;padding:0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);">${parsed ? esc(JSON.stringify({ protocol: parsed.protocol, host: parsed.host, pathname: parsed.pathname, params: Object.fromEntries(parsed.searchParams), hash: parsed.hash, cleanUrl }, null, 2)) : 'Invalid URL'}</pre>
        </div>
        <div class="engine-side-pane">
          <button type="button" class="plinth-btn plinth-btn--primary" data-clean>Strip Tracking Params</button>
          <button type="button" class="plinth-btn" data-copy>Copy Clean URL</button>
        </div>
      </div>
    `;
    container.querySelector('[data-u]').addEventListener('input', (e) => { raw = e.target.value; render(); });
    container.querySelector('[data-clean]').addEventListener('click', () => { raw = cleanUrl; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(cleanUrl, 'Clean URL'));
  }
  render();
}

function mountApiGen(container) {
  let method = 'POST';
  let url = 'https://api.example.com/v1/items';
  let body = '{"name": "plinthr"}';
  function render() {
    const curl = `curl -X ${method} "${url}" -H "Content-Type: application/json"${method !== 'GET' ? ` -d '${body}'` : ''}`;
    const fetchCode = `const res = await fetch("${url}", {\n  method: "${method}",\n  headers: { "Content-Type": "application/json" }${method !== 'GET' ? `,\n  body: JSON.stringify(${body})` : ''}\n});\nconst data = await res.json();`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <pre class="tool-code-pre" style="padding:0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);">${esc(curl + '\n\n// JavaScript fetch()\n' + fetchCode)}</pre>
        </div>
        <div class="engine-side-pane">
          <select class="plinth-select" data-m>${['GET', 'POST', 'PUT', 'DELETE'].map((m) => `<option ${m === method ? 'selected' : ''}>${m}</option>`).join('')}</select>
          <input type="text" class="plinth-input font-mono" value="${esc(url)}" data-u />
          <textarea class="plinth-textarea font-mono" rows="3" data-b>${esc(body)}</textarea>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy fetch() Code</button>
        </div>
      </div>
    `;
    container.querySelector('[data-m]').addEventListener('change', (e) => { method = e.target.value; render(); });
    container.querySelector('[data-u]').addEventListener('input', (e) => { url = e.target.value; render(); });
    container.querySelector('[data-b]').addEventListener('input', (e) => { body = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(fetchCode, 'fetch() snippet'));
  }
  render();
}

function mountSubnetCalc(container) {
  let ip = '192.168.1.42';
  let cidr = 24;
  const toInt = (s) => s.split('.').reduce((acc, o) => ((acc << 8) + (parseInt(o, 10) & 255)) >>> 0, 0);
  const toIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
  function render() {
    const mask = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
    const ipInt = toInt(ip);
    const net = (ipInt & mask) >>> 0;
    const bcast = (net | (~mask >>> 0)) >>> 0;
    const hosts = cidr >= 31 ? Math.pow(2, 32 - cidr) : Math.pow(2, 32 - cidr) - 2;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.65rem;">
            ${[
              ['Network', toIp(net)],
              ['Broadcast', toIp(bcast)],
              ['Subnet Mask', toIp(mask)],
              ['Usable Hosts', hosts.toLocaleString()],
            ].map(([k, v]) => `<div style="padding:0.75rem;border:2px solid var(--fg);border-radius:10px;background:var(--solid);"><div class="font-mono" style="font-size:0.72rem;color:var(--fg-3);">${k}</div><div class="font-mono" style="font-size:1.1rem;font-weight:700;">${v}</div></div>`).join('')}
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>IPv4 Address</span></div><input type="text" class="plinth-input font-mono" value="${esc(ip)}" data-ip /></div>
          <div class="control-group"><div class="control-label-row"><span>CIDR Prefix</span><span class="control-val">/${cidr}</span></div><input type="range" min="1" max="32" value="${cidr}" data-c /></div>
        </div>
      </div>
    `;
    container.querySelector('[data-ip]').addEventListener('change', (e) => { ip = e.target.value; render(); });
    container.querySelector('[data-c]').addEventListener('input', (e) => { cidr = Number(e.target.value); render(); });
  }
  render();
}

function mountChmodCalc(container) {
  let perms = [7, 5, 5];
  const sym = (n) => ((n & 4) ? 'r' : '-') + ((n & 2) ? 'w' : '-') + ((n & 1) ? 'x' : '-');
  function render() {
    const oct = perms.join('');
    const str = perms.map(sym).join('');
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:1.25rem;border:2px solid var(--fg);border-radius:12px;background:var(--yellow);color:#1a1a1a;">
            <div class="font-mono" style="font-size:2rem;font-weight:800;">chmod ${oct}</div>
            <div class="font-mono" style="font-size:1rem;">-${str}</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.75rem;margin-top:0.85rem;">
            ${['Owner', 'Group', 'Public'].map((who, idx) => `<div style="padding:0.75rem;border:1.5px solid var(--fg);border-radius:10px;background:var(--solid);"><strong>${who}</strong>${[[4, 'Read'], [2, 'Write'], [1, 'Exec']].map(([bit, lbl]) => `<label class="toggle-check" style="margin-top:0.35rem;"><input type="checkbox" ${(perms[idx] & bit) ? 'checked' : ''} data-p="${idx}:${bit}" /><span>${lbl}</span></label>`).join('')}</div>`).join('')}
          </div>
        </div>
        <div class="engine-side-pane"><button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy chmod ${oct}</button></div>
      </div>
    `;
    container.querySelectorAll('[data-p]').forEach((el) => el.addEventListener('change', () => {
      const [i, b] = el.getAttribute('data-p').split(':').map(Number);
      perms[i] = el.checked ? (perms[i] | b) : (perms[i] & ~b);
      render();
    }));
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(`chmod ${oct}`, 'chmod command'));
  }
  render();
}

function mountBaseConverter(container) {
  let num = 255;
  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div class="control-row-2">
            ${[['Decimal (10)', num.toString(10), 10], ['Hexadecimal (16)', num.toString(16).toUpperCase(), 16], ['Binary (2)', num.toString(2), 2], ['Octal (8)', num.toString(8), 8]].map(([lbl, val, base]) => `<div class="control-group"><div class="control-label-row"><span>${lbl}</span></div><input type="text" class="plinth-input font-mono" value="${val}" data-base="${base}" /></div>`).join('')}
          </div>
        </div>
        <div class="engine-side-pane"><button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Hex 0x${num.toString(16).toUpperCase()}</button></div>
      </div>
    `;
    container.querySelectorAll('[data-base]').forEach((el) => el.addEventListener('change', () => {
      const parsed = parseInt(el.value.trim(), Number(el.getAttribute('data-base')));
      if (Number.isFinite(parsed) && parsed >= 0) { num = parsed; render(); }
    }));
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(`0x${num.toString(16).toUpperCase()}`, 'Hex number'));
  }
  render();
}

function mountGitHelper(container) {
  let type = 'feat';
  let scope = 'tools';
  let desc = 'add client-side pdf and image studios';
  function render() {
    const commit = `${type}${scope ? `(${scope})` : ''}: ${desc}`;
    const branch = `${type}/${slugify(desc)}`;
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <pre class="tool-code-pre" style="padding:0.9rem;border:2px solid var(--fg);border-radius:10px;background:var(--bg-2);">git checkout -b ${esc(branch)}\ngit commit -m "${esc(commit)}"</pre>
        </div>
        <div class="engine-side-pane">
          <select class="plinth-select" data-t>${['feat', 'fix', 'docs', 'refactor', 'perf', 'chore'].map((t) => `<option ${t === type ? 'selected' : ''}>${t}</option>`).join('')}</select>
          <input type="text" class="plinth-input" placeholder="Scope" value="${esc(scope)}" data-s />
          <input type="text" class="plinth-input" placeholder="Description" value="${esc(desc)}" data-d />
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Commit Msg</button>
        </div>
      </div>
    `;
    container.querySelector('[data-t]').addEventListener('change', (e) => { type = e.target.value; render(); });
    container.querySelector('[data-s]').addEventListener('input', (e) => { scope = e.target.value; render(); });
    container.querySelector('[data-d]').addEventListener('input', (e) => { desc = e.target.value; render(); });
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(commit, 'Conventional Commit'));
  }
  render();
}

function mountCronHelper(container) {
  let expr = '0 9 * * 1-5';
  const presets = [
    ['Every minute', '* * * * *'],
    ['Every 15 mins', '*/15 * * * *'],
    ['Weekdays 9:00 AM', '0 9 * * 1-5'],
    ['Midnight daily', '0 0 * * *'],
    ['1st of month', '0 0 1 * *'],
  ];
  function render() {
    const parts = expr.trim().split(/\s+/);
    const labels = ['Minute', 'Hour', 'Day (Month)', 'Month', 'Day (Week)'];
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <input type="text" class="plinth-input font-mono" value="${esc(expr)}" data-e style="font-size:1.2rem;font-weight:700;" />
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:0.45rem;margin-top:0.8rem;">
            ${labels.map((l, i) => `<div style="padding:0.55rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--solid);text-align:center;"><div class="font-mono" style="font-size:1rem;font-weight:700;">${esc(parts[i] || '?')}</div><div style="font-size:0.7rem;color:var(--fg-3);">${l}</div></div>`).join('')}
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="preset-strip">${presets.map(([n, c]) => `<button type="button" class="seg-btn" data-p="${c}">${n}</button>`).join('')}</div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Cron</button>
        </div>
      </div>
    `;
    container.querySelector('[data-e]').addEventListener('input', (e) => { expr = e.target.value; render(); });
    container.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { expr = b.getAttribute('data-p'); render(); }));
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(expr, 'Cron expression'));
  }
  render();
}

function mountCodeFormatter(container, tool) {
  let code = `SELECT id, name, category FROM tools WHERE local = 1 ORDER BY id DESC;`;
  let mode = tool.config?.fmt || 'beautify';
  function format(src) {
    if (mode === 'minify') return src.replace(/\s+/g, ' ').trim();
    return src
      .replace(/\s+/g, ' ')
      .replace(/\b(SELECT|FROM|WHERE|ORDER BY|GROUP BY|INSERT INTO|VALUES|UPDATE|SET)\b/gi, '\n$1')
      .replace(/;/g, ';\n')
      .trim();
  }
  function render() {
    const out = format(code);
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <textarea class="plinth-textarea font-mono" rows="5" data-c>${esc(code)}</textarea>
          <pre class="tool-code-pre" style="margin-top:0.75rem;padding:0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);">${esc(out)}</pre>
        </div>
        <div class="engine-side-pane">
          <div class="segmented-group">
            <button type="button" class="seg-btn ${mode === 'beautify' ? 'is-active' : ''}" data-m="beautify">Format</button>
            <button type="button" class="seg-btn ${mode === 'minify' ? 'is-active' : ''}" data-m="minify">Minify</button>
          </div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-copy>Copy Formatted</button>
        </div>
      </div>
    `;
    container.querySelector('[data-c]').addEventListener('input', (e) => { code = e.target.value; render(); });
    container.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { mode = b.getAttribute('data-m'); render(); }));
    container.querySelector('[data-copy]').addEventListener('click', () => copyWithToast(out, tool.title));
  }
  render();
}

function mountReferenceTable(container, tool) {
  const kind = tool.config?.ref || 'http';
  const rows =
    kind === 'mime'
      ? [['.json', 'application/json'], ['.svg', 'image/svg+xml'], ['.png', 'image/png'], ['.webp', 'image/webp'], ['.pdf', 'application/pdf'], ['.csv', 'text/csv'], ['.wasm', 'application/wasm']]
      : kind === 'ascii'
        ? Array.from({ length: 26 }, (_, i) => [String(65 + i), `0x${(65 + i).toString(16).toUpperCase()}`, String.fromCharCode(65 + i)])
        : [['200', 'OK'], ['201', 'Created'], ['304', 'Not Modified'], ['400', 'Bad Request'], ['401', 'Unauthorized'], ['403', 'Forbidden'], ['404', 'Not Found'], ['429', 'Too Many Requests'], ['500', 'Internal Server Error']];
  let q = '';
  function render() {
    const filtered = rows.filter((r) => r.join(' ').toLowerCase().includes(q.toLowerCase()));
    container.innerHTML = `
      <div style="padding:1rem;">
        <input type="text" class="plinth-input" placeholder="Filter ${esc(tool.title)}..." value="${esc(q)}" data-q style="margin-bottom:0.75rem;" />
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:0.5rem;">
          ${filtered.map((r) => `<div style="padding:0.55rem 0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--solid);font-family:var(--font-mono);font-size:0.8rem;"><strong>${esc(r[0])}</strong> · ${esc(r.slice(1).join(' '))}</div>`).join('')}
        </div>
      </div>
    `;
    container.querySelector('[data-q]').addEventListener('input', (e) => { q = e.target.value; render(); });
  }
  render();
}
