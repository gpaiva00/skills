// Gera os PNGs a partir dos HTMLs desta pasta. Uso: node render.js  (requer playwright)
const { chromium } = require('playwright');
const path = require('path');
const out = path.resolve(__dirname, '..');
const jobs = [
  ['cover.html',   1280, 640,  1, 'cover.png'],
  ['proof.html',   1200, 627,  2, 'proof-401-403.png'],
  ['threads.html', 1080, 1080, 1, 'proof-threads-1080.png'],
];
(async () => {
  const b = await chromium.launch();
  for (const [file, w, h, scale, name] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    await p.goto('file://' + path.join(__dirname, file));
    await p.waitForTimeout(2500); // espera as fontes do Google Fonts
    await p.screenshot({ path: path.join(process.env.OUT_DIR || out, name) });
    await p.close();
  }
  await b.close();
})();
