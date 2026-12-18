// Código de restauração VIP sem conta (Etapa 1 — dinheiro).
//
// Desenho de segurança:
// - O código é emitido SÓ pelo servidor, depois de reconfirmar no Mercado
//   Pago um pagamento aprovado do VIP (referência kamaclub-vip-*, BRL,
//   valor >= 29,90). Nada de código gerado no cliente.
// - Formato: KAMA-<payload>-<assinatura>, em base32 Crockford (sem I/L/O/U,
//   tolerante a erro de digitação). O payload é o payment_id em base32
//   (não aparece em claro); a assinatura são 12 bytes (96 bits) de
//   HMAC-SHA256 sobre o payment_id.
// - A chave do HMAC é derivada no servidor a partir do MP_ACCESS_TOKEN com
//   contexto próprio ('kamaclub-restore-v1'): o segredo nunca sai do
//   servidor e o código não revela nada sobre o token. Limite honesto: se
//   o token do Mercado Pago for rotacionado, códigos antigos deixam de
//   validar (restaurar pelo ID do pagamento/suporte continua possível).
// - Restaurar exige assinatura válida (comparação em tempo constante) E
//   reconfirmação do pagamento aprovado no Mercado Pago na hora.
// - O código é uma chave ao portador: quem tiver o código restaura o VIP.
//   Por isso a interface manda guardar em segredo, como uma senha.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { MercadoPagoConfig, Payment } from 'mercadopago';

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford, sem I L O U
const SIG_BYTES = 12; // 96 bits de assinatura
const CONTEXT = 'kamaclub-restore-v1';

export const ALLOWED_ORIGINS = [
  'https://kamaclub-casalzaum.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000'
];

export function applyCors(req, res, methods) {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  // Resposta com código de restauração nunca pode ficar em cache.
  res.setHeader('Cache-Control', 'no-store');
}

function base32EncodeBytes(buf) {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

function base32DecodeToBytes(text, expectedBytes) {
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (const ch of text) {
    const idx = ALPHABET.indexOf(ch);
    if (idx === -1) return null;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  if (bytes.length !== expectedBytes) return null;
  return Buffer.from(bytes);
}

// payment_id (dígitos) -> base32 do inteiro, sem zeros à esquerda.
function encodePaymentId(paymentId) {
  let n = BigInt(paymentId);
  if (n === 0n) return '0';
  let out = '';
  while (n > 0n) {
    out = ALPHABET[Number(n % 32n)] + out;
    n /= 32n;
  }
  return out;
}

function decodePaymentId(text) {
  let n = 0n;
  for (const ch of text) {
    const idx = ALPHABET.indexOf(ch);
    if (idx === -1) return null;
    n = n * 32n + BigInt(idx);
  }
  const digits = n.toString();
  return /^\d{4,20}$/.test(digits) ? digits : null;
}

function deriveKey(accessToken) {
  return createHmac('sha256', accessToken).update(CONTEXT).digest();
}

function signatureFor(paymentId, accessToken) {
  return createHmac('sha256', deriveKey(accessToken))
    .update(`${CONTEXT}:${paymentId}`)
    .digest()
    .subarray(0, SIG_BYTES);
}

function group4(text) {
  return text.replace(/(.{4})(?=.)/g, '$1-');
}

export function issueRestoreCode(paymentId, accessToken) {
  const id = String(paymentId).trim();
  if (!/^\d{4,20}$/.test(id)) return null;
  const payload = encodePaymentId(id);
  const sig = base32EncodeBytes(signatureFor(id, accessToken));
  return `KAMA-${group4(payload)}-${group4(sig)}`;
}

// Retorna o payment_id se formato + assinatura conferirem; senão null.
// Não confirma pagamento: quem chama reconfirma no Mercado Pago.
export function parseRestoreCode(rawCode, accessToken) {
  if (typeof rawCode !== 'string') return null;
  const normalized = rawCode
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
  if (!normalized.startsWith('KAMA')) return null;
  const body = normalized.slice(4);
  const sigChars = Math.ceil((SIG_BYTES * 8) / 5); // 20
  if (body.length <= sigChars || body.length > sigChars + 14) return null;
  const payload = body.slice(0, body.length - sigChars);
  const sigText = body.slice(body.length - sigChars);
  const paymentId = decodePaymentId(payload);
  if (!paymentId) return null;
  // Payload canônico: rejeita variações com zero à esquerda etc.
  if (encodePaymentId(paymentId) !== payload) return null;
  const given = base32DecodeToBytes(sigText, SIG_BYTES);
  if (!given) return null;
  const expected = signatureFor(paymentId, accessToken);
  if (given.length !== expected.length) return null;
  return timingSafeEqual(given, expected) ? paymentId : null;
}

// Reconfirma no Mercado Pago: aprovado + referência do VIP + BRL >= 29,90.
export async function fetchApprovedVipPayment(paymentId, accessToken) {
  const client = new MercadoPagoConfig({
    accessToken,
    options: { timeout: 5000 }
  });
  const payment = new Payment(client);
  const data = await payment.get({ id: String(paymentId) });
  const isValidReference = String(data.external_reference || '').startsWith('kamaclub-vip-');
  const isValidAmount =
    data.currency_id === 'BRL' && Number(data.transaction_amount) >= 29.9;
  const approved = data.status === 'approved' && isValidReference && isValidAmount;
  return { approved, status: data.status, payment_id: data.id };
}

// Rate-limit simples em memória por IP (instância serverless; best-effort,
// complementa a assinatura forte — não é a única barreira).
const buckets = new Map();
export function rateLimited(req, bucketName, limit = 10, windowMs = 10 * 60 * 1000) {
  const ip =
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';
  const key = `${bucketName}:${ip}`;
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || now - entry.start >= windowMs) {
    buckets.set(key, { start: now, count: 1 });
    if (buckets.size > 5000) buckets.clear();
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}
