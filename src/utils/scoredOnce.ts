// Ponto só na primeira vez que uma carta é concluída (anti-farm).
// Antes, concluir + Reiniciar pagava de novo pra sempre — e ponto vira
// coringa (100 pts = 1), então farm de clique era farm de moeda.
// O set de ids pontuados sobrevive a Reiniciar/reload; replay continua
// jogável, só não paga de novo.
const KEY = 'kama_scored_cards';

function load(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export function hasScored(id: string): boolean {
  return load().has(id);
}

/** Marca como pontuada. true = primeira vez (pode pagar); false = replay. */
export function claimScored(id: string): boolean {
  const set = load();
  if (set.has(id)) return false;
  set.add(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...set]));
  } catch {
    /* sem armazenamento (anônima cheia): vale nesta visita */
  }
  return true;
}
