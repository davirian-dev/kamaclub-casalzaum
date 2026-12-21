// Regressão 21/12/2026: todo modo tem "Como jogar" curto, primeira vez
// abre sozinho e lembra que já viu (kama_ajuda_vista_<id>).
// Rodar: node tests/ajuda-como-jogar-regression.mjs (na raiz do repo)
import { readFileSync } from 'node:fs';

let pass = 0, fail = 0;
const ok = (cond, label) => {
  if (cond) { pass++; console.log(`PASS ${label}`); }
  else { fail++; console.log(`FAIL ${label}`); }
};
const read = (p) => readFileSync(p, 'utf8');

const box = read('src/components/ComoJogarBox.tsx');
ok(box.includes('kama_ajuda_vista_'), 'ajuda lembra que já viu por modo');
ok(box.includes("localStorage.getItem(seenKey) !== '1'"), 'primeira vez abre sozinha');
ok(box.includes('aria-expanded') && box.includes('min-h-[44px]'), 'botão ? acessível, alvo 44px');

const esperado = [
  ['src/components/GameView.tsx', 'verdade-ou-desafio'],
  ['src/components/EuNuncaView.tsx', 'eu-nunca'],
  ['src/components/GarrafaView.tsx', 'garrafa'],
  ['src/components/DadosClimaView.tsx', 'dados'],
  ['src/components/MaisProvavelView.tsx', 'mais-provavel'],
  ['src/components/PrefereView.tsx', 'prefere'],
  ['src/components/PacksView.tsx', 'pacotes'],
  ['src/components/PositionsView.tsx', 'posicoes'],
  ['src/components/LugaresIdeiasView.tsx', 'lugares'],
  ['src/components/LugaresIdeiasView.tsx', 'ideias'],
  ['src/components/LugaresIdeiasView.tsx', 'criar-ideia'],
  ['src/components/FetichesView.tsx', 'fetiches'],
  ['src/components/RodaSetup.tsx', 'roda'],
  ['src/components/ConquistasModal.tsx', 'conquistas'],
  ['src/components/CriarPersonalizadoModal.tsx', 'criar'],
  ['src/App.tsx', 'carta-do-dia'],
];
for (const [file, id] of esperado) {
  ok(read(file).includes(`id="${id}"`), `${id} tem Como jogar (${file})`);
}
// Prendas explicadas onde aparecem
ok(read('src/components/GameView.tsx').includes('a prenda é uma tarefa leve'), 'prenda explicada no VouD');
ok(read('src/components/GarrafaView.tsx').includes('prenda leve sorteada'), 'prenda explicada na Garrafa');
// Nenhum uso sem id (tsc também barra: id é obrigatório)
import { readdirSync } from 'node:fs';
for (const f of readdirSync('src/components')) {
  if (!f.endsWith('.tsx') || f === 'ComoJogarBox.tsx') continue;
  const s = read(`src/components/${f}`);
  const usos = s.match(/<ComoJogarBox/g)?.length || 0;
  const ids = s.match(/<ComoJogarBox\s*\n?\s*id=/g)?.length || 0;
  ok(usos === ids, `${f}: todo ComoJogarBox com id (${ids}/${usos})`);
}

console.log(`\n${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
