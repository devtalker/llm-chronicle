import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const distDir = path.join(root, 'dist');
const assetsDir = path.join(distDir, 'assets');

// Find compiled Tailwind CSS file from Vite build
const cssFile = fs.readdirSync(assetsDir).find((f) => f.endsWith('.css'));
if (!cssFile) {
  throw new Error('Compiled CSS file not found in dist/assets');
}
const cssContent = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8');

// Bundle app into a single browser-ready IIFE script (works even over file:// protocol!)
const esbuildBin = path.join(root, 'node_modules', '.bin', 'esbuild');
const jsContent = execFileSync(
  esbuildBin,
  [
    path.join(root, 'src', 'main.tsx'),
    '--bundle',
    '--minify',
    '--format=iife',
    '--target=es2020',
    '--jsx=automatic',
    '--loader:.css=empty',
    '--define:process.env.NODE_ENV="production"',
  ],
  { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
);

const safeCss = cssContent.replace(/<\/style/gi, '<\\/style');
const safeJs = jsContent.replace(/<\/script/gi, '<\\/script');

const html = `<!doctype html>
<html lang="zh-CN" class="dark scroll-smooth">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CHRONO·LLM — 大模型演进星图与动态评测榜单 (2017–2026)</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+SC:wght@300;400;500;600;700;900&family=Space+Grotesk:wght@500;600;700&display=swap"
      rel="stylesheet"
    />
    <style>${safeCss}</style>
  </head>
  <body class="bg-[#05060b] text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-100 overflow-x-hidden">
    <div id="root"></div>
    <script>${safeJs}</script>
  </body>
</html>
`;

const outPath = path.join(distDir, 'chrono-llm-standalone.html');
fs.writeFileSync(outPath, html, 'utf8');

const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Built standalone single-file HTML: ${outPath} (${sizeKb} KB)`);
