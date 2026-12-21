// Funil agregado (Etapa 1): só o nome do evento vai para o dataLayer.
// Sem nome, sem valor pessoal, sem código de restauração, sem payment_id.
// O gtag carrega lazy (idle/interação) nas páginas; empurrar no dataLayer
// antes disso é seguro — o GTM/GA consome a fila quando carregar.
export type FunnelEvent =
  | 'vip_modal_open'
  | 'vip_checkout_click'
  | 'club_click'
  | 'share_click'
  | 'vip_restore_success'
  | 'vip_restore_fail'
  | 'vip_activated'
  // Cortesia do dono: evento próprio, fora de vip_activated/venda.
  | 'vip_courtesy_activated'
  | 'continue_click'
  | 'reminder_optin'
  | 'reminder_shown'
  | 'calendar_add'
  | 'daily_card_open'
  | 'daily_card_done'
  | 'pack_open'
  | 'pack_card'
  | 'pack_vip_click'
  | 'push_subscribed'
  | 'push_unsubscribed';

export function track(event: FunnelEvent): void {
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event });
  } catch {
    /* métrica nunca quebra o app */
  }
}
