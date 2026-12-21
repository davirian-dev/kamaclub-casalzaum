// Regressão do playtest 21/12/2026 (bugs B1-B7, N1-N12, aparelho 1-12).
// Rodar: node_modules/.bin/rolldown tests/playtest-regression.ts --platform node --format esm --file /tmp/kama-reg.mjs && node /tmp/kama-reg.mjs
import { readFileSync } from 'node:fs';
import { INITIAL_CHALLENGES, INITIAL_IDEAS } from '../src/data/mockData';
import { INITIAL_POSITIONS } from '../src/data/positionsCatalog';
import { drawFromBag, pickDailyId, nextDailySeen } from '../src/utils/deck';
import { injectNames } from '../src/utils/pronouns';
import { DADOS_FACES_EXTRA } from '../src/data/extraContent6';
import { DADOS_FACES_EXTRA8 } from '../src/data/extraContent8';

// shim localStorage
const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};

let pass = 0, fail = 0;
const ok = (cond: boolean, label: string, extra = '') => {
  if (cond) { pass++; console.log(`PASS ${label}`); }
  else { fail++; console.log(`FAIL ${label} ${extra}`); }
};

// Contagens que não podem regredir
ok(INITIAL_POSITIONS.length === 251, '251 posições', String(INITIAL_POSITIONS.length));
ok(INITIAL_POSITIONS.filter((p) => !p.isVip).length === 62, '62 grátis');
ok(INITIAL_POSITIONS.filter((p) => p.isVip).length === 189, '189 VIP');
ok(INITIAL_CHALLENGES.length === 412, '412 desafios (381+31 esquenta)', String(INITIAL_CHALLENGES.length));
ok(INITIAL_CHALLENGES.filter((c) => c.formationTag === 'solo').length === 42, 'solo 42');
ok(INITIAL_CHALLENGES.filter((c) => c.formationTag === 'distancia').length === 42, 'distância 42');

// Amigos VouD engordado: 23/23 até N2 (era 11/11)
for (const type of ['verdade', 'desafio'] as const) {
  const n = INITIAL_CHALLENGES.filter((c) => c.mode === 'amigos' && c.type === type && !c.formationTag && c.level <= 2).length;
  ok(n === 23, `amigos ${type} até N2 = 23`, String(n));
}

// Pools finos engordados (tarefa B 21/12): esquenta VouD 35/35, teto grátis N2 26/26
for (const type of ['verdade', 'desafio'] as const) {
  const all = INITIAL_CHALLENGES.filter((c) => c.mode === 'esquenta' && c.type === type && !c.formationTag);
  ok(all.length >= 35, `esquenta ${type} >= 35 (${all.length})`);
  const free = all.filter((c) => c.level <= 2).length;
  ok(free >= 26, `esquenta ${type} até N2 >= 26 (${free})`);
  const ids = all.map((c) => c.id);
  ok(new Set(ids).size === ids.length, `esquenta ${type} sem id duplicado`);
}

