#!/usr/bin/env node
// Uso: node inject-beacon.mjs <distDir> <project> <authorizedDomain> [htmlFiles...]
// Endpoint por projeto via BEACON_ENDPOINT (https). KamaClub (+18) usa o domínio
// próprio (rewrite server-side pro endpoint), nunca beacon.davirian.live —
// regra de exposição 22/12: +18 não amarra no nome/domínio pessoal do Davi.
// Rodar DEPOIS do BLA balanced (Kama/Família) ou direto no build (Bola, só beacon).
import fs from 'node:fs'; import path from 'node:path';
const [dist, project, authorized, ...htmls] = process.argv.slice(2);
if (!dist || !project || !authorized) { console.error('uso: inject-beacon.mjs <dist> <project> <domain> [html...]'); process.exit(1); }
const endpoint = process.env.BEACON_ENDPOINT || 'https://beacon.davirian.live/clone-beacon';
if (!endpoint.startsWith('https://')) { console.error('BEACON_ENDPOINT precisa ser https'); process.exit(1); }
if (project === 'kamaclub' && endpoint.includes('davirian')) { console.error('KamaClub não pode apontar pra domínio davirian (exposição +18)'); process.exit(1); }
const client = fs.readFileSync(new URL('../client/clone-beacon.js', import.meta.url), 'utf8')
  .replace("'PROJECT'", JSON.stringify(project))
  .replace('cfg.authorized || []', `cfg.authorized || [${JSON.stringify(authorized)}]`)
  .replace("'https://beacon.davirian.live/clone-beacon'", JSON.stringify(endpoint));
fs.writeFileSync(path.join(dist, 'clone-beacon.js'), client);
const files = htmls.length ? htmls : ['index.html'];
for (const f of files) {
  const p = path.join(dist, f); if (!fs.existsSync(p)) { console.log('skip (não existe):', f); continue; }
  let html = fs.readFileSync(p, 'utf8');
  if (html.includes('clone-beacon.js')) { console.log('já injetado:', f); continue; }
  const tag = '<script src="/clone-beacon.js" defer></script>';
  const i = html.lastIndexOf('</body>');
  html = i === -1 ? html + tag : html.slice(0, i) + tag + html.slice(i);
  fs.writeFileSync(p, html); console.log('injetado:', f);
}
console.log('beacon bytes:', Buffer.byteLength(client));
