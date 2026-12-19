// Biblioteca do push serverless (KamaClub).
//
// Estado: DESLIGADO por padrão. Só liga quando TODAS as variáveis abaixo
// existirem no ambiente da Vercel (nunca no repo, nunca no chat):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:...)
//   Armazenamento, um dos dois:
//     a) KV_REST_API_URL + KV_REST_API_TOKEN (Upstash via Marketplace; ou
//        UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN), ou
//     b) PUSH_STORE_URL + PUSH_STORE_SECRET + PUSH_STORE_CA — serviço
//        próprio na VPS do Davi (19/12/2026: o conector não provisiona
//        integração do Marketplace e a conta bateu no limite de stores
//        do Blob; a VPS já paga guarda as inscrições, TLS com CA própria
//        pinada aqui, segredo no header).
//   CRON_SECRET (protege o endpoint de envio)
// Sem isso, /api/push/config responde { enabled: false } e o app nem
// oferece push — nada fingido.
//
// Armazenamento: um hash no Redis, campo = sha256(endpoint), valor = JSON
// { endpoint, keys, time, timeZone, createdAt, lastSentDate }.
// É um identificador pseudônimo do navegador + horário/fuso. Nenhum dado
// do casal (nome, carta, progresso, VIP) entra aqui — e a política de
// privacidade precisa dizer isso antes de ligar (ver README).

import { createHash, timingSafeEqual } from 'node:crypto';
import https from 'node:https';

export const ALLOWED_ORIGINS = [
  'https://kamaclub-casalzaum.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
];

const HASH_KEY = 'kama:push:subs';
// Janela de envio: o agendador chama a cada ~15 min; 25 min de janela
// cobre atraso sem mandar lembrete fora de hora. Dedupe por dia local.
export const SEND_WINDOW_MINUTES = 25;

export function applyCors(req, res, methods) {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');
}

