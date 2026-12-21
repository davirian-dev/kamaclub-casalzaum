// Sanitização do backup importado (arquivo JSON de terceiros é entrada
// não confiável: pode vir compartilhado de outra pessoa).
//
// Regra de segurança: o import NUNCA escreve chave de credencial/estado
// sensível (kama_vip, kama_pin, kama_vip_code, kama_vip_source...).
// Antes, `extraLocal` aceitava qualquer chave `kama_*`: um backup
// forjado ligava o VIP, trocava o código de restauração guardado e
// plantava um PIN que trancava o dono fora do app. Agora só as chaves
// que o próprio export gera entram, e imagem custom só local/data-URL
// (URL externa viraria pixel de rastreio ao abrir a posição).

export const BACKUP_EXTRA_LOCAL_KEYS = [
  'kama_fetish_matches',
  'kama_place_meta',
  'kama_done_ideas',
  'kama_claimed_rewards',
  'kama_manual_conquistas',
  'kama_scored_places',
  'kama_scored_positions',
] as const;

const ALLOWED = new Set<string>(BACKUP_EXTRA_LOCAL_KEYS);

/** Filtra extraLocal do backup: só chaves do export, valores JSON simples. */
export function sanitizeImportedExtraLocal(
  extraLocal: unknown
): Array<[string, unknown]> {
  if (!extraLocal || typeof extraLocal !== 'object' || Array.isArray(extraLocal)) {
    return [];
  }
  const out: Array<[string, unknown]> = [];
  for (const [key, value] of Object.entries(extraLocal as Record<string, unknown>)) {
    if (!ALLOWED.has(key)) continue;
    // Valores do export são arrays/objetos de progresso; rejeita o resto.
    if (value === null || typeof value !== 'object') continue;
    out.push([key, value]);
  }
  return out;
}

const FALLBACK_ART = '/assets/art/art-lotus.webp';

/** Imagem de posição custom importada: só arte local ou foto data-URL. */
export function sanitizeIllustrationUrl(url: unknown): string {
  if (typeof url !== 'string') return FALLBACK_ART;
  if (url.startsWith('/assets/') || url.startsWith('/media/')) return url;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url)) {
    return url;
  }
  return FALLBACK_ART;
}

/** Posições custom do backup com illustrationUrl saneada. */
export function sanitizeImportedCustomPositions<T extends { illustrationUrl?: unknown }>(
  positions: T[]
): T[] {
  return positions.map((p) =>
    p && typeof p === 'object'
      ? { ...p, illustrationUrl: sanitizeIllustrationUrl(p.illustrationUrl) }
      : p
  );
}
