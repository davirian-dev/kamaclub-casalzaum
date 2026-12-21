// Push do KamaClub — camada do aparelho (sem conta, sem login).
//
// Três degraus, do mais honesto pro mais forte:
//  1) Service worker (public/sw.js): depois da 1ª visita online, o app
//     abre offline com a última versão (shell+assets precacheados);
//     navegação network-first (nunca serve versão velha online).
//  2) Bônus Android instalado: Periodic Background Sync pode mostrar o
//     lembrete com o app fechado SE o Chrome acordar o SW na janela do
//     horário. Sem garantia — a cópia da UI não pode prometer.
//  3) Web Push de verdade: só existe se o servidor estiver configurado
//     (GET /api/push/config devolve a chave pública VAPID; sem ela,
//     `subscribeToPush` devolve 'not-configured' e nada é fingido).
//
// Notification Triggers (showTrigger/TimestampTrigger) NÃO é usado:
// o Chrome encerrou o desenvolvimento e nunca lançou a API.

export type PushSupport =
  | 'supported' // dá pra assinar push neste aparelho/navegador
  | 'needs-install' // iPhone/iPad: só dentro do app adicionado à tela inicial
  | 'unsupported';

export type SubscribeResult =
  | 'subscribed'
  | 'not-configured' // servidor sem VAPID/armazenamento: push desligado
  | 'denied'
  | 'needs-install'
  | 'unsupported'
  | 'error';

let registrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;

/** Registra o SW uma única vez. Falha em silêncio: app funciona sem ele. */
export function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return Promise.resolve(null);
  if (!registrationPromise) {
    registrationPromise = navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then(async (registration) => {
        // Guarda no SW o que esta visita já baixou (chunks/artes de
        // antes do SW controlar a página) pra abrir offline depois.
        const sendResources = () => {
          try {
            const urls = performance
              .getEntriesByType('resource')
              .map((e) => new URL(e.name))
              .filter((u) => u.origin === location.origin)
              .map((u) => u.pathname);
            const target = registration.active || navigator.serviceWorker.controller;
            target?.postMessage({ type: 'kama-cache-resources', urls: [...new Set(urls)] });
          } catch { /* sem cache de recursos: runtime cache cobre */ }
        };
        await navigator.serviceWorker.ready.catch(() => undefined);
        sendResources();
        window.setTimeout(sendResources, 4000);
        return registration;
      })
      .catch(() => null);
  }
  return registrationPromise;
}

