// KamaClub — service worker mínimo e honesto.
//
// O que ele faz:
//  1) Cache do app shell com NETWORK-FIRST nas navegações: online, sempre
//     baixa a versão nova (nunca serve app velho); offline, abre a última
//     versão guardada em vez de tela de erro do navegador.
//  2) Assets com hash no nome (build do Vite) e /assets/*: cache-first /
//     stale-while-revalidate — são imutáveis, não envelhecem.
//  3) Recebe Web Push de verdade (evento `push`) QUANDO o servidor estiver
//     configurado (VAPID + armazenamento). Sem isso, este arquivo sozinho
//     NÃO cria notificação com o app fechado — ninguém deve prometer isso.
//  4) Bônus Android (PWA instalado): `periodicsync` pode mostrar o lembrete
//     se o Chrome acordar o SW dentro da janela do horário escolhido.
//     Cadência é do Chrome (≥12h, depende de uso) — bônus, nunca garantia.
//
// O que ele NUNCA faz: cachear /api/* (pagamento, push), cachear POST,
// ou guardar dado do casal. A única preferência guardada aqui é o horário
// do lembrete (sem nome, sem carta, sem progresso), e só se o usuário
// ligar o lembrete — ver mensagem 'kama-reminder-prefs' abaixo.
//
// Ao mudar este arquivo de forma incompatível, suba o número da versão:
// caches antigos são apagados no `activate`.

const VERSION = 'v4';
const SHELL_CACHE = `kama-shell-${VERSION}`;
const ASSET_CACHE = `kama-assets-${VERSION}`;
const PREFS_CACHE = 'kama-prefs-v1'; // sem versão: sobrevive a update do SW
const PREFS_URL = '/__kama_reminder_prefs__'; // nunca vai pra rede
const SHELL_URLS = ['/app', '/app.html', '/', '/manifest.json', '/media/icon-192.png', '/media/icon-512.png'];

// Precache individual (addAll é atômico: 1 falha derrubava tudo em
// silêncio) + assets do build descobertos no HTML do app e nos JS
// referenciados (chunks lazy do Vite). Sem isso, a 1ª visita não
// garantia abrir offline (N10): JS/CSS só entravam por runtime cache
// depois de pedidos com o SW já controlando a página.
async function precacheShellAndAssets() {
  const shell = await caches.open(SHELL_CACHE);
  const assets = await caches.open(ASSET_CACHE);
  await Promise.allSettled(SHELL_URLS.map((url) => shell.add(url)));
  const discovered = new Set();
  try {
    const html = await (await fetch('/app.html')).text();
    for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) discovered.add(m[1]);
  } catch { /* offline no install: runtime cache cobre depois */ }
  // Chunks lazy são referenciados dentro do JS, em profundidade
  // (entry -> App -> aba/modal -> catálogo de posições). BFS até
  // fechar o grafo: sem isso, chunk lazy de 2º nível não entrava no
  // precache e a aba quebrava na 1ª abertura offline (21/12/2026).
  const scanned = new Set();
  let frontier = [...discovered].filter((u) => u.endsWith('.js'));
  while (frontier.length) {
    const next = [];
    for (const url of frontier) {
      if (scanned.has(url)) continue;
      scanned.add(url);
      try {
        const js = await (await fetch(url)).text();
        for (const m of js.matchAll(/assets\/[A-Za-z0-9._-]+\.(?:js|css)/g)) {
          const found = '/' + m[0];
          if (!discovered.has(found)) {
            discovered.add(found);
            if (found.endsWith('.js')) next.push(found);
          }
        }
      } catch { /* segue sem esse chunk */ }
    }
    frontier = next;
  }
  await Promise.allSettled([...discovered].map((url) => assets.add(url)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheShellAndAssets().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== ASSET_CACHE && key !== PREFS_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isHashedAsset(url) {
  // Build do Vite: /assets/index-AbC123.js etc. + artes versionadas.
  return url.pathname.startsWith('/assets/');
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // API (Mercado Pago, push, media dinâmica de pagamento): rede sempre,
  // sem cache — resposta velha aqui é bug de dinheiro.
  if (sameOrigin && url.pathname.startsWith('/api/')) return;

  // Navegação (abrir o app / landing): network-first com fallback offline.
  if (request.mode === 'navigate') {
    // Cada rota guarda o SEU shell: landing não sobrescreve o /app
    // (antes qualquer navegação gravava em '/app' e offline o app
    // podia abrir a landing cacheada).
    const shellKey =
      url.pathname === '/' || url.pathname === '/index.html' ? '/' :
      url.pathname.endsWith('.html') ? url.pathname : '/app';
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && sameOrigin) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(shellKey, copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(SHELL_CACHE);
          return (
            (await cache.match(shellKey)) ||
            (await cache.match('/app')) ||
            new Response('Sem conexão. Abra o KamaClub quando a internet voltar.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
          );
        })
    );
    return;
  }

  if (!sameOrigin) return; // fontes/GTM: navegador cuida, sem cache nosso

  // Ícones e artes /media/* (8 posições) + áudio: cache-first.
  // Antes só icon-* cacheava: arte /media quebrava offline.
  if (url.pathname.startsWith('/media/') || url.pathname.startsWith('/audio/')) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            // 206 (range do áudio) não entra no cache; só resposta cheia.
            if (response.ok && response.status === 200) {
              const copy = response.clone();
              caches.open(ASSET_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
    return;
  }

  // Assets do build: stale-while-revalidate (rápido e nunca preso no velho,
  // porque nome com hash muda a cada build e a navegação é network-first).
  if (isHashedAsset(url)) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        const network = fetch(request)
          .then((response) => {
            if (response.ok) cache.put(request, response.clone());
            return response;
          })
          .catch(() => hit);
        return hit || network;
      })
    );
  }
  // Todo o resto: rede normal, sem interceptar.
});

