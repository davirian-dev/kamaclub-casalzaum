#!/usr/bin/env node
// Pipeline BLA balanced + beacon, rodado pelo buildCommand da Vercel DEPOIS
// do vite build. Nunca como postbuild do package.json (foi o que travou o
// KamaClub antes): aqui o endurecimento e explicito, com timeout, e se
// falhar o build FALHA (nunca sobe dist sem endurecer em silencio).
// Uso: node scripts/bla-beacon.mjs <project> <dominioAutorizado> <endpoint> [html...]
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
const [project, authorized, endpoint, ...htmls] = process.argv.slice(2);
if (!project || !authorized || !endpoint) { console.error('uso: bla-beacon.mjs <project> <dominio> <endpoint> [html...]'); process.exit(1); }
if (!fs.existsSync('dist/index.html')) { console.error('dist/index.html nao existe: rode o build antes'); process.exit(1); }
// Seed fixa do .blarc (deterministico: mesmo fonte -> mesmo dist endurecido,
// senao URL com hash + cache immutable serviria bytes velhos).
let seed = `bla-${project}-v1`;
try { seed = JSON.parse(fs.readFileSync('.blarc', 'utf8')).seed || seed; } catch {}
// Estagio isolado: o BLA auto-descobre artefatos a partir da pasta dada.
// Apontar pra raiz do repo alcancaria api/ (pagamento/push), src/ e
// node_modules. So o dist entra no estagio; api/ nunca e tocado.
const stage = '.bla-stage';
fs.rmSync(stage, { recursive: true, force: true }); fs.mkdirSync(stage);
fs.renameSync('dist', path.join(stage, 'dist'));
let status = 1;
try {
  const t0 = Date.now();
  const r = spawnSync('npx', ['-y', 'bla-agents@3.10.19', 'harden', stage, '--apply',
    '--intensity', 'balanced', '--seed', seed,
    // sw.js/workbox fora: service worker endurecido arrisca push/offline e
    // nao guarda segredo (so logica de cache). Tradeoff assumido.
    '--exclude', 'dist/sw.js,dist/workbox-*.js,dist/vendor/*.js'],
    { stdio: 'inherit', timeout: 25 * 60 * 1000 });
  status = r.status ?? 1;
  console.log(`[bla-beacon] BLA balanced exit=${status} em ${((Date.now() - t0) / 1000).toFixed(1)}s`);
} finally {
  if (fs.existsSync(path.join(stage, 'dist'))) fs.renameSync(path.join(stage, 'dist'), 'dist');
  fs.rmSync(stage, { recursive: true, force: true });
}
if (status !== 0) { console.error('[bla-beacon] BLA falhou: build abortado, nada sobe sem endurecer'); process.exit(status); }
// Beacon DEPOIS do BLA (fica ~1 KB, nao e endurecido junto).
const inj = spawnSync('node', ['scripts/inject-beacon.mjs', 'dist', project, authorized, ...(htmls.length ? htmls : ['index.html'])],
  { stdio: 'inherit', env: { ...process.env, BEACON_ENDPOINT: endpoint } });
if (inj.status !== 0) process.exit(inj.status ?? 1);
// Workbox (Familia): precache guarda revision=hash do arquivo ORIGINAL.
// Sem corrigir, PWA ja instalado mantem o JS velho em cache pra sempre.
// Recalcula a revision de cada entrada com o conteudo final (pos-BLA+beacon).
const swPath = 'dist/sw.js';
if (fs.existsSync(swPath)) {
  let sw = fs.readFileSync(swPath, 'utf8'); let patched = 0;
  sw = sw.replace(/\{url:"([^"]+)",revision:"[^"]*"\}/g, (m, url) => {
    const f = path.join('dist', url);
    if (!fs.existsSync(f)) return m;
    patched++;
    return `{url:"${url}",revision:"${crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')}"}`;
  });
  // clone-beacon.js entra no precache: o HTML precacheado referencia o
  // script; sem isso, offline gera erro de rede a cada abertura.
  if (patched && !sw.includes('clone-beacon.js') && fs.existsSync('dist/clone-beacon.js')) {
    const rev = crypto.createHash('md5').update(fs.readFileSync('dist/clone-beacon.js')).digest('hex');
    sw = sw.replace('precacheAndRoute([', `precacheAndRoute([{url:"clone-beacon.js",revision:"${rev}"},`);
  }
  if (patched) { fs.writeFileSync(swPath, sw); console.log(`[bla-beacon] precache revisions recalculadas: ${patched}`); }
}
// Verificacao final: falha o build se o beacon nao entrou direito.
const beacon = fs.readFileSync('dist/clone-beacon.js', 'utf8');
if (!beacon.includes(endpoint)) { console.error('[bla-beacon] endpoint ausente no beacon'); process.exit(1); }
if (project === 'kamaclub' && beacon.includes('davirian')) { console.error('[bla-beacon] KamaClub vazando dominio davirian'); process.exit(1); }
for (const f of (htmls.length ? htmls : ['index.html'])) {
  const n = (fs.readFileSync(path.join('dist', f), 'utf8').match(/clone-beacon\.js/g) || []).length;
  if (n !== 1) { console.error(`[bla-beacon] ${f}: ${n} tags de beacon (esperado 1)`); process.exit(1); }
}
console.log('[bla-beacon] OK: dist endurecido + beacon', Buffer.byteLength(beacon), 'bytes');
