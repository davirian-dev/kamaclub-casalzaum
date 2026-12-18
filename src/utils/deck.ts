import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Baralho embaralhado sem repetir (shuffle bag) persistido neste aparelho:
// - não repete carta até esgotar o pool; ao reembaralhar, evita a última
// - sobrevive a reload e troca de aba (fila salva no localStorage)
// - "não curtimos" tira a carta do baralho até o próximo Reiniciar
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
    localStorage.removeItem(banKey(key));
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
  if (pool.length === 0) pool = poolIds; // baniu tudo: volta o pool inteiro
  if (pool.length === 0) return undefined;

  let queue = readJson<string[]>(bagKey(key), []).filter((id) => pool.includes(id));
  if (queue.length === 0) {
    writeJson(`${bagKey(key)}_seen`, []);
    queue = shuffle(pool);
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

export interface ShuffleDeck<T extends { id: string }> {
  current: T | undefined;
  /** cartas restantes neste ciclo (incluindo a atual) */
  remaining: number;
  total: number;
  /** avança pra próxima carta (sem repetir até esgotar) */
  next: () => void;
  /** tira a carta atual do baralho ("não curtimos") e avança */
  banCurrent: () => void;
  /** recomeça o baralho (volta inclusive as banidas) */
  reset: () => void;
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
    const id = draw(currentId);
    if (id) writeJson(`${bagKey(key)}_current`, id);
  }, [draw, currentId, key]);

  const banCurrent = useCallback(() => {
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

  return {
    current: currentId ? itemsById.get(currentId) : undefined,
    remaining,
    total: poolIds.length,
    next,
    banCurrent,
    reset,
  };
}
