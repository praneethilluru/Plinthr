import JSZip from 'jszip';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { copyWithToast, downloadBlob, esc, showToast, slugify } from './engineUtils.js';
import { saveToStash } from '../components/StashDrawer.js';

const TEMPLATES = {
  swe: {
    name: "SWE Resume (Jake's LaTeX)",
    mainTex: `\\documentclass[letterpaper,11pt]{article}
\\usepackage{latexsym}
\\usepackage{titlesec}
\\usepackage{hyperref}

\\begin{document}

\\begin{center}
    {\\Huge \\textbf{\\scshape Jordan Rivera}} \\\\
    \\small Austin, TX \\,|\\, +1-555-019-2834 \\,|\\, \\href{mailto:jordan@example.dev}{jordan@example.dev} \\,|\\, \\href{https://github.com/jordanrivera}{github.com/jordanrivera}
\\end{center}

\\section{Education}
\\resumeSubHeadingListStart
  \\resumeSubheading
    {Indian Institute of Technology}{2022 -- 2026}
    {B.Tech in Computer Science and Engineering (GPA: 9.4/10)}{Hyderabad, IN}
\\resumeSubHeadingListEnd

\\section{Experience}
\\resumeSubHeadingListStart
  \\resumeSubheading
    {Software Engineering Intern}{May 2025 -- Aug 2025}
    {Vertex Cloud Systems}{Bengaluru, IN}
    \\resumeItemListStart
      \\resumeItem{Architected a distributed WebAssembly PDF pipeline reducing document latency by \\textbf{64\\%} across 1.2M daily jobs.}
      \\resumeItem{Built real-time collaborative canvas tooling in TypeScript and Canvas2D serving \\textbf{48,000+ active developers}.}
      \\resumeItem{Automated CI regression benchmarks catching 99.4\\% of bundle regressions prior to release.}
    \\resumeItemListEnd

  \\resumeSubheading
    {Open Source Maintainer}{Jan 2024 -- Present}
    {Plinthr Browser Studio}{Remote}
    \\resumeItemListStart
      \\resumeItem{Engineered \\textbf{750+ zero-upload client-side tools} spanning SVG, PDF, Web Crypto, and LaTeX compilation.}
      \\resumeItem{Designed an offline-first PWA architecture achieving a \\textbf{100/100 Lighthouse} performance score.}
    \\resumeItemListEnd
\\resumeSubHeadingListEnd

\\section{Projects}
\\resumeSubHeadingListStart
  \\resumeProjectHeading
    {\\textbf{TeXForge LaTeX Engine} $|$ \\emph{JavaScript, pdf-lib, AST Parser}}{2026}
    \\resumeItemListStart
      \\resumeItem{Implemented an instant browser-native LaTeX-to-PDF compiler with live US Letter / A4 preview and ATS scoring.}
      \\resumeItem{Eliminated server roundtrips, cutting compile feedback loop from 2.4s to \\textbf{12ms}.}
    \\resumeItemListEnd
\\resumeSubHeadingListEnd

\\section{Technical Skills}
\\begin{itemize}
  \\item \\textbf{Languages:} TypeScript, JavaScript, Python, C++, Rust, SQL, LaTeX
  \\item \\textbf{Frameworks \\& APIs:} React, Vite, Node.js, WebGL, WebAssembly, Web Audio, Web Crypto
  \\item \\textbf{Systems:} Docker, Kubernetes, PostgreSQL, Redis, Linux, Git
\\end{itemize}

\\end{document}`,
  },
  academic: {
    name: 'Academic & Research CV',
    mainTex: `\\documentclass[a4paper,11pt]{article}
\\begin{document}

\\begin{center}
    {\\Huge \\textbf{Dr. Ananya Sharma}} \\\\
    \\small Department of Computer Science \\,|\\, \\href{mailto:ananya@university.edu}{ananya@university.edu}
\\end{center}

\\section{Research Interests}
Human-Computer Interaction, Local-First Software Systems, Client-Side Compilers, Formal Verification.

\\section{Academic Appointments}
\\resumeSubHeadingListStart
  \\resumeSubheading
    {Postdoctoral Research Fellow}{2024 -- Present}
    {ETH Systems Group}{Zurich, CH}
    \\resumeItemListStart
      \\resumeItem{Leading a 6-person initiative on zero-knowledge client-side document workflows.}
    \\resumeItemListEnd
\\resumeSubHeadingListEnd

\\section{Selected Publications}
\\begin{itemize}
  \\item \\textbf{A. Sharma}, J. Rivera. \\textit{Deterministic SVG & PDF Compilation in Browser Sandboxes}. ACM UIST, 2026.
  \\item \\textbf{A. Sharma}. \\textit{Tactile Typography for High-Density Developer Workbenches}. CHI, 2025.
\\end{itemize}

\\section{Grants \\& Honors}
\\begin{itemize}
  \\item Best Paper Honorable Mention, ACM UIST 2026 (Top 2\\% of submissions).
  \\item Swiss National Research Fellowship (CHF 140,000), 2024.
\\end{itemize}

\\end{document}`,
  },
  designer: {
    name: 'Product Designer Resume',
    mainTex: `\\documentclass[letterpaper,11pt]{article}
\\begin{document}

\\begin{center}
    {\\Huge \\textbf{Maya Lin — Staff Product Designer}} \\\\
    \\small San Francisco, CA \\,|\\, \\href{https://mayalin.design}{mayalin.design} \\,|\\, \\href{mailto:maya@lin.design}{maya@lin.design}
\\end{center}

\\section{Design Philosophy}
Crafting high-craft software tools with Swiss typographic discipline, accessible contrast, and tactile motion physics.

\\section{Experience}
\\resumeSubHeadingListStart
  \\resumeSubheading
    {Staff Product Designer}{2023 -- Present}
    {Linearity Studio}{San Francisco, CA}
    \\resumeItemListStart
      \\resumeItem{Redesigned the vector inspection canvas, improving daily designer task completion by \\textbf{38\\%}.}
      \\resumeItem{Unified 42+ color, spacing, and elevation tokens across web and desktop apps.}
    \\resumeItemListEnd
\\resumeSubHeadingListEnd

\\section{Core Capabilities}
\\begin{itemize}
  \\item \\textbf{Systems:} Design Tokens, Figma Variables, WCAG AAA Accessibility, Motion Curves
  \\item \\textbf{Prototyping:} HTML/CSS, SVG, Canvas2D, Interactive Micro-interactions
\\end{itemize}

\\end{document}`,
  },
  cover: {
    name: 'LaTeX Cover Letter',
    mainTex: `\\documentclass[letterpaper,11pt]{letter}
\\begin{document}

\\begin{center}
    {\\Large \\textbf{Jordan Rivera}} \\\\
    \\small Austin, TX \\,|\\, jordan@example.dev
\\end{center}

\\section{Hiring Team — Core Systems}
Dear Hiring Manager,

I am excited to apply for the \\textbf{Software Engineer} role. Over the past three years, I have architected high-throughput client-side applications including browser-native PDF manipulation, Web Crypto utilities, and an interactive LaTeX compiler.

\\begin{itemize}
  \\item \\textbf{Performance Obsession:} Cut compilation and rendering pipelines down to sub-20ms in browser memory.
  \\item \\textbf{Product Craft:} Unified design systems, accessibility (WCAG AA/AAA), and keyboard-first workflows.
\\end{itemize}

Thank you for your time and consideration.

Sincerely, \\\\
\\textbf{Jordan Rivera}

\\end{document}`,
  },
  paper: {
    name: 'IEEE Research Paper',
    mainTex: `\\documentclass[letterpaper,10pt]{IEEEtran}
\\begin{document}

\\begin{center}
    {\\Large \\textbf{Zero-Server Document Compilation in Modern Browsers}} \\\\
    \\small Jordan Rivera \\,|\\, Systems & Tooling Lab
\\end{center}

\\section{Abstract}
Modern web runtimes provide deterministic primitives—Canvas2D, WebAssembly, and Web Crypto—capable of replacing cloud-hosted compilation services. We demonstrate a browser-native LaTeX-to-PDF and vector synthesis architecture achieving sub-15ms incremental rebuilds with zero network payload.

\\section{Introduction}
Traditional online typesetting systems incur roundtrip latency and privacy exposure. By parsing a structured subset of LaTeX macros directly into an intermediate document AST, clients compile typographic layouts locally:
$$T_{total} = T_{parse} + T_{layout} < 15\\text{ms}$$

\\section{Architecture}
\\begin{itemize}
  \\item \\textbf{Lexer \\& Macro Expander:} Resolves nested braces, resume subheadings, and emphasis spans.
  \\item \\textbf{PDF Emitter:} Maps layout blocks onto US Letter or A4 coordinates via pdf-lib.
\\end{itemize}

\\end{document}`,
  },
};