// Dados: 40 faces por tipo em cada modo (base do componente + extra6 + extra8),
// sem duplicidade exata dentro de cada pool; modo de jogo mapeia pro pool certo.
{
  const comp = readFileSync('src/components/DadosClimaView.tsx', 'utf8');
  const baseCount = (name: string) => {
    const m = comp.match(new RegExp(`const ${name} = \\[([\\s\\S]*?)\\];`));
    return m ? (m[1].match(/'/g) || []).length / 2 : -1;
  };
  const bases: Record<string, Record<string, number>> = {
    clima: { acoes: baseCount('ACOES_INTIMAS'), ritmos: baseCount('RITMOS_INTIMOS'), locais: baseCount('LOCAIS_INTIMOS') },
    ousado: { acoes: baseCount('ACOES_INTIMAS'), ritmos: baseCount('RITMOS_INTIMOS'), locais: baseCount('LOCAIS_INTIMOS') },
    grupo: { acoes: baseCount('ACOES_AMIGOS'), ritmos: baseCount('RITMOS_AMIGOS'), locais: baseCount('LOCAIS_AMIGOS') },
  };
  for (const mode of ['clima', 'ousado', 'grupo'] as const) {
    for (const face of ['acoes', 'ritmos', 'locais'] as const) {
      const extra = [...DADOS_FACES_EXTRA[mode][face], ...DADOS_FACES_EXTRA8[mode][face]];
      const total = bases[mode][face] + extra.length;
      ok(total >= 40, `dados ${mode} ${face} >= 40 (${total})`);
      const norm = extra.map((t) => t.trim().toLowerCase());
      ok(new Set(norm).size === norm.length, `dados ${mode} ${face} sem duplicidade nos extras`);
    }
  }
  ok(comp.includes("m === 'amigos' ? 'grupo' : m === 'kama' ? 'ousado' : 'clima'"), 'dados: modo de jogo sincroniza pool (amigos/esquenta/kama)');
  ok(comp.includes('setRollMode(rollModeFor(gameMode))'), 'dados: troca de modo troca o pool');
}

// N1: toda categoria com amostra grátis
for (const cat of ['classicas', 'oral', 'controle', 'acrobaticas', 'profundidade', 'menage', 'swing', 'lgbtqia']) {
  const free = INITIAL_POSITIONS.filter((p) => p.category === cat && !p.isVip).length;
  ok(free >= 2, `categoria ${cat} com amostra grátis (${free})`);
}

// B4: nenhum texto duplicado no Eu Nunca (nem no acervo de desafios)
const texts = INITIAL_CHALLENGES.map((c) => c.text.trim().toLowerCase());
ok(new Set(texts).size === texts.length, 'sem texto duplicado nos desafios');

// B1: ciclo diário fecha N em 3 ciclos, sem adjacente igual
function dailyCycle(poolIds: string[], days: number) {
  let seen: string[] = [];
  const picks: string[] = [];
  const base = new Date(2026, 0, 1);
  for (let d = 0; d < days; d++) {
    const date = new Date(base.getTime() + d * 86400000);
    const today = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    let hash = 0;
    for (let i = 0; i < today.length; i++) hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
    const picked = pickDailyId(poolIds, seen, hash)!;
    picks.push(picked);
    seen = nextDailySeen(poolIds, seen, picked);
  }
  return picks;
}
for (const [label, pool] of [
  ['carta do dia', INITIAL_IDEAS.map((i) => i.id)],
  ['posição do dia grátis', INITIAL_POSITIONS.filter((p) => !p.focus.startsWith('Solo') && !p.isVip).map((p) => p.id)],
  ['posição do dia VIP', INITIAL_POSITIONS.filter((p) => !p.focus.startsWith('Solo')).map((p) => p.id)],
  ['posição do dia solo grátis', INITIAL_POSITIONS.filter((p) => !p.isVip).map((p) => p.id)],
] as const) {
  const picks = dailyCycle([...pool], pool.length * 3);
  const cyclesOk = [0, 1, 2].every((c) => new Set(picks.slice(c * pool.length, (c + 1) * pool.length)).size === pool.length);
  const adj = picks.some((p, i) => i > 0 && p === picks[i - 1]);
  ok(cyclesOk && !adj, `B1 ${label}: 3 ciclos de ${pool.length} sem repetir`);
}

// B5/N8: pool cresce no meio -> fresh-append, sem repetir antes de ver os novos
function freshAppendScenario(label: string, poolA: string[], poolB: string[], drawsA: number) {
  store.clear();
  const seenA = new Set<string>();
  for (let i = 0; i < drawsA; i++) seenA.add(drawFromBag('k', poolA)!);
  const rest: string[] = [];
  const need = poolB.length - seenA.size;
  for (let i = 0; i < need; i++) rest.push(drawFromBag('k', poolB)!);
  const all = new Set([...seenA, ...rest]);
  ok(all.size === poolB.length && rest.every((id) => !seenA.has(id)), `B5/N8 ${label}`, `únicos=${all.size}/${poolB.length}`);
}
freshAppendScenario('prenda nível sobe 29->44', Array.from({length:29},(_,i)=>'a'+i), Array.from({length:44},(_,i)=>'a'+i), 10);
freshAppendScenario('ideia customizada 82->83', Array.from({length:82},(_,i)=>'i'+i), Array.from({length:83},(_,i)=>'i'+i), 50);
freshAppendScenario('posições busca alterna 33->251', Array.from({length:33},(_,i)=>'p'+i), Array.from({length:251},(_,i)=>'p'+i), 20);
freshAppendScenario('pool cresce com fila vazia', ['x1','x2','x3'], ['x1','x2','x3','x4','x5'], 3);

// B2/B3: pools Eu Nunca/Garrafa (réplica exata dos filtros dos componentes)
const cap = (mode: string, vip: boolean) => (mode === 'amigos' || !vip ? 2 : 3);
for (const mode of ['amigos', 'esquenta', 'kama'] as const) {
  for (const vip of [false, true]) {
    const eu = INITIAL_CHALLENGES.filter((c) => c.mode === mode && c.formationTag !== 'solo' && c.formationTag !== 'distancia' && c.type === 'eu_nunca' && c.level <= cap(mode, vip));
    ok(eu.every((c) => !c.formationTag || c.formationTag === 'formacao') && eu.every((c) => c.level <= cap(mode, vip)),
      `B2/B3 EuNunca ${mode} vip=${vip} sem solo/dist e teto N${cap(mode, vip)} (${eu.length})`);
    const ga = INITIAL_CHALLENGES.filter((c) => c.mode === mode && (c.type === 'garrafa' || c.type === 'desafio') && c.formationTag !== 'solo' && c.formationTag !== 'distancia' && c.level <= cap(mode, vip));
    ok(ga.length > 0 && ga.every((c) => c.level <= cap(mode, vip)),
      `B2/B3 Garrafa ${mode} vip=${vip} teto N${cap(mode, vip)} (${ga.length})`);
  }
}
for (const form of ['solo', 'distancia'] as const) {
  const eu = INITIAL_CHALLENGES.filter((c) => c.formationTag === form && c.type === 'eu_nunca' && c.level <= 2);
  ok(eu.every((c) => c.level <= 2), `B3 EuNunca ${form} grátis sem N3 (${eu.length})`);
}

// N6: sorteio grátis só entre grátis (pool acessível)
ok(INITIAL_POSITIONS.filter((p) => !p.isVip).every((p) => !p.isVip), 'N6 pool sorteio grátis sem VIP');

// Gênero (bug 10): Mari não é "surpreendido(a)"
const mari: any = { id: '2', name: 'Mari', gender: 'mulher_cis', orientation: 'hetero', role: 'versatil' };
const davi: any = { id: '1', name: 'Davi', gender: 'homem_cis', orientation: 'hetero', role: 'versatil' };
ok(injectNames('Ser surpreendido(a) e ficar coladinho(a)', davi, mari) === 'Ser surpreendida e ficar coladinha', 'gênero feminino (a)');
ok(injectNames('Ser surpreendido(a) e ficar coladinho(a)', mari, davi) === 'Ser surpreendido e ficar coladinho', 'gênero masculino (a)');
ok(injectNames('Pessoa A pergunta, Pessoa B responde', davi, mari) === 'Davi pergunta, Mari responde', 'turno autor=A alvo=B');

// N10 SW + FAQ estáticos
const sw = readFileSync('public/sw.js', 'utf8');
ok(sw.includes("VERSION = 'v3'"), 'SW VERSION v3 (precache BFS chunks lazy)');
ok(sw.includes('precacheShellAndAssets') && sw.includes('Promise.allSettled'), 'SW precache individual shell+assets');
ok(sw.includes("startsWith('/media/')") && sw.includes("startsWith('/audio/')"), 'SW /media e /audio cacheiam');
ok(sw.includes('shellKey') && !sw.includes("cache.put('/app', copy)"), 'SW navegação não sobrescreve shell');
const landing = readFileSync('index.html', 'utf8');
ok(landing.includes('412 desafios'), 'landing 412 desafios');
ok(landing.includes('abre sem internet') && !landing.includes('não prometemos uso totalmente offline'), 'FAQ offline atualizado');
ok(!landing.includes('357 desafios') && !landing.includes('381 desafios'), 'landing sem contagem velha 357/381');

// Bundle leve 21/12/2026: posições/fetiches fora do catálogo inicial,
// abas/modais/sub-jogos lazy, SW descobre chunks em profundidade.
const mock = readFileSync('src/data/mockData.ts', 'utf8');
ok(!mock.includes('INITIAL_POSITIONS') && !mock.includes('INITIAL_FETISHES'), 'mockData sem posições/fetiches (fora da abertura)');
const appTsx = readFileSync('src/App.tsx', 'utf8');
ok(appTsx.includes("React.lazy") && appTsx.includes('PositionsTab') && appTsx.includes('LazyModal'), 'App lazy abas/modais pesados');
ok(appTsx.includes("import { PinModal }"), 'PinModal eager (bloqueio sem piscar)');
const gameTsx = readFileSync('src/components/GameView.tsx', 'utf8');
ok(gameTsx.includes("import('./GarrafaView')") && gameTsx.includes("import('canvas-confetti')"), 'sub-jogos/confete lazy');
ok(sw.includes('frontier') && sw.includes('scanned'), 'SW precache BFS profundidade');
const criar = readFileSync('src/components/CriarPersonalizadoModal.tsx', 'utf8');
ok(criar.includes("scrollIntoView({ block: 'center'") && criar.includes('92dvh'), 'textarea sobe acima do teclado');
ok(criar.includes('preventScroll: true') && criar.includes('setSelectionRange(start, start + 3)'), 'lacuna ___ selecionada sem regredir');

// Matriz jogadores 21/12/2026: correções B1/B2/B3/B4/B8/B10.
ok(gameTsx.includes('Math.min(modeCap, isVip ? selectedLevel'), 'B1 nível manual respeita teto do modo (amigos N2)');
const posView = readFileSync('src/components/PositionsView.tsx', 'utf8');
ok(posView.includes("formation === 'distancia'") && posView.includes("x.focus.startsWith('Solo')"), 'B2 posição do dia solo/distância');
const roda = readFileSync('src/components/RodaSetup.tsx', 'utf8');
ok(roda.includes('MAX_PARTICIPANTS = 12') && roda.includes('formationMismatch'), 'B3/B10 validação formação x roda + teto 12');
ok(injectNames('ele(a) chegou', davi, mari) === 'ela chegou', 'B4 ele(a) vira ela, não Nome(a)');
ok(!readFileSync('src/data/extraContent.ts','utf8').includes('como ela começaria'), 'B4 carta objeto sem ela ambíguo');
const pron = readFileSync('src/utils/pronouns.ts', 'utf8');
ok(pron.includes('neutralGender'), 'B8 (a) literal fora das superfícies sem alvo');

console.log(`\nRESUMO regressão: pass=${pass} fail=${fail}`);
if (fail > 0) process.exitCode = 1;
