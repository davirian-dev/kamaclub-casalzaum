import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Baralho embaralhado sem repetir (shuffle bag) persistido neste aparelho:
// - não repete carta até esgotar o pool; ao reembaralhar, evita a última
// - sobrevive a reload e troca de aba (fila salva no localStorage)
// - "não curtimos" tira a carta do baralho de vez (Reiniciar não ressuscita)
// Tudo local, nada sai do celular.

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* sem armazenamento: vale nesta visita */
  }
}

const bagKey = (key: string) => `kama_bag_${key}`;
const banKey = (key: string) => `kama_ban_${key}`;

export function getBanned(key: string): string[] {
  return readJson<string[]>(banKey(key), []);
}
export function banId(key: string, id: string) {
  const banned = getBanned(key);
  if (!banned.includes(id)) writeJson(banKey(key), [...banned, id]);
  const queue = readJson<string[]>(bagKey(key), []).filter((q) => q !== id);
  writeJson(bagKey(key), queue);
}
export function clearBag(key: string) {
  try {
    localStorage.removeItem(bagKey(key));
    // Banidas NÃO voltam no Reiniciar: "não curtimos" é decisão do casal,
    // não estado de ciclo. Ressuscitar quebrava a confiança no botão.
    localStorage.removeItem(`${bagKey(key)}_seen`);
    localStorage.removeItem(`${bagKey(key)}_current`);
  } catch { /* ignore */ }
}

export function getSeen(key: string): string[] {
  return readJson<string[]>(`${bagKey(key)}_seen`, []);
}

/**
 * Sorteia um id do pool sem repetir até esgotar (persistido).
 * `order` opcional: chave de ordenação suave (ex.: nível) aplicada com
 * embaralhamento dentro de cada faixa, pra sessão aquecer aos poucos.
 */
export function drawFromBag(
  key: string,
  poolIds: string[],
  opts?: { order?: (id: string) => number; avoidId?: string }
): string | undefined {
  const banned = new Set(getBanned(key));
  let pool = poolIds.filter((id) => !banned.has(id));
  if (pool.length === 0) return undefined; // baniu tudo: baralho vazio, sem ressuscitar
  if (pool.length === 0) return undefined;

  let queue = readJson<string[]>(bagKey(key), []).filter((id) => pool.includes(id));
  const seenBefore = getSeen(key).filter((id) => pool.includes(id));
  // Pool mudou no meio do ciclo (nível subiu, busca alternou, carta
  // customizada entrou): as cartas novas entram no FIM da fila
  // (fresh-append), sem trazer de volta as já vistas. Sem isso, ao
  // esvaziar a fila o pool inteiro reembaralhava e repetia carta vista
  // antes de mostrar todas as novas (B5/N8).
  const known = new Set([...queue, ...seenBefore, ...banned]);
  const fresh = pool.filter((id) => !known.has(id));
  if (queue.length > 0 && fresh.length > 0) {
    queue = [...queue, ...shuffle(fresh)];
  }
  if (queue.length === 0) {
    // Fila vazia mas ainda há cartas nunca vistas neste ciclo (pool
    // cresceu depois): sorteia só entre as novas, sem resetar o seen.
    const unseen = pool.filter((id) => !seenBefore.includes(id));
    if (unseen.length > 0 && seenBefore.length > 0) {
      queue = shuffle(unseen);
    } else {
      writeJson(`${bagKey(key)}_seen`, []);
      queue = shuffle(pool);
    }
    if (opts?.order) {
      const jitter = new Map(queue.map((id) => [id, Math.random()]));
      queue.sort((a, b) => (opts.order!(a) + jitter.get(a)! * 0.9) - (opts.order!(b) + jitter.get(b)! * 0.9));
    }
    // não repete imediatamente a última carta do ciclo anterior
    if (queue.length > 1 && opts?.avoidId && queue[0] === opts.avoidId) {
      [queue[0], queue[1]] = [queue[1], queue[0]];
    }
  }
  const [next, ...rest] = queue;
  writeJson(bagKey(key), rest);
  const seen = getSeen(key);
  if (!seen.includes(next)) writeJson(`${bagKey(key)}_seen`, [...seen, next]);
  return next;
}

/**
 * Diário sem repetir (carta/posição do dia): o ciclo só fecha quando
 * TODAS as cartas do pool foram vistas. O reset antigo em `N-1`
 * encurtava o ciclo e repetia carta antes de esgotar (B1). Aqui o
 * `seen` guarda o ciclo inteiro; ao completar, a próxima escolha
 * evita só a última e o seen recomeça com a nova carta.
 */
export function pickDailyId(poolIds: string[], seenIds: string[], startIndex: number): string | undefined {
  if (poolIds.length === 0) return undefined;
  const seenInPool = seenIds.filter((id) => poolIds.includes(id));
  const cycleComplete = seenInPool.length >= poolIds.length;
  const avoid = cycleComplete ? seenInPool[seenInPool.length - 1] : null;
  const start = ((startIndex % poolIds.length) + poolIds.length) % poolIds.length;
  for (let step = 0; step < poolIds.length; step++) {
    const cand = poolIds[(start + step) % poolIds.length];
    if (cycleComplete ? cand !== avoid : !seenInPool.includes(cand)) return cand;
  }
  return poolIds[start];
}

export function nextDailySeen(poolIds: string[], seenIds: string[], pickedId: string): string[] {
  const seenInPool = seenIds.filter((id) => poolIds.includes(id));
  if (seenInPool.length >= poolIds.length) return [pickedId]; // ciclo novo
  return seenInPool.includes(pickedId) ? seenInPool : [...seenInPool, pickedId];
}