function isIosLike(): boolean {
  const ua = navigator.userAgent || '';
  return (
    /iPhone|iPad|iPod/.test(ua) ||
    // iPad moderno se apresenta como Mac com toque.
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function isStandalone(): boolean {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

export function getPushSupport(): PushSupport {
  if ('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window) {
    return 'supported';
  }
  // iOS 16.4+: Push/Notification só existem dentro do web app instalado.
  // Na aba do Safari as APIs nem aparecem — o caminho é "Adicionar à
  // Tela de Início" e abrir pelo ícone.
  if (isIosLike() && !isStandalone()) return 'needs-install';
  return 'unsupported';
}

/** Notificação local pelo SW (o construtor `new Notification()` é proibido
 *  no Chrome Android e falha em silêncio dentro de try/catch). */
export async function showLocalReminder(): Promise<boolean> {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  const registration = await registerServiceWorker();
  if (registration) {
    try {
      await registration.showNotification('Nosso momento ♥', {
        body: 'A carta de hoje está esperando vocês.',
        icon: '/media/icon-192.png',
        badge: '/media/icon-192.png',
        tag: 'kamaclub-lembrete',
        data: { url: '/app' },
      });
      return true;
    } catch {
      /* cai pro construtor abaixo (desktop) */
    }
  }
  try {
    new Notification('Nosso momento ♥', {
      body: 'A carta de hoje está esperando vocês.',
      tag: 'kamaclub-lembrete',
    });
    return true;
  } catch {
    return false;
  }
}

/** Manda a preferência do lembrete pro SW (ele não lê localStorage).
 *  Só horário + ligado/desligado; desligar apaga lá também. */
export async function syncReminderPrefsToSw(enabled: boolean, time: string): Promise<void> {
  const registration = await registerServiceWorker();
  const target = registration?.active || registration?.waiting || registration?.installing;
  target?.postMessage({
    type: 'kama-reminder-prefs',
    prefs: enabled ? { enabled: true, time } : { enabled: false },
  });
}

/** Bônus Android: pede pro Chrome acordar o SW de tempos em tempos.
 *  Só funciona com PWA instalado e usado; em qualquer outro caso o
 *  navegador recusa e a gente segue sem prometer nada. */
export async function tryRegisterPeriodicSync(): Promise<boolean> {
  const registration = (await registerServiceWorker()) as
    | (ServiceWorkerRegistration & {
        periodicSync?: { register: (tag: string, opts: { minInterval: number }) => Promise<void> };
      })
    | null;
  if (!registration?.periodicSync) return false;
  try {
    const status = await navigator.permissions.query({
      name: 'periodic-background-sync' as PermissionName,
    });
    if (status.state !== 'granted') return false;
    await registration.periodicSync.register('kama-lembrete', {
      minInterval: 12 * 60 * 60 * 1000, // piso do Chrome; ele decide o resto
    });
    return true;
  } catch {
    return false;
  }
}

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const normalized = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(normalized);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

interface PushConfig {
  enabled: boolean;
  publicKey?: string;
}

async function fetchPushConfig(): Promise<PushConfig> {
  try {
    const response = await fetch('/api/push/config', { headers: { Accept: 'application/json' } });
    if (!response.ok) return { enabled: false };
    const data = (await response.json()) as PushConfig;
    return data?.enabled && data.publicKey ? data : { enabled: false };
  } catch {
    return { enabled: false };
  }
}

/** O servidor já tem push ligado? (pra UI só oferecer o que existe) */
export async function isPushConfigured(): Promise<boolean> {
  if (getPushSupport() !== 'supported') return false;
  return (await fetchPushConfig()).enabled;
}

/**
 * Assina o push neste aparelho e registra a inscrição no servidor.
 * Sem conta: a inscrição é um endereço anônimo do navegador + horário +
 * fuso. Nada do casal (nome, carta, progresso) sai do aparelho.
 * Chamar SÓ a partir de toque do usuário e depois do gate +18 —
 * no iOS a permissão exige gesto, e push +18 sem gate é problema.
 */
export async function subscribeToPush(time: string): Promise<SubscribeResult> {
  const support = getPushSupport();
  if (support === 'needs-install') return 'needs-install';
  if (support !== 'supported') return 'unsupported';

  const config = await fetchPushConfig();
  if (!config.enabled || !config.publicKey) return 'not-configured';

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return 'denied';

    const registration = await registerServiceWorker();
    if (!registration) return 'error';
    await navigator.serviceWorker.ready;

    const subscription =
      (await registration.pushManager.getSubscription()) ||
      (await registration.pushManager.subscribe({
        userVisibleOnly: true, // obrigatório: todo push mostra notificação
        applicationServerKey: urlBase64ToUint8Array(config.publicKey) as BufferSource,
      }));

    const response = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: subscription.toJSON(),
        time,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo',
      }),
    });
    if (!response.ok) return 'error';
    try {
      localStorage.setItem('kama_push_subscribed', 'true');
    } catch {
      /* vale nesta visita */
    }
    return 'subscribed';
  } catch {
    return 'error';
  }
}

/** Atualiza horário/fuso da inscrição existente (troca de horário no card). */
export async function updatePushSchedule(time: string): Promise<void> {
  try {
    if (localStorage.getItem('kama_push_subscribed') !== 'true') return;
  } catch {
    return;
  }
  // Reusa o subscribe: o servidor grava por cima da mesma inscrição.
  await subscribeToPush(time);
}

/** Desliga de verdade: apaga no servidor E cancela no navegador. */
export async function unsubscribeFromPush(): Promise<void> {
  try {
    localStorage.removeItem('kama_push_subscribed');
  } catch {
    /* idem */
  }
  const registration = await registerServiceWorker();
  const subscription = await registration?.pushManager.getSubscription().catch(() => null);
  if (!subscription) return;
  try {
    await fetch('/api/push/subscribe', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    });
  } catch {
    /* servidor limpa inscrição morta no próximo envio (404/410) */
  }
  await subscription.unsubscribe().catch(() => false);
}
