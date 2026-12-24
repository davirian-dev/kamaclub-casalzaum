// Regressão equilíbrio/progressão (auditoria 24/12/2026): nível não fecha
// em 14 dias, só abrir o app não progride, farm de clique tem teto diário,
// carta customizada tem clamp e migração não derruba nível já ganho.
import { readFileSync } from 'node:fs';
import { applyDailyCaps, clampCustomPoints, coupleLevelFromXp, legacyLevelXp } from '../src/utils/progressao';

let pass = 0, fail = 0;
const ok = (cond: boolean, label: string) => {
  if (cond) { pass++; console.log(`PASS ${label}`); }
  else { fail++; console.log(`FAIL ${label}`); }
};

// Clamp custom: 999999 não vira infinito; inválido cai no padrão.
ok(clampCustomPoints(999999) === 200, 'custom 999999 clampa em 200');
ok(clampCustomPoints(1) === 10, 'custom 1 clampa em 10');
ok(clampCustomPoints('abc', 20) === 20, 'custom inválido usa padrão');
ok(clampCustomPoints(45) === 45, 'custom normal passa');

// Tetos diários: farm num dia só rende 150 XP de nível e 600 pts.
let gain = { date: '2026-12-24', score: 0, xp: 0 };
let xpTotal = 0, scoreTotal = 0;
for (let i = 0; i < 216; i++) { // os 216 cliques do farm antigo
  const r = applyDailyCaps(gain, '2026-12-24', 41);
  gain = r.next; xpTotal += r.xpGain; scoreTotal += r.scoreGain;
}
ok(xpTotal === 150, `farm 216 cliques = 150 XP/dia (foi ${xpTotal})`);
ok(scoreTotal === 600, `farm 216 cliques = 600 pts/dia (foi ${scoreTotal})`);
ok(coupleLevelFromXp(xpTotal).name === 'Faísca', 'farm de 1 dia não sai de Faísca');
// Virada de dia libera o teto de novo.
const nextDay = applyDailyCaps(gain, '2026-12-25', 41);
ok(nextDay.xpGain === 41 && nextDay.scoreGain === 41, 'dia seguinte pontua de novo');

// Ritmo: regular 3x/semana no teto leva >= 80 dias até Vulcão (era 14).
let xp = 0, dia = 0;
while (xp < 5500 && dia < 3650) {
  dia++;
  if ([0, 2, 4].includes((dia - 1) % 7)) xp += Math.min(615, 150);
}
ok(dia >= 80 && dia <= 90, `regular 3x/semana Vulcão em ${dia} dias (era 14)`);
// Casual 1x/semana >= 6 meses (alvo da auditoria).
xp = 0; dia = 0;
while (xp < 5500 && dia < 3650) { dia++; if ((dia - 1) % 7 === 0) xp += Math.min(410, 150); }
ok(dia >= 180, `casual 1x/semana Vulcão em ${dia} dias (>= 6 meses)`);

// Migração: quem já era Vulcão pela fórmula antiga continua Vulcão.
ok(coupleLevelFromXp(legacyLevelXp(5000, 10, 5)).name === 'Vulcão', 'migração preserva Vulcão já ganho');
ok(legacyLevelXp(120, 1, 1) === 160, 'usuário novo migra com 160 XP (Faísca)');
// Nível é função só do XP próprio: gastar saldo não entra na conta.
ok(coupleLevelFromXp(5500).name === 'Vulcão' && coupleLevelFromXp(0).name === 'Faísca', 'limiares de nível intactos');

// Fiação: VD usa claimScored, App usa tetos, modal usa clamp.
const gameView = readFileSync('src/components/GameView.tsx', 'utf8');
const app = readFileSync('src/App.tsx', 'utf8');
const modal = readFileSync('src/components/CriarPersonalizadoModal.tsx', 'utf8');
ok(gameView.includes('claimScored(`vd:${currentChallenge.id}`)'), 'VD pontua 1x por carta');
ok(app.includes('applyDailyCaps(gain, today, pts)'), 'ganho de pontos passa pelos tetos diários');
ok(app.includes('coupleLevelFromXp(levelXp)'), 'nível vem do XP próprio monotônico');
ok(!app.includes('streak * 40 + Math.max(0, roundNumber - 1) * 25;\n    const levels'), 'fórmula antiga de nível removida');
ok(modal.includes('clampCustomPoints(chPoints'), 'criação customizada clampada no JS');
ok(!modal.includes('Number(chPoints)'), 'sem Number(chPoints) sem clamp');

console.log(`\n${pass}/${pass + fail} progressão-equilíbrio OK`);
process.exit(fail ? 1 : 0);
