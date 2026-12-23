// Regressão 23/12/2026: abrir Pacote Temático dava tela branca
// (React #310). Causa: useRef depois do retorno antecipado `if (!card)`
// no PackPlayer; o deck começa sem carta e só sorteia no efeito, então
// o 2º render chamava um hook a mais. Também cobre os consertos do
// mesmo lote: CTA fixo duplicado na landing e aviso de restauração
// invisível no modal VIP.
// Rodar: node tests/pacote-tela-branca-regression.mjs (na raiz do repo)
import { readFileSync } from 'node:fs';

let pass = 0, fail = 0;
const ok = (cond, label) => {
  if (cond) { pass++; console.log(`PASS ${label}`); }
  else { fail++; console.log(`FAIL ${label}`); }
};
const read = (p) => readFileSync(p, 'utf8');

const packs = read('src/components/PacksView.tsx');
const player = packs.slice(packs.indexOf('const PackPlayer'));
const earlyReturn = player.indexOf('if (!card) return');
ok(earlyReturn > 0, 'PackPlayer mantém retorno de baralho vazio');
const hooksBefore = player.slice(0, earlyReturn);
const hooksAfter = player.slice(earlyReturn);
ok(hooksBefore.includes('const doneLockRef = useRef(0);'),
  'doneLockRef declarado junto dos hooks, antes do retorno antecipado');
ok(!/=\s*use(State|Ref|Effect|Memo|Callback)\b/.test(hooksAfter),
  'nenhum hook depois do retorno antecipado no PackPlayer');

const landing = read('index.html');
ok(landing.includes('.fixed.show{opacity:1'), 'CTA fixo nasce oculto e só mostra com .show');
ok(landing.includes('IntersectionObserver') && landing.includes("fixed.classList.toggle('show'"),
  'CTA fixo aparece só quando nenhum CTA da página está visível');

const vip = read('src/components/ClubeVipModal.tsx');
ok(vip.includes('restoreMsgRef') && vip.includes('scrollIntoView'),
  'aviso de restauração rola pra tela quando surge');
ok(vip.includes("role=\"status\"") && vip.includes('bg-[#FBE9EC]'),
  'aviso de restauração é caixa visível, não texto miúdo');

console.log(`\n${pass} passou, ${fail} falhou`);
process.exit(fail ? 1 : 0);
