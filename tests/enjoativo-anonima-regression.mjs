// Regressão 21/12/2026: modos que enjoam + navegação anônima.
// Rodar: node tests/enjoativo-anonima-regression.mjs (na raiz do repo)
import { readFileSync } from 'node:fs';

let pass = 0, fail = 0;
const ok = (cond, label) => {
  if (cond) { pass++; console.log(`PASS ${label}`); }
  else { fail++; console.log(`FAIL ${label}`); }
};
const read = (p) => readFileSync(p, 'utf8');

// Anti-farm: ponto só 1x por carta nos 5 modos
const scored = read('src/utils/scoredOnce.ts');
ok(scored.includes('kama_scored_cards') && scored.includes('claimScored'), 'scoredOnce existe');
for (const [file, prefix] of [
  ['src/components/EuNuncaView.tsx', 'eununca:'],
  ['src/components/PrefereView.tsx', 'prefere:'],
  ['src/components/MaisProvavelView.tsx', 'mais:'],
  ['src/components/GarrafaView.tsx', 'garrafa:'],
]) {
  ok(read(file).includes(`claimScored(\`${prefix}`), `${file} pontua 1x por carta`);
}

// Vazamento de pool fechado (Prefere/Mais): sem fallback cross-mode,
// sem solo/distância, kama só VIP
for (const file of ['src/components/PrefereView.tsx', 'src/components/MaisProvavelView.tsx']) {
  const s = read(file);
  ok(!s.includes('byMode.length > 0 ? byMode'), `${file} sem fallback vazador`);
  ok(s.includes("c.formationTag !== 'solo'") && s.includes("gameMode !== 'kama' || isVip"),
    `${file} filtra formação e VIP`);
}

// Mecânicas novas presentes
ok(read('src/components/EuNuncaView.tsx').includes('Confessa e Cumpre'), 'Eu Nunca confessa e cumpre');
ok(read('src/components/PrefereView.tsx').includes('Aposto na'), 'Prefere aposta a dois');
ok(read('src/components/MaisProvavelView.tsx').includes('Acusação e Defesa'), 'Mais acusação e defesa');
const garrafa = read('src/components/GarrafaView.tsx');
ok(garrafa.includes('DUELO A DOIS') && garrafa.includes('revengeId') && garrafa.includes('kama_garrafa_duelo_bonus'),
  'Garrafa duelo a dois com revanche e bônus diário');
const fetiches = read('src/components/FetichesView.tsx');
ok(fetiches.includes('Sortear carta de hoje') && fetiches.includes('doneCount') && fetiches.includes('startShortRound'),
  'Fetiches carta jogável + rodada curta');
ok(fetiches.includes("phase === 'saved' &&\n        (!isVip"), 'Fetiches salvos com guarda VIP na renderização');
ok(fetiches.includes('Descrição exclusiva VIP'), 'Fetiches teaser VIP sem descrição pro grátis');

// Anônima: avisos nos pontos críticos + download discreto
for (const file of [
  'src/components/AgeGate.tsx',
  'src/components/ClubeVipModal.tsx',
  'src/components/RetentionCards.tsx',
  'index.html',
]) {
  ok(read(file).replace(/\s+/g,' ').includes('navegação anônima'), `${file} avisa da anônima`);
}
const app = read('src/App.tsx');
ok(app.includes('backup-casal-') && !app.includes('kamaclub-backup-'), 'backup com nome discreto');
ok(app.includes('exporte antes de fechar'), 'backup avisa exportar antes de fechar anônima');

console.log(`\n${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