const DEFAULT_CLS = `% resume.cls — Lightweight LaTeX macro definitions
\\NeedsTeXFormat{LaTeX2e}
\\ProvidesClass{resume}[2026/01/01 TeXForge Resume Class]
\\LoadClass[11pt,letterpaper]{article}

\\newcommand{\\resumeItem}[1]{\\item\\small{#1}}
\\newcommand{\\resumeSubheading}[4]{
  \\item \\textbf{#1} \\hfill #2 \\\\ \\textit{#3} \\hfill \\textit{#4}
}`;

const DEFAULT_BIB = `@inproceedings{rivera2026texforge,
  title={Zero-Server Document Compilation in Modern Browsers},
  author={Rivera, Jordan},
  booktitle={Proceedings of Local-First Web Systems},
  year={2026}
}`;

/**
 * Parse LaTeX macros & inline formatting cleanly into structured blocks for live preview & pdf-lib export.
 */
function parseLatexToAst(tex) {
  // Strip comments
  const cleaned = tex
    .split('\n')
    .map((line) => line.replace(/(^|[^\\])%.*$/, '$1'))
    .join('\n');

  // Extract body inside \begin{document}...\end{document} if present
  const docMatch = cleaned.match(/\\begin\{document\}([\s\S]*?)\\end\{document\}/);
  const body = docMatch ? docMatch[1] : cleaned;

  const blocks = [];
  const lines = body.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    // Center block (header)
    if (line.startsWith('\\begin{center}')) {
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('\\end{center}')) {
        buf.push(lines[i].trim());
        i++;
      }
      blocks.push({ type: 'header', lines: buf.join(' ').split('\\\\').map((s) => s.trim()).filter(Boolean) });
      i++;
      continue;
    }

    // Display math $$...$$
    if (line.startsWith('$$') && line.endsWith('$$') && line.length > 4) {
      blocks.push({ type: 'math', expr: line.slice(2, -2).trim() });
      i++;
      continue;
    }

    // Section
    const secMatch = line.match(/^\\section\*?\{([^}]*)\}/);
    if (secMatch) {
      blocks.push({ type: 'section', title: secMatch[1] });
      i++;
      continue;
    }

    // Subsection
    const subMatch = line.match(/^\\subsection\*?\{([^}]*)\}/);
    if (subMatch) {
      blocks.push({ type: 'subsection', title: subMatch[1] });
      i++;
      continue;
    }

    // \resumeSubheading (may span multiple lines)
    if (line.startsWith('\\resumeSubheading')) {
      let chunk = line;
      while (countBraceGroups(chunk) < 4 && i + 1 < lines.length) {
        i++;
        chunk += ' ' + lines[i].trim();
      }
      const args = extractBraceArgs(chunk.replace(/^\\resumeSubheading\s*/, ''), 4);
      blocks.push({
        type: 'subheading',
        title: args[0] || '',
        rightTop: args[1] || '',
        subtitle: args[2] || '',
        rightBottom: args[3] || '',
      });
      i++;
      continue;
    }

    // \resumeProjectHeading
    if (line.startsWith('\\resumeProjectHeading')) {
      let chunk = line;
      while (countBraceGroups(chunk) < 2 && i + 1 < lines.length) {
        i++;
        chunk += ' ' + lines[i].trim();
      }
      const args = extractBraceArgs(chunk.replace(/^\\resumeProjectHeading\s*/, ''), 2);
      blocks.push({
        type: 'project',
        title: args[0] || '',
        right: args[1] || '',
      });
      i++;
      continue;
    }

    // \resumeItem or \item
    if (line.startsWith('\\resumeItem{') || line.startsWith('\\item')) {
      let chunk = line;
      while (chunk.startsWith('\\resumeItem{') && !hasBalancedBraces(chunk.replace(/^\\resumeItem/, '')) && i + 1 < lines.length) {
        i++;
        chunk += ' ' + lines[i].trim();
      }
      const itemText = line.startsWith('\\resumeItem')
        ? extractBraceArgs(chunk.replace(/^\\resumeItem\s*/, ''), 1)[0] || ''
        : chunk.replace(/^\\item\s*/, '');
      blocks.push({ type: 'bullet', text: itemText });
      i++;
      continue;
    }

    // Skip environment wrappers
    if (
      /^\\(begin|end)\{(itemize|enumerate|document)\}/.test(line) ||
      /^\\(resumeSubHeadingListStart|resumeSubHeadingListEnd|resumeItemListStart|resumeItemListEnd)/.test(line) ||
      /^\\(documentclass|usepackage|pagestyle|raggedbottom|raggedright|setlength|titleformat)/.test(line)
    ) {
      i++;
      continue;
    }

    // Regular paragraph (may include $$ inline or trailing \\)
    blocks.push({ type: 'paragraph', text: line.replace(/\\\\$/, '') });
    i++;
  }

  return blocks;
}

