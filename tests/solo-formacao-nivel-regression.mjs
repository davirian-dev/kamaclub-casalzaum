// Lote 22/12/2026: solo 4->16, cartas por formação, nível, sessão, landing/SEO.
import { readFileSync, existsSync } from 'node:fs';
let pass=0, fail=0;
const ok=(c,l)=>{ if(c){pass++;console.log(`PASS ${l}`);} else {fail++;console.log(`FAIL ${l}`);} };
const read=p=>readFileSync(p,'utf8');
const solo=read('src/data/soloPositions.ts');
const ids=[...solo.matchAll(/\['(solo-[^']+)'/g)].map(m=>m[1]);
ok(ids.length===12,'12 posições solo novas (total 16)');
ok(new Set(ids).size===12,'ids solo únicos');
ok(ids.every(id=>existsSync(`public/assets/art/art-${id}.svg`)),'arte flat de cada solo nova');
ok((solo.match(/false\]/g)||[]).length===3,'amostra grátis solo: 3 novas');
ok(read('src/data/positionsCatalog.ts').includes('SOLO_POSITIONS'),'catálogo inclui solo');
const cards=read('src/data/extraContent9.ts');
for (const tag of ['casal','distancia','grupo','menage','troca','solo'])
  ok((cards.match(new RegExp(`mk\\('${tag}'\\)`,'g'))||[]).length===10,`10 cartas específicas: ${tag}`);
ok(read('src/data/mockData.ts').includes('EXTRA9_MENAGE'),'mockData agrega lote formação');
const gv=read('src/components/GameView.tsx');
ok(gv.includes('specificTag') && gv.includes("c.formationTag !== specificTag"),'GameView filtra por formação sem vazar outra');
const app=read('src/App.tsx');
// Nomes/limiares de nivel vivem em utils/progressao.ts desde a correcao
// de equilibrio 24/12/2026 (XP monotono com teto diario).
const appNivel=app+read('src/utils/progressao.ts');
for (const t of ['NÍVEL DO CASAL','Faísca','Vulcão','Sessão rápida · 10 min','Noite completa','kama_session_plan'])
  ok(appNivel.includes(t),'app: '+t);
const landing=read('index.html');
for (const t of ['263 posições','472 desafios','198 VIP','Um paga, os dois jogam','garantia de 7 dias','CDC art. 49'])
  ok(landing.includes(t),'landing: '+t);
ok(!landing.includes('251 posições') && !landing.includes('412 desafios'),'landing sem número velho');
const seo=read('public/guia-casal.html');
ok(seo.includes('Somente para maiores de 18 anos') && seo.includes('rel="canonical"'),'SEO com aviso +18 e canonical');
ok(read('public/sitemap.xml').includes('guia-casal.html'),'sitemap inclui guia');
ok(read('src/components/ClubeVipModal.tsx').includes('Um paga, os dois jogam'),'modal VIP um paga os dois');
console.log(`\n${pass} pass / ${fail} fail`); process.exit(fail?1:0);
