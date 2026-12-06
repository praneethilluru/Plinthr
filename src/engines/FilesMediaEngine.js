import JSZip from 'jszip';
import { copyWithToast, downloadBlob, esc, formatBytes, showToast, slugify } from './engineUtils.js';

/**
 * Engine 9: Files (JSZip, Hex Viewer, File Encrypt) & Web Audio / Media Studio (45+ tools)
 */
export function mountFilesMediaEngine(container, tool, initialFile = null) {
  const mode = tool.config?.mode || 'file';
  if (mode === 'zip') return mountZipStudio(container, initialFile);
  if (mode === 'tone') return mountToneSynth(container, tool);
  if (mode === 'recorder') return mountMediaRecorder(container, tool);
  if (mode === 'audio-fx') return mountAudioStudio(container, tool, initialFile);
  if (mode === 'video') return mountVideoInspector(container, tool, initialFile);
  return mountFileInspector(container, tool, initialFile);
}

function mountZipStudio(container, initialFile) {
  let entries = [];
  let loadedName = '';
  let zipSourceFiles = [];

  async function openZip(file) {
    try {
      const zip = await JSZip.loadAsync(file);
      loadedName = file.name;
      entries = [];
      zip.forEach((path, entry) => {
        entries.push({ path, dir: entry.dir, entry });
      });
      render();
    } catch {
      showToast('Invalid ZIP archive', 'bad');
    }
  }

  async function buildZip() {
    if (!zipSourceFiles.length) return showToast('Add files to pack first', 'warn');
    const zip = new JSZip();
    for (const f of zipSourceFiles) zip.file(f.name, f);
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, 'plinthr-archive.zip', 'application/zip');
  }

  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.75rem;">
            <label class="plinth-btn plinth-btn--sm plinth-btn--yellow">Extract .ZIP<input type="file" accept=".zip" hidden data-uz /></label>
            <label class="plinth-btn plinth-btn--sm plinth-btn--primary">Pack Files → .ZIP<input type="file" multiple hidden data-pz /></label>
          </div>
          ${
            entries.length
              ? `<div class="font-mono" style="font-size:0.76rem;margin-bottom:0.4rem;">Archive: ${esc(loadedName)} (${entries.length} entries)</div>
                 <div style="max-height:230px;overflow:auto;display:flex;flex-direction:column;gap:0.35rem;">
                   ${entries.map((e, i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:0.4rem 0.65rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--solid);"><span class="font-mono" style="font-size:0.75rem;">${e.dir ? '📁' : '📄'} ${esc(e.path)}</span>${e.dir ? '' : `<button type="button" class="seg-btn" data-ex="${i}">Extract</button>`}</div>`).join('')}
                 </div>`
              : `<div style="padding:2rem;border:2px dashed var(--line-2);border-radius:12px;text-align:center;color:var(--fg-3);">Drop or select a .ZIP file to inspect/extract, or choose multiple files to bundle a new .ZIP locally.</div>`
          }
        </div>
        <div class="engine-side-pane">
          <div class="font-mono" style="font-size:0.76rem;">Queued to pack: ${zipSourceFiles.length} file(s)</div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-pack>↓ Build &amp; Download .ZIP</button>
        </div>
      </div>
    `;
    container.querySelector('[data-uz]').addEventListener('change', (e) => e.target.files?.[0] && openZip(e.target.files[0]));
    container.querySelector('[data-pz]').addEventListener('change', (e) => { zipSourceFiles = [...(e.target.files || [])]; render(); });
    container.querySelector('[data-pack]').addEventListener('click', buildZip);
    container.querySelectorAll('[data-ex]').forEach((b) => b.addEventListener('click', async () => {
      const item = entries[Number(b.getAttribute('data-ex'))];
      const blob = await item.entry.async('blob');
      downloadBlob(blob, item.path.split('/').pop());
    }));
  }
  if (initialFile && initialFile.name.toLowerCase().endsWith('.zip')) openZip(initialFile);
  else render();
}

