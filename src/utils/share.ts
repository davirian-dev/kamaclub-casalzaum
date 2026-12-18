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
 * Web Share API quando existe; senão abre o WhatsApp com o texto pronto.
 * Retorna false se a pessoa cancelou o compartilhamento nativo.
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
    } catch {
      return false; // cancelou — não força o WhatsApp
    }
  }
  window.open(whatsappShareUrl(), '_blank', 'noopener,noreferrer');
  return true;
}

export async function copyShareLink(): Promise<boolean> {
  track('share_click');
  try {
    await navigator.clipboard.writeText(SHARE_URL);
    return true;
  } catch {
    return false;
  }
}
