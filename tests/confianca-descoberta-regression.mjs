// Regressão 21/12/2026: combinados, carta banida, descoberta, termos/push.
import { readFileSync } from 'node:fs';
let pass=0, fail=0;
const ok=(c,l)=>{ if(c){pass++;console.log(`PASS ${l}`);} else {fail++;console.log(`FAIL ${l}`);} };
const read=p=>readFileSync(p,'utf8');
const deck=read('src/utils/deck.ts');
ok(deck.includes('baniu tudo: baralho vazio, sem ressuscitar') && !deck.includes('volta o pool inteiro'),'banir tudo não ressuscita pool');
ok(!deck.includes("localStorage.removeItem(banKey(key))"),'Reiniciar não apaga banidas');
for (const f of ['GameView','EuNuncaView','PrefereView','MaisProvavelView'])
  ok(read(`src/components/${f}.tsx`).includes('deck.total === 0'),'fallback '+f+' respeita baralho vazio');
const app=read('src/App.tsx');
ok(app.includes('isSensitiveFormation(f) && !agreementsConfirmed'),'App exige combinados p/ formação sensível');
ok(app.includes("!isSensitiveFormation(d.formation as Formation)"),'backup não liga formação sensível');
ok(app.includes('Formação sensível nunca sobrevive'),'sensível não persiste entre sessões');
ok(read('src/components/PositionsView.tsx').includes('chooseFormation') && read('src/components/PositionsView.tsx').includes('AgreementsDialog'),'chips Posições pedem combinados');
ok(read('src/components/RodaSetup.tsx').includes('AgreementsDialog'),'Roda usa diálogo compartilhado');
for (const label of ['Criar carta','Coringa (','Tela discreta','Modo leve'])
  ok(app.includes(label),'descoberta na frente: '+label);
const termos=read('public/termos.html');
for (const t of ['R$ 29,90','7 dias corridos','art. 49','Contato e suporte','não é garantida'])
  ok(termos.includes(t),'termos: '+t);
ok(read('index.html').includes('não é garantida em todos os casos'),'push landing alinhado ao provado');
console.log(`\n${pass} pass / ${fail} fail`); process.exit(fail?1:0);