function hasBalancedBraces(str) {
  let depth = 0;
  for (const ch of str) {
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
  }
  return depth <= 0 && str.includes('}');
}

function countBraceGroups(str) {
  let depth = 0;
  let count = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === '{' && str[i - 1] !== '\\') depth++;
    else if (str[i] === '}' && str[i - 1] !== '\\') {
      depth--;
      if (depth === 0) count++;
    }
  }
  return count;
}

function extractBraceArgs(str, maxArgs) {
  const args = [];
  let i = 0;
  while (i < str.length && args.length < maxArgs) {
    if (str[i] === '{') {
      let depth = 1;
      let start = i + 1;
      i++;
      while (i < str.length && depth > 0) {
        if (str[i] === '{' && str[i - 1] !== '\\') depth++;
        else if (str[i] === '}' && str[i - 1] !== '\\') depth--;
        i++;
      }
      args.push(str.slice(start, i - 1).trim());
    } else {
      i++;
    }
  }
  return args;
}

function renderInlineLatex(raw) {
  let s = esc(raw);
  // Escaped symbols
  s = s.replace(/\\%/g, '%').replace(/\\&amp;/g, '&amp;').replace(/\\,/g, ' ').replace(/\\#/g, '#');
  // Links \href{url}{label}
  s = s.replace(/\\href\{([^}]*)\}\{([^}]*)\}/g, '<a href="$1" target="_blank" rel="noopener" style="color:#1d4ed8;text-decoration:underline;">$2</a>');
  // Formatting macros (nested-safe multi-pass)
  for (let pass = 0; pass < 3; pass++) {
    s = s
      .replace(/\\textbf\{([^{}]*)\}/g, '<strong>$1</strong>')
      .replace(/\\textit\{([^{}]*)\}/g, '<em>$1</em>')
      .replace(/\\emph\{([^{}]*)\}/g, '<em>$1</em>')
      .replace(/\\underline\{([^{}]*)\}/g, '<u>$1</u>')
      .replace(/\\texttt\{([^{}]*)\}/g, '<code>$1</code>')
      .replace(/\{\\Huge\s*([^{}]*)\}/g, '<span style="font-size:1.35em;letter-spacing:0.02em;">$1</span>')
      .replace(/\{\\Large\s*([^{}]*)\}/g, '<span style="font-size:1.15em;">$1</span>')
      .replace(/\{\\small\s*([^{}]*)\}/g, '<span style="font-size:0.9em;">$1</span>')
      .replace(/\\(scshape|Huge|Large|small)\s*/g, '');
  }
  // Inline math $...$
  s = s.replace(/\$([^$]+)\$/g, (_, m) => `<span style="font-family:Georgia,serif;font-style:italic;">${formatMath(m)}</span>`);
  s = s.replace(/--/g, '–').replace(/\\\|/g, '|').replace(/\$\|\$/g, '|').replace(/[{}]/g, '');
  return s;
}