function mountFileInspector(container, tool, initialFile) {
  let fileInfo = null;
  let hexDump = '';
  let sha256 = '';

  async function inspectFile(file) {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const slice = bytes.slice(0, 256);
    hexDump = [...slice].map((b, i) => (i % 16 === 0 ? `\n${i.toString(16).padStart(4, '0')}: ` : '') + b.toString(16).padStart(2, '0')).join(' ').trim();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    sha256 = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    fileInfo = { name: file.name, size: formatBytes(file.size), type: file.type || 'application/octet-stream' };
    render();
  }

  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <label class="plinth-btn plinth-btn--sm plinth-btn--yellow" style="margin-bottom:0.75rem;">Choose Any File to Inspect<input type="file" hidden data-f /></label>
          ${
            fileInfo
              ? `<div style="padding:0.75rem;border:2px solid var(--fg);border-radius:10px;background:var(--solid);font-family:var(--font-mono);font-size:0.76rem;margin-bottom:0.75rem;">
                   <div><strong>Name:</strong> ${esc(fileInfo.name)} (${fileInfo.size})</div>
                   <div><strong>MIME:</strong> ${esc(fileInfo.type)}</div>
                   <div style="word-break:break-all;"><strong>SHA-256:</strong> ${sha256}</div>
                 </div>
                 <pre class="tool-code-pre" style="padding:0.75rem;border:1.5px solid var(--fg);border-radius:8px;background:var(--bg-2);max-height:190px;">${esc(hexDump)}</pre>`
              : `<div style="padding:2rem;border:2px dashed var(--line-2);border-radius:12px;text-align:center;color:var(--fg-3);">Select a local file to view MIME type, SHA-256 checksum, and Hex header bytes.</div>`
          }
        </div>
        <div class="engine-side-pane">
          ${sha256 ? `<button type="button" class="plinth-btn plinth-btn--primary" data-cp>Copy SHA-256</button>` : ''}
        </div>
      </div>
    `;
    container.querySelector('[data-f]').addEventListener('change', (e) => e.target.files?.[0] && inspectFile(e.target.files[0]));
    container.querySelector('[data-cp]')?.addEventListener('click', () => copyWithToast(sha256, 'SHA-256 Checksum'));
  }
  if (initialFile) inspectFile(initialFile);
  else render();
}

function mountToneSynth(container, tool) {
  let freq = 440;
  let wave = 'sine';
  let bpm = 120;
  let ctx = null;
  let osc = null;
  let playing = false;

  function toggleTone() {
    if (playing) {
      osc?.stop();
      playing = false;
      render();
      return;
    }
    ctx = ctx || new AudioContext();
    osc = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.value = 0.16;
    osc.type = wave;
    osc.frequency.value = freq;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    playing = true;
    render();
  }

  function playNoise() {
    ctx = ctx || new AudioContext();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * 0.15;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start();
    showToast('Playing 1.5s white noise burst', 'info');
  }

  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:1.8rem;border:2px solid var(--fg);border-radius:14px;background:var(--solid);text-align:center;">
            <div class="font-mono" style="font-size:2.4rem;font-weight:800;">${freq} Hz · ${wave.toUpperCase()}</div>
            <div class="font-mono" style="font-size:0.8rem;color:var(--fg-3);">Web Audio API Synthesizer (${tool.title})</div>
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Frequency</span><span class="control-val">${freq} Hz</span></div><input type="range" min="80" max="1200" value="${freq}" data-f /></div>
          <select class="plinth-select" data-w>${['sine', 'square', 'sawtooth', 'triangle'].map((w) => `<option ${w === wave ? 'selected' : ''}>${w}</option>`).join('')}</select>
          <div class="control-group"><div class="control-label-row"><span>Metronome BPM</span><span class="control-val">${bpm}</span></div><input type="range" min="40" max="220" value="${bpm}" data-b /></div>
          <button type="button" class="plinth-btn plinth-btn--primary" data-play>${playing ? '⏹ Stop Tone' : '▶ Play Tone'}</button>
          <button type="button" class="plinth-btn" data-noise>🔊 Play White Noise (1.5s)</button>
        </div>
      </div>
    `;
    container.querySelector('[data-f]').addEventListener('input', (e) => { freq = Number(e.target.value); if (osc) osc.frequency.value = freq; render(); });
    container.querySelector('[data-w]').addEventListener('change', (e) => { wave = e.target.value; if (osc) osc.type = wave; render(); });
    container.querySelector('[data-b]').addEventListener('input', (e) => { bpm = Number(e.target.value); render(); });
    container.querySelector('[data-play]').addEventListener('click', toggleTone);
    container.querySelector('[data-noise]').addEventListener('click', playNoise);
  }
  render();
}