// ---------------------------------------------------------------------------
// Preferência do lembrete (só horário + ligado/desligado), enviada pela
// página via postMessage. Fica num cache próprio porque SW não lê
// localStorage. Desligar o lembrete apaga a preferência daqui também.
// ---------------------------------------------------------------------------

async function saveReminderPrefs(prefs) {
  const cache = await caches.open(PREFS_CACHE);
  if (!prefs || prefs.enabled !== true) {
    await cache.delete(PREFS_URL);
    return;
  }
  const previous = await readReminderPrefs();
  const next = {
    enabled: true,
    time: /^\d{2}:\d{2}$/.test(prefs.time || '') ? prefs.time : '21:00',
    // Preserva o "já mostrou hoje" ao só trocar o horário.
    lastShownDate: previous?.lastShownDate || null,
  };
  await cache.put(
    PREFS_URL,
    new Response(JSON.stringify(next), {
      headers: { 'Content-Type': 'application/json' },
    })
  );
}

async function readReminderPrefs() {
  try {
    const cache = await caches.open(PREFS_CACHE);
    const hit = await cache.match(PREFS_URL);
    return hit ? await hit.json() : null;
  } catch {
    return null;
  }
}

self.addEventListener('message', (event) => {
  if (event.data?.type === 'kama-reminder-prefs') {
    event.waitUntil(saveReminderPrefs(event.data.prefs));
  }
  if (event.data?.type === 'kama-skip-waiting') {
    self.skipWaiting();
  }
  if (event.data?.type === 'kama-cache-resources' && Array.isArray(event.data.urls)) {
    // A página manda o que já carregou (JS/CSS/artes desta visita,
    // inclusive o que baixou antes do SW controlar) pra guardar.
    const urls = event.data.urls.filter(
      (u) => typeof u === 'string' &&
        (u.startsWith('/assets/') || u.startsWith('/media/') || u.startsWith('/audio/') || u === '/manifest.json')
    );
    event.waitUntil(
      caches.open(ASSET_CACHE).then((cache) =>
        Promise.allSettled(urls.map((url) => cache.add(url)))
      )
    );
  }
});

// ---------------------------------------------------------------------------
// Web Push real (só dispara se houver servidor configurado enviando).
// Payload esperado: JSON { title, body, url?, tag? } — sempre discreto,
// nada +18 no texto (aparece na tela bloqueada).
// Regra de ouro (exigência do iOS e do Chrome): todo push mostra uma
// notificação visível. Push silencioso faz o navegador revogar a permissão.
// ---------------------------------------------------------------------------

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : '' };
  }
  const title = typeof data.title === 'string' && data.title ? data.title : 'Nosso momento ♥';
  const options = {
    body:
      typeof data.body === 'string' && data.body
        ? data.body
        : 'A carta de hoje está esperando vocês.',
    icon: '/media/icon-192.png',
    badge: '/media/icon-192.png',
    tag: typeof data.tag === 'string' && data.tag ? data.tag : 'kamaclub-lembrete',
    renotify: false,
    data: { url: typeof data.url === 'string' && data.url.startsWith('/') ? data.url : '/app' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

// Assinatura trocou/expirou no navegador: avisa as páginas abertas pra
// re-assinar (só funciona com app aberto; com app fechado, o servidor
// descobre pelo erro 404/410 no envio e apaga a inscrição morta).
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          client.postMessage({ type: 'kama-push-subscription-change' });
        }
      })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = event.notification.data?.url || '/app';
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          if ('focus' in client) {
            client.navigate?.(target).catch(() => undefined);
            return client.focus();
          }
        }
        return self.clients.openWindow(target);
      })
  );
});

// ---------------------------------------------------------------------------
// Bônus sem servidor (Android, PWA instalado): Periodic Background Sync.
// O Chrome decide quando acordar (no mínimo ~12h entre acordadas, e só pra
// app instalado e usado com frequência). Se acordar dentro da janela
// [horário, horário+3h] e ainda não mostrou hoje, mostra o lembrete.
// Fora da janela não mostra nada — notificação de madrugada num app +18
// seria pior que nenhuma. Isto NÃO é garantia de aviso: o .ics e o
// banner ao abrir continuam sendo a base honesta.
// ---------------------------------------------------------------------------

function localDateKey(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function maybeShowPeriodicReminder() {
  const prefs = await readReminderPrefs();
  if (!prefs?.enabled) return;
  if (self.Notification?.permission !== 'granted') return;

  const now = new Date();
  const today = localDateKey(now);
  if (prefs.lastShownDate === today) return;

  const [h, m] = prefs.time.split(':').map(Number);
  const dueMinutes = h * 60 + m;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const WINDOW_MINUTES = 3 * 60;
  if (nowMinutes < dueMinutes || nowMinutes > dueMinutes + WINDOW_MINUTES) return;

  await self.registration.showNotification('Nosso momento ♥', {
    body: 'A carta de hoje está esperando vocês.',
    icon: '/media/icon-192.png',
    badge: '/media/icon-192.png',
    tag: 'kamaclub-lembrete',
    data: { url: '/app' },
  });

  const cache = await caches.open(PREFS_CACHE);
  await cache.put(
    PREFS_URL,
    new Response(JSON.stringify({ ...prefs, lastShownDate: today }), {
      headers: { 'Content-Type': 'application/json' },
    })
  );
}

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'kama-lembrete') {
    event.waitUntil(maybeShowPeriodicReminder());
  }
});
