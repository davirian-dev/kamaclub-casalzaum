// Runner de testes do KamaClub (npm test) — 24/12/2026.
// Antes o script era placeholder que sempre falhava ("zero testes" da
// matriz), embora as regressões existissem soltas. Aqui roda tudo:
//  - tests/*.mjs (regressões estáticas + node:test), um processo por arquivo
//  - tests/*.ts via rolldown (mesmo caminho documentado nos arquivos)
// Sai com código 1 se qualquer arquivo falhar. Sem rede, sem compra real.
import { spawnSync } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const testsDir = join(root, 'tests');
const files = readdirSync(testsDir).sort();
const mjs = files.filter((f) => f.endsWith('.mjs') && f !== 'run-all.mjs');
const ts = files.filter((f) => f.endsWith('.ts'));

let failed = 0;
const run = (label, cmd, args) => {
  const res = spawnSync(cmd, args, { cwd: root, stdio: 'inherit' });
  const ok = res.status === 0;
  console.log(`${ok ? 'OK  ' : 'FALHOU'} ${label}`);
  if (!ok) failed += 1;
};

for (const file of mjs) {
  run(file, process.execPath, [join('tests', file)]);
}

const rolldown = join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'rolldown.cmd' : 'rolldown');
for (const file of ts) {
  if (!existsSync(rolldown)) {
    console.log(`FALHOU ${file} (rolldown ausente: rode npm install)`);
    failed += 1;
    continue;
  }
  const out = join(tmpdir(), `kama-${file.replace(/\.ts$/, '')}.mjs`);
  const build = spawnSync(
    rolldown,
    [join('tests', file), '--platform', 'node', '--format', 'esm', '--external', 'web-push', '--file', out],
    { cwd: root, stdio: 'inherit' }
  );
  if (build.status !== 0) {
    console.log(`FALHOU ${file} (bundle)`);
    failed += 1;
    continue;
  }
  run(file, process.execPath, [out]);
}

console.log(`\n${mjs.length + ts.length - failed}/${mjs.length + ts.length} arquivos de teste OK`);
process.exit(failed ? 1 : 0);