function mountAudioStudio(container, tool, initialFile) {
  let audioBuffer = null;
  let fileName = '';
  let speed = 1;
  let reversed = false;

  async function loadAudio(file) {
    try {
      const ctx = new AudioContext();
      const arr = await file.arrayBuffer();
      audioBuffer = await ctx.decodeAudioData(arr);
      fileName = file.name;
      render();
    } catch {
      showToast('Could not decode audio file', 'bad');
    }
  }

  function exportWav() {
    if (!audioBuffer) return showToast('Load an audio file first', 'warn');
    const src = audioBuffer.getChannelData(0);
    const samples = reversed ? [...src].reverse() : src;
    const rate = Math.round(audioBuffer.sampleRate * speed);
    const wav = new ArrayBuffer(44 + samples.length * 2);
    const v = new DataView(wav);
    const writeStr = (off, s) => [...s].forEach((c, i) => v.setUint8(off + i, c.charCodeAt(0)));
    writeStr(0, 'RIFF');
    v.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, rate, true);
    v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    writeStr(36, 'data');
    v.setUint32(40, samples.length * 2, true);
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    downloadBlob(new Blob([wav], { type: 'audio/wav' }), `${slugify(tool.title)}.wav`, 'audio/wav');
  }

  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <label class="plinth-btn plinth-btn--sm plinth-btn--yellow" style="margin-bottom:0.75rem;">Choose Audio File (MP3/WAV/OGG)<input type="file" accept="audio/*" hidden data-f /></label>
          <div style="padding:1.5rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);font-family:var(--font-mono);font-size:0.82rem;">
            ${audioBuffer ? `Loaded: ${esc(fileName)} · ${audioBuffer.duration.toFixed(2)}s · ${audioBuffer.sampleRate} Hz · ${audioBuffer.numberOfChannels} ch` : 'Load an audio file to inspect waveform metadata, reverse/speed-shift, and export PCM .WAV.'}
          </div>
        </div>
        <div class="engine-side-pane">
          <div class="control-group"><div class="control-label-row"><span>Speed</span><span class="control-val">${speed}×</span></div><input type="range" min="0.5" max="2" step="0.1" value="${speed}" data-sp /></div>
          <label class="toggle-check"><input type="checkbox" ${reversed ? 'checked' : ''} data-rv /><span>Reverse Audio</span></label>
          <button type="button" class="plinth-btn plinth-btn--primary" data-wav>↓ Export Processed .WAV</button>
        </div>
      </div>
    `;
    container.querySelector('[data-f]').addEventListener('change', (e) => e.target.files?.[0] && loadAudio(e.target.files[0]));
    container.querySelector('[data-sp]').addEventListener('input', (e) => { speed = Number(e.target.value); render(); });
    container.querySelector('[data-rv]').addEventListener('change', (e) => { reversed = e.target.checked; render(); });
    container.querySelector('[data-wav]').addEventListener('click', exportWav);
  }
  if (initialFile) loadAudio(initialFile);
  else render();
}

function mountMediaRecorder(container, tool) {
  let rec = null;
  let chunks = [];
  let blobUrl = '';
  const isScreen = tool.title.toLowerCase().includes('screen');
  const isVoice = tool.title.toLowerCase().includes('voice');

  async function start() {
    try {
      const stream = isScreen
        ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : isVoice
          ? await navigator.mediaDevices.getUserMedia({ audio: true })
          : await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      chunks = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        const b = new Blob(chunks, { type: isVoice ? 'audio/webm' : 'video/webm' });
        blobUrl = URL.createObjectURL(b);
        stream.getTracks().forEach((t) => t.stop());
        render();
      };
      rec.start();
      render();
    } catch {
      showToast('Media capture permission denied or unavailable', 'bad');
    }
  }

  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <div style="padding:1.5rem;border:2px solid var(--fg);border-radius:12px;background:var(--solid);text-align:center;">
            ${
              blobUrl
                ? isVoice
                  ? `<audio controls src="${blobUrl}" style="width:100%;"></audio>`
                  : `<video controls src="${blobUrl}" style="max-width:100%;max-height:240px;"></video>`
                : `<div class="font-mono" style="font-size:0.85rem;">${rec && rec.state === 'recording' ? '🔴 Recording in progress...' : `Ready to record (${tool.title})`}</div>`
            }
          </div>
        </div>
        <div class="engine-side-pane">
          <button type="button" class="plinth-btn plinth-btn--primary" data-start>● Start Recording</button>
          <button type="button" class="plinth-btn plinth-btn--yellow" data-stop>⏹ Stop</button>
        </div>
      </div>
    `;
    container.querySelector('[data-start]').addEventListener('click', start);
    container.querySelector('[data-stop]').addEventListener('click', () => rec && rec.state === 'recording' && rec.stop());
  }
  render();
}

function mountVideoInspector(container, tool, initialFile) {
  let videoUrl = '';
  let info = '';
  function loadVideo(f) {
    videoUrl = URL.createObjectURL(f);
    info = `${f.name} · ${formatBytes(f.size)}`;
    render();
  }
  function render() {
    container.innerHTML = `
      <div class="engine-split">
        <div class="engine-main-pane">
          <label class="plinth-btn plinth-btn--sm plinth-btn--yellow" style="margin-bottom:0.75rem;">Choose Video File<input type="file" accept="video/*" hidden data-f /></label>
          ${videoUrl ? `<video controls src="${videoUrl}" style="max-width:100%;max-height:260px;border:2px solid var(--fg);border-radius:10px;" data-vid></video><div class="font-mono" style="font-size:0.76rem;margin-top:0.4rem;">${esc(info)}</div>` : `<div style="padding:2rem;border:2px dashed var(--line-2);border-radius:12px;text-align:center;color:var(--fg-3);">Load a local MP4/WebM video to inspect and grab PNG frames.</div>`}
        </div>
        <div class="engine-side-pane">
          <button type="button" class="plinth-btn plinth-btn--primary" data-grab>📸 Extract Current Frame .PNG</button>
        </div>
      </div>
    `;
    container.querySelector('[data-f]').addEventListener('change', (e) => e.target.files?.[0] && loadVideo(e.target.files[0]));
    container.querySelector('[data-grab]').addEventListener('click', () => {
      const v = container.querySelector('[data-vid]');
      if (!v || !v.videoWidth) return showToast('Load and play/pause a video first', 'warn');
      const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      c.toBlob((b) => b && downloadBlob(b, `${slugify(tool.title)}-frame.png`, 'image/png'), 'image/png');
    });
  }
  if (initialFile) loadVideo(initialFile);
  else render();
}
