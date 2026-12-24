// Equilíbrio de progressão (auditoria 24/12/2026): nível do casal não pode
// fechar em 14 dias de uso regular, nem só abrindo o app, nem em ~3 min de
// clique. Regra declarada:
// - XP de nível é separado do saldo gastável e NUNCA cai (gastar coringa,
//   resetar rodada ou quebrar sequência não derruba nível).
// - Migração suave: quem já jogava entra com o XP da fórmula antiga
//   (score + streak×40 + (rodada−1)×25) — ninguém perde nível já ganho,
//   inclusive quem farmou até Vulcão antes da correção.
// - Teto de 150 XP de nível por dia (data local) e de 600 pts de saldo
//   ganhos por dia: sessão longa continua jogável e pontuando até o teto,
//   clique em loop não vira nível nem coringa infinito.
// - Sequência e rodada viram só contadores de exibição, sem XP: abrir o
//   app sem jogar não progride. Carta do dia exige o clique "Fizemos".
// Simulação: casual 1x/semana Vulcão ~253 dias; regular 3x/semana ~85 dias.
export const DAILY_LEVEL_XP_CAP = 150;
export const DAILY_SCORE_GAIN_CAP = 600;
export const CUSTOM_POINTS_MIN = 10;
export const CUSTOM_POINTS_MAX = 200;

export const COUPLE_LEVELS = [
  { name: 'Faísca', min: 0 }, { name: 'Brasa', min: 400 }, { name: 'Chama', min: 1000 },
  { name: 'Fogueira', min: 2000 }, { name: 'Incêndio Bom', min: 3500 }, { name: 'Vulcão', min: 5500 },
] as const;

export function clampCustomPoints(raw: unknown, fallback = 40): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(CUSTOM_POINTS_MAX, Math.max(CUSTOM_POINTS_MIN, Math.round(n)));
}

/** XP da fórmula antiga, usado só na migração de quem já tinha progresso. */
export function legacyLevelXp(score: number, streak: number, roundNumber: number): number {
  return Math.max(0, score || 0) + Math.max(0, streak || 0) * 40 + Math.max(0, (roundNumber || 1) - 1) * 25;
}

export interface DailyGain { date: string; score: number; xp: number }

/** Quanto de um ganho positivo entra hoje, respeitando os tetos diários. */
export function applyDailyCaps(gain: DailyGain, today: string, pts: number): { scoreGain: number; xpGain: number; next: DailyGain } {
  const cur: DailyGain = gain && gain.date === today
    ? { date: today, score: Math.max(0, gain.score || 0), xp: Math.max(0, gain.xp || 0) }
    : { date: today, score: 0, xp: 0 };
  const wanted = Number.isFinite(pts) ? Math.max(0, Math.round(pts)) : 0;
  const scoreGain = Math.min(wanted, Math.max(0, DAILY_SCORE_GAIN_CAP - cur.score));
  const xpGain = Math.min(scoreGain, Math.max(0, DAILY_LEVEL_XP_CAP - cur.xp));
  return { scoreGain, xpGain, next: { date: today, score: cur.score + scoreGain, xp: cur.xp + xpGain } };
}

export function coupleLevelFromXp(xp: number) {
  const total = Math.max(0, Math.floor(xp || 0));
  let idx = 0;
  COUPLE_LEVELS.forEach((l, i) => { if (total >= l.min) idx = i; });
  const next = COUPLE_LEVELS[idx + 1] ?? null;
  const progress = next ? Math.min(100, Math.round(((total - COUPLE_LEVELS[idx].min) / (next.min - COUPLE_LEVELS[idx].min)) * 100)) : 100;
  return { name: COUPLE_LEVELS[idx].name, xp: total, nextName: next?.name ?? null, missing: next ? next.min - total : 0, progress };
}