// Rate limit simples em memória (mesmo espírito do _restore-lib):
// segura abuso casual; não é muralha — a muralha é validação + segredo.
const buckets = new Map();
export function rateLimited(req, bucket, limitPerHour) {
  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || now - entry.start > 60 * 60 * 1000) {
    buckets.set(key, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > limitPerHour;
}

export function pushConfig() {
  const publicKey = process.env.VAPID_PUBLIC_KEY || '';
  const privateKey = process.env.VAPID_PRIVATE_KEY || '';
  const subject = process.env.VAPID_SUBJECT || '';
  const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  const storeUrl = process.env.PUSH_STORE_URL || '';
  const storeSecret = process.env.PUSH_STORE_SECRET || '';
  const storeCa = process.env.PUSH_STORE_CA || '';
  const hasStorage = Boolean((redisUrl && redisToken) || (storeUrl && storeSecret && storeCa));
  const enabled = Boolean(publicKey && privateKey && subject && hasStorage);
  return { enabled, publicKey, privateKey, subject, redisUrl, redisToken, storeUrl, storeSecret, storeCa };
}

export function cronSecretOk(req) {
  const secret = process.env.CRON_SECRET || '';
  if (!secret) return false;
  const header = String(req.headers.authorization || '');
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

// ---------------------------------------------------------------------------
// Validação da inscrição. Endpoint de push só pode ser dos serviços reais
// dos navegadores — sem isso, o endpoint viraria um canhão de SSRF/spam.
// ---------------------------------------------------------------------------

const PUSH_HOSTS = [
  'fcm.googleapis.com', // Chrome / Android
  'updates.push.services.mozilla.com', // Firefox
  // Apple: web.push.apple.com e subdomínios regionais *.push.apple.com
];

function isAllowedPushEndpoint(endpoint) {
  let url;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:') return false;
  if (PUSH_HOSTS.includes(url.hostname)) return true;
  return url.hostname === 'push.apple.com' || url.hostname.endsWith('.push.apple.com');
}

const BASE64URL = /^[A-Za-z0-9_-]+={0,2}$/;

export function validateSubscription(input) {
  if (!input || typeof input !== 'object') return null;
  const { subscription, time, timeZone } = input;
  if (!subscription || typeof subscription !== 'object') return null;
  const { endpoint, keys } = subscription;
  if (typeof endpoint !== 'string' || endpoint.length > 1024) return null;
  if (!isAllowedPushEndpoint(endpoint)) return null;
  if (!keys || typeof keys !== 'object') return null;
  const { p256dh, auth } = keys;
  // p256dh: ponto EC não comprimido (65 bytes ≈ 87 chars base64url);
  // auth: segredo de 16 bytes (≈ 22 chars). Faixas folgadas, formato rígido.
  if (typeof p256dh !== 'string' || !BASE64URL.test(p256dh) || p256dh.length < 80 || p256dh.length > 120) return null;
  if (typeof auth !== 'string' || !BASE64URL.test(auth) || auth.length < 16 || auth.length > 64) return null;
  if (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  let tz = typeof timeZone === 'string' && timeZone.length <= 64 ? timeZone : 'America/Sao_Paulo';
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
  } catch {
    tz = 'America/Sao_Paulo';
  }
  return { endpoint, keys: { p256dh, auth }, time, timeZone: tz };
}

export function subscriptionId(endpoint) {
  return createHash('sha256').update(endpoint).digest('hex');
}

// ---------------------------------------------------------------------------
// Horário local do assinante (fuso dele, não do servidor).
// ---------------------------------------------------------------------------

export function localParts(now, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type)?.value || '00';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

/** Devemos enviar agora pra esta inscrição? (janela + 1x por dia local) */
export function isDue(sub, now = new Date()) {
  const [h, m] = String(sub.time || '21:00').split(':').map(Number);
  const dueMinutes = h * 60 + m;
  const local = localParts(now, sub.timeZone || 'America/Sao_Paulo');
  if (sub.lastSentDate === local.date) return false;
  return local.minutes >= dueMinutes && local.minutes < dueMinutes + SEND_WINDOW_MINUTES;
}

// ---------------------------------------------------------------------------
// Armazenamento: Upstash Redis via REST (se configurado) OU serviço
// próprio na VPS (HTTPS com CA pinada + segredo). Mesma interface.
// ---------------------------------------------------------------------------

async function redis(config, command) {
  const response = await fetch(config.redisUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.redisToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  if (!response.ok) throw new Error(`Redis REST ${response.status}`);
  const data = await response.json();
  return data.result;
}

function useStore(config) {
  return !(config.redisUrl && config.redisToken) && Boolean(config.storeUrl);
}

/** Chama o push-store da VPS validando o certificado contra a CA pinada. */
function storeRequest(config, method, pathname, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathname, config.storeUrl);
    const payload = body ? JSON.stringify(body) : null;
    const req = https.request(
      {
        method,
        hostname: url.hostname,
        port: url.port || 443,
        path: url.pathname,
        ca: config.storeCa,
        // Sem servername: Node proíbe SNI com IP; a validação usa o
        // SAN de IP do certificado contra o host da URL.
        headers: {
          Authorization: `Bearer ${config.storeSecret}`,
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        },
        timeout: 10000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          let data = null;
          try { data = JSON.parse(Buffer.concat(chunks).toString()); } catch { /* vazio */ }
          resolve({ status: res.statusCode, data });
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('push-store timeout')));
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

export async function getSubscription(config, endpoint) {
  if (useStore(config)) {
    const { status, data } = await storeRequest(config, 'GET', `/subs/${subscriptionId(endpoint)}`);
    return status === 200 ? data : null;
  }
  const raw = await redis(config, ['HGET', HASH_KEY, subscriptionId(endpoint)]);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function saveSubscription(config, record) {
  const id = subscriptionId(record.endpoint);
  if (useStore(config)) {
    const { status } = await storeRequest(config, 'POST', '/subs', { id, record });
    if (status !== 200) throw new Error(`push-store ${status}`);
    return id;
  }
  await redis(config, ['HSET', HASH_KEY, id, JSON.stringify(record)]);
  return id;
}

export async function deleteSubscription(config, endpoint) {
  await deleteById(config, subscriptionId(endpoint));
}

export async function listSubscriptions(config) {
  if (useStore(config)) {
    const { status, data } = await storeRequest(config, 'GET', '/subs');
    if (status !== 200 || !Array.isArray(data?.subs)) throw new Error(`push-store ${status}`);
    return data.subs;
  }
  const flat = await redis(config, ['HGETALL', HASH_KEY]);
  const subs = [];
  if (Array.isArray(flat)) {
    for (let i = 0; i + 1 < flat.length; i += 2) {
      try {
        subs.push({ id: flat[i], ...JSON.parse(flat[i + 1]) });
      } catch {
        /* registro corrompido: ignora, limpeza manual se um dia importar */
      }
    }
  }
  return subs;
}

export async function markSent(config, sub, localDate) {
  if (useStore(config)) {
    const { status } = await storeRequest(config, 'POST', `/subs/${sub.id}/sent`, { date: localDate });
    if (status !== 200) throw new Error(`push-store ${status}`);
    return;
  }
  const { id, ...record } = sub;
  record.lastSentDate = localDate;
  await redis(config, ['HSET', HASH_KEY, id, JSON.stringify(record)]);
}

export async function deleteById(config, id) {
  if (useStore(config)) {
    const { status } = await storeRequest(config, 'DELETE', `/subs/${id}`);
    if (status !== 200) throw new Error(`push-store ${status}`);
    return;
  }
  await redis(config, ['HDEL', HASH_KEY, id]);
}
