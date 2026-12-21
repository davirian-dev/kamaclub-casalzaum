import { track } from './analytics';

// Compartilhar com o par: texto romântico e discreto, sem conteúdo
// explícito na prévia (quem recebe vê só um convite leve).
export const SHARE_URL = 'https://kamaclub-casalzaum.vercel.app/';
export const SHARE_TEXT =
  'Amor, achei um joguinho pra gente sair da rotina e se aproximar mais ♥ ' +
  'Desafios e cartas pra nós dois, no nosso ritmo. Dá uma olhada:';

export function whatsappShareUrl(): string {
  return `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${SHARE_URL}`)}`;
}

/**
 * Copia texto com fallback: Clipboard API (exige contexto seguro e nem
 * todo navegador tem — Firefox antigo, WebView, Samsung Internet velho)
 * e, se ela faltar/falhar, textarea temporário + execCommand('copy'),
 * que ainda funciona nesses navegadores a partir do toque do usuário.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* cai pro fallback abaixo */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Web Share API quando existe; senão abre o WhatsApp com o texto pronto.
 * Retorna false só se a pessoa cancelou o compartilhamento nativo
 * (AbortError) — erro de verdade (navegador sem suporte completo,
 * permissão) cai pro WhatsApp em vez de não fazer nada.
 */
export async function shareWithPartner(): Promise<boolean> {
  track('share_click');
  const nav = navigator as Navigator & {
    share?: (data: { title: string; text: string; url: string }) => Promise<void>;
  };
  if (typeof nav.share === 'function') {
    try {
      await nav.share({ title: 'KamaClub', text: SHARE_TEXT, url: SHARE_URL });
      return true;
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return false;
      /* segue pro fallback */
    }
  }
  window.open(whatsappShareUrl(), '_blank', 'noopener,noreferrer');
  return true;
}

export async function copyShareLink(): Promise<boolean> {
  track('share_click');
  return copyTextToClipboard(SHARE_URL);
}