/** Restantes no bag (contando a carta atual já sorteada), p/ contador visível. */
export function bagRemaining(key: string, poolIds: string[]): number {
  const banned = new Set(getBanned(key));
  const pool = poolIds.filter((id) => !banned.has(id));
  const queue = readJson<string[]>(bagKey(key), []).filter((id) => pool.includes(id));
  const seen = getSeen(key).filter((id) => pool.includes(id));
  if (queue.length === 0 && seen.length === 0) return pool.length;
  return Math.min(pool.length, queue.length + 1);
}

export interface ShuffleDeck<T extends { id: string }> {
  current: T | undefined;
  /** cartas restantes neste ciclo (incluindo a atual) */
  remaining: number;
  total: number;
  /** avança pra próxima carta (sem repetir até esgotar) */
  next: () => void;
  /** tira a carta atual do baralho ("não curtimos") e avança */
  banCurrent: () => void;
  /** recomeça o ciclo (cartas banidas continuam fora) */
  reset: () => void;
  /** true logo após o baralho zerar e reembaralhar (aviso na tela) */
  cycleNotice: boolean;
}

/**
 * Deck React sobre o shuffle bag persistido. `key` identifica o baralho
 * (modo/sub-jogo/nível); trocar a key troca de baralho sem perder o anterior.
 */
export function useShuffleDeck<T extends { id: string }>(
  key: string,
  items: T[],
  opts?: { order?: (item: T) => number }
): ShuffleDeck<T> {
  const itemsById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const poolIds = useMemo(() => items.map((i) => i.id), [items]);
  const poolKey = poolIds.join(',');
  const orderRef = useRef(opts?.order);
  orderRef.current = opts?.order;

  const [currentId, setCurrentId] = useState<string | undefined>(undefined);
  const [remaining, setRemaining] = useState(0);
  const [cycleNotice, setCycleNotice] = useState(false);
  const stateRef = useRef<{ key: string; poolKey: string; currentId?: string }>({
    key: '',
    poolKey: '',
  });

  const draw = useCallback(
    (avoidId?: string) => {
      const id = drawFromBag(key, poolIds, {
        avoidId,
        order: orderRef.current
          ? (id) => {
              const item = itemsById.get(id);
              return item ? orderRef.current!(item) : 0;
            }
          : undefined,
      });
      setCurrentId(id);
      stateRef.current = { key, poolKey, currentId: id };
      setRemaining(readJson<string[]>(bagKey(key), []).length + (id ? 1 : 0));
      return id;
    },
    [key, poolIds, poolKey, itemsById]
  );

  // Entra no baralho (montagem ou troca de modo/nível): continua de onde
  // parou se a fila salva ainda vale; senão sorteia a próxima.
  useEffect(() => {
    if (stateRef.current.key === key && stateRef.current.poolKey === poolKey && stateRef.current.currentId) {
      return;
    }
    if (poolIds.length === 0) {
      setCurrentId(undefined);
      setRemaining(0);
      stateRef.current = { key, poolKey };
      return;
    }
    // Se já há uma carta "em jogo" salva pra este baralho, mantém ela
    // (reload no meio da rodada não troca a carta).
    const savedCurrent = readJson<string | null>(`${bagKey(key)}_current`, null);
    if (savedCurrent && poolIds.includes(savedCurrent) && !getBanned(key).includes(savedCurrent)) {
      // pool cresceu (nível subiu / carta customizada): as novas entram
      // no fim da fila, sem trazer de volta as já vistas neste ciclo
      let queue = readJson<string[]>(bagKey(key), []).filter((id) => poolIds.includes(id));
      const known = new Set([...queue, savedCurrent, ...getSeen(key), ...getBanned(key)]);
      const fresh = poolIds.filter((id) => !known.has(id));
      if (fresh.length > 0) {
        queue = [...queue, ...shuffle(fresh)];
        writeJson(bagKey(key), queue);
      }
      setCurrentId(savedCurrent);
      stateRef.current = { key, poolKey, currentId: savedCurrent };
      setRemaining(queue.length + 1);
      return;
    }
    const id = draw(stateRef.current.currentId);
    if (id) writeJson(`${bagKey(key)}_current`, id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, poolKey]);

  const next = useCallback(() => {
    // Era a última do ciclo: o próximo sorteio reembaralha — avisa na
    // tela em vez de loopar em silêncio (N12).
    setCycleNotice(remaining <= 1 && poolIds.length > 1);
    const id = draw(currentId);
    if (id) writeJson(`${bagKey(key)}_current`, id);
  }, [draw, currentId, key, remaining, poolIds.length]);

  const banCurrent = useCallback(() => {
    setCycleNotice(false);
    if (currentId) banId(key, currentId);
    const id = draw(currentId);
    if (id) writeJson(`${bagKey(key)}_current`, id);
  }, [draw, currentId, key]);

  const reset = useCallback(() => {
    clearBag(key);
    try {
      localStorage.removeItem(`${bagKey(key)}_current`);
    } catch { /* ignore */ }
    const id = draw(currentId);
    if (id) writeJson(`${bagKey(key)}_current`, id);
  }, [draw, currentId, key]);

  const bannedNow = getBanned(key);
  const totalSemBanidas = poolIds.filter((id) => !bannedNow.includes(id)).length;
  return {
    current: currentId ? itemsById.get(currentId) : undefined,
    remaining,
    // Contador fecha: banida sai do total (antes ciclo de 4 dizia "de 5")
    total: totalSemBanidas > 0 ? Math.max(totalSemBanidas, remaining) : 0,
    next,
    banCurrent,
    reset,
    cycleNotice,
  };
}