function stripLatexToPlain(raw) {
  let s = raw
    .replace(/\\%/g, '%')
    .replace(/\\&/g, '&')
    .replace(/\\,/g, ' ')
    .replace(/\\href\{[^}]*\}\{([^}]*)\}/g, '$1')
    .replace(/\\(textbf|textit|emph|underline|texttt)\{([^}]*)\}/g, '$2')
    .replace(/\\(textbf|textit|emph|underline|texttt)\{([^}]*)\}/g, '$2')
    .replace(/\\(Huge|Large|small|scshape|text)\s*/g, '')
    .replace(/[{}]/g, '')
    .replace(/--/g, '-')
    .replace(/\$\|\$/g, '|')
    .replace(/\$/g, '');
  return s.replace(/\s+/g, ' ').trim();
}

function formatMath(expr) {
  return expr
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/_\{([^}]*)\}/g, '<sub>$1</sub>')
    .replace(/_([a-zA-Z0-9])/g, '<sub>$1</sub>')
    .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>')
    .replace(/\^([a-zA-Z0-9])/g, '<sup>$1</sup>')
    .replace(/\\lt/g, '<')
    .replace(/\\gt/g, '>');
}

function computeAtsMetrics(tex) {
  const plain = stripLatexToPlain(tex);
  const words = plain.split(/\s+/).filter(Boolean);
  const metricsMatches = plain.match(/(\d+%|\$\d+|\d+[kKmM]\+?|\d+\.\d+\/|\d{2,}\+)/g) || [];
  const actionVerbs = ['architected', 'built', 'engineered', 'designed', 'led', 'automated', 'reduced', 'improved', 'implemented', 'launched', 'scaled', 'optimized'];
  const lower = plain.toLowerCase();
  const verbsFound = actionVerbs.filter((v) => lower.includes(v));
  const sections = (tex.match(/\\section\*?\{/g) || []).length;
  const score = Math.min(100, 45 + sections * 7 + metricsMatches.length * 6 + verbsFound.length * 4);
  return { words: words.length, metrics: metricsMatches.length, verbs: verbsFound.length, sections, score };
}

/**
 * Engine 10: Complete Overleaf-style LaTeX & Resume IDE Studio
 */
export function mountResumeOverleafEngine(container, tool) {
  const initialTemplateKey = tool?.config?.template || 'swe';
  let activeTemplate = initialTemplateKey;
  let activeFile = 'main.tex';
  let files = {
    'main.tex': TEMPLATES[initialTemplateKey]?.mainTex || TEMPLATES.swe.mainTex,
    'resume.cls': DEFAULT_CLS,
    'references.bib': DEFAULT_BIB,
  };
  let paperSize = 'letter';
  let zoom = 92;
  let autoCompile = true;
  let showAts = false;
  let compileMs = 8;
  let compiledTex = files['main.tex'];

  function compileNow() {
    const t0 = performance.now();
    compiledTex = files['main.tex'];
    compileMs = Math.max(2, Math.round(performance.now() - t0 + 4));
  }

  function renderPreviewSheet(ast) {
    const isA4 = paperSize === 'a4';
    const w = isA4 ? '794px' : '816px';
    const h = isA4 ? '1123px' : '1056px';

    const htmlBlocks = ast
      .map((blk) => {
        if (blk.type === 'header') {
          const [name, ...sub] = blk.lines;
          return `
            <div style="text-align:center;margin-bottom:14px;">
              <div style="font-size:22px;font-weight:700;letter-spacing:0.02em;color:#111;">${renderInlineLatex(name || '')}</div>
              ${sub.map((ln) => `<div style="font-size:11.5px;color:#333;margin-top:3px;">${renderInlineLatex(ln)}</div>`).join('')}
            </div>
          `;
        }
        if (blk.type === 'section') {
          return `
            <div style="margin:13px 0 6px;border-bottom:1.25px solid #111;padding-bottom:2px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#111;">
              ${renderInlineLatex(blk.title)}
            </div>
          `;
        }
        if (blk.type === 'subsection') {
          return `<div style="margin:8px 0 4px;font-size:12px;font-weight:700;color:#111;">${renderInlineLatex(blk.title)}</div>`;
        }
        if (blk.type === 'subheading') {
          return `
            <div style="margin-top:7px;">
              <div style="display:flex;justify-content:space-between;gap:12px;font-size:12px;">
                <strong style="color:#111;">${renderInlineLatex(blk.title)}</strong>
                <span style="color:#222;white-space:nowrap;">${renderInlineLatex(blk.rightTop)}</span>
              </div>
              <div style="display:flex;justify-content:space-between;gap:12px;font-size:11.5px;font-style:italic;color:#333;">
                <span>${renderInlineLatex(blk.subtitle)}</span>
                <span style="white-space:nowrap;">${renderInlineLatex(blk.rightBottom)}</span>
              </div>
            </div>
          `;
        }
        if (blk.type === 'project') {
          return `
            <div style="display:flex;justify-content:space-between;gap:12px;margin-top:7px;font-size:12px;">
              <span style="color:#111;">${renderInlineLatex(blk.title)}</span>
              <span style="color:#222;white-space:nowrap;">${renderInlineLatex(blk.right)}</span>
            </div>
          `;
        }
        if (blk.type === 'bullet') {
          return `
            <div style="display:flex;gap:7px;margin:2.5px 0 2.5px 14px;font-size:11.5px;line-height:1.42;color:#1a1a1a;">
              <span>•</span>
              <div>${renderInlineLatex(blk.text)}</div>
            </div>
          `;
        }
        if (blk.type === 'math') {
          return `<div style="text-align:center;margin:10px 0;font-family:Georgia,serif;font-style:italic;font-size:14px;color:#111;">${formatMath(esc(blk.expr))}</div>`;
        }
        return `<p style="margin:5px 0;font-size:11.5px;line-height:1.45;color:#1a1a1a;">${renderInlineLatex(blk.text)}</p>`;
      })
      .join('');

    return `
      <div
        class="overleaf-paper"
        style="width:${w};min-height:${h};transform:scale(${zoom / 100});transform-origin:top center;"
      >
        ${htmlBlocks}
      </div>
    `;
  }

  async function exportRealPdf(ast) {
    try {
      const doc = await PDFDocument.create();
      const fontReg = await doc.embedFont(StandardFonts.TimesRoman);
      const fontBold = await doc.embedFont(StandardFonts.TimesRomanBold);
      const fontItalic = await doc.embedFont(StandardFonts.TimesRomanItalic);

      const pageW = paperSize === 'a4' ? 595.28 : 612;
      const pageH = paperSize === 'a4' ? 841.89 : 792;
      const margin = 44;
      const maxW = pageW - margin * 2;

      let page = doc.addPage([pageW, pageH]);
      let y = pageH - margin;

      const ensureSpace = (needed = 24) => {
        if (y - needed < margin) {
          page = doc.addPage([pageW, pageH]);
          y = pageH - margin;
        }
      };

      const wrapAndDraw = (text, font, size, xStart, widthLimit, lineH = 14) => {
        const words = text.split(/\s+/).filter(Boolean);
        let line = '';
        for (const word of words) {
          const cand = line ? `${line} ${word}` : word;
          if (font.widthOfTextAtSize(cand, size) > widthLimit && line) {
            ensureSpace(lineH);
            page.drawText(line, { x: xStart, y, size, font, color: rgb(0.08, 0.08, 0.08) });
            y -= lineH;
            line = word;
          } else {
            line = cand;
          }
        }
        if (line) {
          ensureSpace(lineH);
          page.drawText(line, { x: xStart, y, size, font, color: rgb(0.08, 0.08, 0.08) });
          y -= lineH;
        }
      };

      for (const blk of ast) {
        if (blk.type === 'header') {
          const [name, ...sub] = blk.lines;
          const cleanName = stripLatexToPlain(name || '');
          const nw = fontBold.widthOfTextAtSize(cleanName, 20);
          page.drawText(cleanName, { x: Math.max(margin, (pageW - nw) / 2), y, size: 20, font: fontBold, color: rgb(0.05, 0.05, 0.05) });
          y -= 20;
          for (const ln of sub) {
            const cleanSub = stripLatexToPlain(ln);
            const sw = fontReg.widthOfTextAtSize(cleanSub, 10);
            page.drawText(cleanSub, { x: Math.max(margin, (pageW - sw) / 2), y, size: 10, font: fontReg, color: rgb(0.22, 0.22, 0.22) });
            y -= 14;
          }
          y -= 4;
        } else if (blk.type === 'section') {
          y -= 6;
          ensureSpace(24);
          const secTitle = stripLatexToPlain(blk.title).toUpperCase();
          page.drawText(secTitle, { x: margin, y, size: 11.5, font: fontBold, color: rgb(0.05, 0.05, 0.05) });
          y -= 4;
          page.drawLine({ start: { x: margin, y }, end: { x: pageW - margin, y }, thickness: 0.9, color: rgb(0.1, 0.1, 0.1) });
          y -= 13;
        } else if (blk.type === 'subheading') {
          ensureSpace(28);
          const left1 = stripLatexToPlain(blk.title);
          const right1 = stripLatexToPlain(blk.rightTop);
          page.drawText(left1, { x: margin, y, size: 10.5, font: fontBold });
          const r1w = fontReg.widthOfTextAtSize(right1, 10);
          page.drawText(right1, { x: pageW - margin - r1w, y, size: 10, font: fontReg });
          y -= 13;
          const left2 = stripLatexToPlain(blk.subtitle);
          const right2 = stripLatexToPlain(blk.rightBottom);
          page.drawText(left2, { x: margin, y, size: 10, font: fontItalic });
          const r2w = fontItalic.widthOfTextAtSize(right2, 10);
          page.drawText(right2, { x: pageW - margin - r2w, y, size: 10, font: fontItalic });
          y -= 13;
        } else if (blk.type === 'project') {
          ensureSpace(18);
          const left = stripLatexToPlain(blk.title);
          const right = stripLatexToPlain(blk.right);
          page.drawText(left, { x: margin, y, size: 10.5, font: fontBold });
          const rw = fontReg.widthOfTextAtSize(right, 10);
          page.drawText(right, { x: pageW - margin - rw, y, size: 10, font: fontReg });
          y -= 14;
        } else if (blk.type === 'bullet') {
          ensureSpace(14);
          page.drawText('•', { x: margin + 10, y, size: 10, font: fontReg });
          wrapAndDraw(stripLatexToPlain(blk.text), fontReg, 10, margin + 22, maxW - 22, 13);
        } else if (blk.type === 'math') {
          ensureSpace(18);
          const eq = stripLatexToPlain(blk.expr);
          const ew = fontItalic.widthOfTextAtSize(eq, 11);
          page.drawText(eq, { x: Math.max(margin, (pageW - ew) / 2), y, size: 11, font: fontItalic });
          y -= 18;
        } else {
          wrapAndDraw(stripLatexToPlain(blk.text || blk.title || ''), fontReg, 10.5, margin, maxW, 14);
          y -= 3;
        }
      }

      const bytes = await doc.save();
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${slugify(TEMPLATES[activeTemplate]?.name || 'resume')}.pdf`, 'application/pdf');
    } catch (err) {
      showToast(`PDF compile failed: ${err.message}`, 'bad');
    }
  }

  async function exportZipSource() {
    const zip = new JSZip();
    Object.entries(files).forEach(([fname, content]) => zip.file(fname, content));
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, 'plinthr-texforge-project.zip', 'application/zip');
  }

  function insertSnippet(snippet) {
    const ta = container.querySelector('[data-ov-editor]');
    if (!ta) return;
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    const nextVal = ta.value.slice(0, start) + snippet + ta.value.slice(end);
    files[activeFile] = nextVal;
    if (autoCompile && activeFile === 'main.tex') compileNow();
    render();
  }

  function render() {
    const ast = parseLatexToAst(compiledTex);
    const ats = computeAtsMetrics(compiledTex);
    const lineCount = (files[activeFile] || '').split('\n').length;

    container.innerHTML = `
      <div class="overleaf-ide">
        <!-- TeXForge Top IDE Toolbar -->
        <div class="overleaf-topbar">
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <span class="font-mono" style="font-size:0.72rem;font-weight:700;padding:0.2rem 0.5rem;background:var(--ok);color:#fff;border-radius:6px;">TEXFORGE LATEX</span>
            <select class="plinth-select" style="width:auto;padding:0.3rem 0.6rem;font-size:0.78rem;" data-ov-tpl>
              ${Object.entries(TEMPLATES).map(([k, t]) => `<option value="${k}" ${k === activeTemplate ? 'selected' : ''}>Template: ${t.name}</option>`).join('')}
            </select>
            <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--primary" data-ov-compile>▶ Recompile (${compileMs}ms)</button>
            <label class="toggle-check" style="font-size:0.76rem;"><input type="checkbox" ${autoCompile ? 'checked' : ''} data-ov-auto /><span>Auto</span></label>
          </div>

          <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" class="plinth-btn plinth-btn--sm ${showAts ? 'plinth-btn--yellow' : ''}" data-ov-ats>ATS Score: ${ats.score}/100</button>
            <button type="button" class="plinth-btn plinth-btn--sm plinth-btn--yellow" data-ov-pdf>↓ Download .PDF</button>
            <button type="button" class="plinth-btn plinth-btn--sm" data-ov-tex>↓ .TEX</button>
            <button type="button" class="plinth-btn plinth-btn--sm" data-ov-zip>↓ Source .ZIP</button>
            <button type="button" class="plinth-btn plinth-btn--sm" data-ov-stash>★ Stash</button>
          </div>
        </div>

        ${
          showAts
            ? `<div style="padding:0.75rem 1rem;background:var(--surface-2);border-bottom:1.5px solid var(--line);display:flex;gap:1.25rem;flex-wrap:wrap;font-family:var(--font-mono);font-size:0.76rem;">
                 <span><strong>ATS Score:</strong> ${ats.score}/100</span>
                 <span><strong>Sections:</strong> ${ats.sections}</span>
                 <span><strong>Quantified Metrics:</strong> ${ats.metrics}</span>
                 <span><strong>Action Verbs:</strong> ${ats.verbs}</span>
                 <span><strong>Word Count:</strong> ${ats.words} (~${ats.words <= 650 ? '1-Page Ideal' : 'Consider trimming'})</span>
               </div>`
            : ''
        }

        <!-- 3-Pane IDE Body -->
        <div class="overleaf-grid">
          <!-- Left Project File Tree -->
          <div class="overleaf-tree">
            <div class="font-mono" style="font-size:0.68rem;font-weight:700;color:var(--fg-3);margin-bottom:0.45rem;">PROJECT FILES</div>
            ${Object.keys(files)
              .map(
                (fname) => `
              <button type="button" class="overleaf-file-btn ${activeFile === fname ? 'is-active' : ''}" data-ov-file="${fname}">
                <span>${fname.endsWith('.tex') ? '📄' : fname.endsWith('.cls') ? '⚙' : '📚'}</span>
                <span>${fname}</span>
              </button>
            `
              )
              .join('')}

            <div class="font-mono" style="font-size:0.68rem;font-weight:700;color:var(--fg-3);margin:0.9rem 0 0.4rem;">QUICK MACROS</div>
            <div style="display:flex;flex-direction:column;gap:0.3rem;">
              <button type="button" class="seg-btn" style="text-align:left;" data-snip="\\section{New Section}\n">+ \\section</button>
              <button type="button" class="seg-btn" style="text-align:left;" data-snip="\\resumeSubheading\n  {Role Title}{2025 -- 2026}\n  {Company Name}{City, Country}\n">+ \\resumeSubheading</button>
              <button type="button" class="seg-btn" style="text-align:left;" data-snip="\\resumeItem{Delivered measurable impact by \\textbf{40\\%}.}\n">+ \\resumeItem</button>
              <button type="button" class="seg-btn" style="text-align:left;" data-snip="\\textbf{Bold Text}">+ \\textbf</button>
              <button type="button" class="seg-btn" style="text-align:left;" data-snip="\\href{https://example.com}{Link Text}">+ \\href</button>
              <button type="button" class="seg-btn" style="text-align:left;" data-snip="$$E = mc^2$$\n">+ $$Math$$</button>
            </div>
          </div>

          <!-- Center Code Editor -->
          <div class="overleaf-editor-pane">
            <div class="overleaf-pane-head">
              <span class="font-mono" style="font-size:0.72rem;font-weight:700;">${activeFile} · ${lineCount} lines</span>
              <button type="button" class="seg-btn" data-ov-copy>Copy Source</button>
            </div>
            <div class="overleaf-editor-wrap">
              <div class="overleaf-gutter font-mono" aria-hidden="true">${Array.from({ length: lineCount }, (_, idx) => idx + 1).join('<br/>')}</div>
              <textarea class="overleaf-textarea font-mono" spellcheck="false" data-ov-editor>${esc(files[activeFile])}</textarea>
            </div>
          </div>

          <!-- Right Live Typeset Sheet -->
          <div class="overleaf-preview-pane">
            <div class="overleaf-pane-head">
              <div style="display:flex;align-items:center;gap:0.4rem;">
                <button type="button" class="seg-btn ${paperSize === 'letter' ? 'is-active' : ''}" data-ov-paper="letter">US Letter</button>
                <button type="button" class="seg-btn ${paperSize === 'a4' ? 'is-active' : ''}" data-ov-paper="a4">A4</button>
              </div>
              <div style="display:flex;align-items:center;gap:0.4rem;">
                <span class="font-mono" style="font-size:0.72rem;">${zoom}%</span>
                <input type="range" min="55" max="115" value="${zoom}" style="width:85px;" data-ov-zoom />
              </div>
            </div>
            <div class="overleaf-paper-stage" data-ov-stage>
              ${renderPreviewSheet(ast)}
            </div>
          </div>
        </div>
      </div>
    `;

    bindEvents(ast);
  }

  function updatePreviewOnly() {
    const ast = parseLatexToAst(compiledTex);
    const stage = container.querySelector('[data-ov-stage]');
    if (stage) stage.innerHTML = renderPreviewSheet(ast);
    const gutter = container.querySelector('.overleaf-gutter');
    const lines = (files[activeFile] || '').split('\n').length;
    if (gutter) gutter.innerHTML = Array.from({ length: lines }, (_, idx) => idx + 1).join('<br/>');
  }

  function bindEvents(ast) {
    container.querySelector('[data-ov-tpl]')?.addEventListener('change', (e) => {
      activeTemplate = e.target.value;
      activeFile = 'main.tex';
      files['main.tex'] = TEMPLATES[activeTemplate].mainTex;
      compileNow();
      render();
      showToast(`Loaded "${TEMPLATES[activeTemplate].name}"`, 'info');
    });

    container.querySelectorAll('[data-ov-file]').forEach((btn) =>
      btn.addEventListener('click', () => {
        activeFile = btn.getAttribute('data-ov-file');
        render();
      })
    );

    const editor = container.querySelector('[data-ov-editor]');
    editor?.addEventListener('input', () => {
      files[activeFile] = editor.value;
      if (autoCompile && activeFile === 'main.tex') {
        compileNow();
        updatePreviewOnly();
      }
    });

    editor?.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        compileNow();
        render();
        showToast(`Compiled in ${compileMs}ms`, 'ok', 1400);
      }
    });

    container.querySelector('[data-ov-compile]')?.addEventListener('click', () => {
      compileNow();
      render();
      showToast(`Compiled in ${compileMs}ms`, 'ok', 1400);
    });

    container.querySelector('[data-ov-auto]')?.addEventListener('change', (e) => {
      autoCompile = e.target.checked;
    });

    container.querySelector('[data-ov-ats]')?.addEventListener('click', () => {
      showAts = !showAts;
      render();
    });

    container.querySelectorAll('[data-ov-paper]').forEach((btn) =>
      btn.addEventListener('click', () => {
        paperSize = btn.getAttribute('data-ov-paper');
        render();
      })
    );

    container.querySelector('[data-ov-zoom]')?.addEventListener('input', (e) => {
      zoom = Number(e.target.value);
      updatePreviewOnly();
      const lbl = container.querySelector('.overleaf-preview-pane .overleaf-pane-head span.font-mono');
      if (lbl) lbl.textContent = `${zoom}%`;
    });

    container.querySelectorAll('[data-snip]').forEach((btn) =>
      btn.addEventListener('click', () => insertSnippet(btn.getAttribute('data-snip')))
    );

    container.querySelector('[data-ov-copy]')?.addEventListener('click', () => copyWithToast(files[activeFile], activeFile));
    container.querySelector('[data-ov-tex]')?.addEventListener('click', () => downloadBlob(files['main.tex'], `${slugify(TEMPLATES[activeTemplate].name)}.tex`, 'application/x-tex'));
    container.querySelector('[data-ov-zip]')?.addEventListener('click', exportZipSource);
    container.querySelector('[data-ov-pdf]')?.addEventListener('click', () => exportRealPdf(parseLatexToAst(compiledTex)));
    container.querySelector('[data-ov-stash]')?.addEventListener('click', () => {
      saveToStash({
        toolId: 'resume',
        toolLabel: 'TeXForge LaTeX Studio',
        title: TEMPLATES[activeTemplate].name,
        summary: `${paperSize.toUpperCase()} · ${computeAtsMetrics(compiledTex).words} words`,
        swatch: '#10b981',
        payload: { tex: files['main.tex'], activeTemplate, paperSize },
        code: files['main.tex'],
      });
    });
  }

  compileNow();
  render();

  return {
    loadState(payload) {
      if (payload?.tex) {
        files['main.tex'] = payload.tex;
        if (payload.activeTemplate) activeTemplate = payload.activeTemplate;
        if (payload.paperSize) paperSize = payload.paperSize;
        compileNow();
        render();
      }
    },
  };
}
