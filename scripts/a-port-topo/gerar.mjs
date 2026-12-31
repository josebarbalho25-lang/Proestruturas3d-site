// Gera os quadros do topo da página do A-PORT (public/images/softwares/a-port/topo/).
// Uso: node scripts/a-port-topo/gerar.mjs [quantos] [só estes, ex.: 0,30,60]   (precisa do Playwright)
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('../../', import.meta.url), N = Number(process.argv[2] ?? 60), so = process.argv[3]?.split(',').map(Number);
const saida = process.env.SAIDA ? new URL(`file://${process.env.SAIDA}/`) : new URL('public/images/softwares/a-port/topo/', raiz);
const tipo = { html: 'text/html', js: 'text/javascript', json: 'application/json' };
const s = createServer(async (q, a) => { try { const u = new URL(q.url, 'http://x').pathname; const c = await readFile(new URL('.' + u, raiz)); a.writeHead(200, { 'content-type': tipo[u.split('.').pop()] ?? 'text/plain' }).end(c); } catch { a.writeHead(404).end(); } }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); p.on('pageerror', e => console.error(e.message));
await p.goto(`http://127.0.0.1:${s.address().port}/scripts/a-port-topo/cena.html`); await p.waitForFunction('window.pronto');
for (const d of ['g', 'p']) await mkdir(new URL(d + '/', saida), { recursive: true });
for (const i of so ?? Array.from({ length: N }, (_, k) => k)) {
  const png = Buffer.from((await p.evaluate(t => { window.quadro(t); return window.salvar(1000); }, i / (N - 1))).split(',')[1], 'base64');
  for (const [d, w, quality] of [['g', 900, 52], ['p', 520, 46]]) await writeFile(new URL(`${d}/${String(i).padStart(2, '0')}.webp`, saida), await sharp(png).resize(w).webp({ quality, alphaQuality: 55, effort: 6 }).toBuffer());
}
await b.close(); s.close();
