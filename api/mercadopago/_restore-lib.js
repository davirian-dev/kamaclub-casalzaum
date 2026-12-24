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
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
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
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Kama-Checkout-Nonce');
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
  const normalized = normalizeCode(rawCode);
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
  // Assinatura canônica: 20 chars base32 = 100 bits pra 96 de assinatura;
  // sem isto, variar os bits de padding do último char gerava códigos
  // "diferentes" que validavam igual (maleabilidade).
  if (base32EncodeBytes(given) !== sigText) return null;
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
  return {
    approved,
    status: data.status,
    payment_id: data.id,
    // Só pro servidor decidir emissão de código; nunca ecoar na resposta.
    external_reference: String(data.external_reference || ''),
    payer_email: String(data.payer?.email || '')
  };
}

// ---------------------------------------------------------------------------
// Código de cortesia do dono (VIP sem pagamento, ex.: aparelho do Davi).
//
// - Formato: KAMA-DONO-<128 bits aleatórios em base32 Crockford, 26 chars>.
// - O servidor guarda SÓ o SHA-256 (hex) da forma normalizada, na variável
//   sensível OWNER_COURTESY_CODE_HASH da Vercel. O código em claro nunca
//   entra em repo, log ou resposta — quem tem o código é o dono, fora daqui.
// - Validação: normaliza igual ao código pago (maiúsculas, sem hífen/espaço,
//   O->0, I/L->1), hasheia e compara em tempo constante. O hash é calculado
//   para QUALQUER código tentado, então o tempo de resposta não revela se
//   existe código de cortesia configurado; erro é sempre o genérico.
// - Sem a env configurada, cortesia simplesmente não existe (sempre falso).
// - Rotação: gerar código novo, trocar o hash na Vercel e redeployar; o
//   código antigo morre na hora (aparelhos já liberados seguem VIP local).
// ---------------------------------------------------------------------------

export function normalizeCode(rawCode) {
  if (typeof rawCode !== 'string') return '';
  return rawCode
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
}

export function isCourtesyCode(rawCode, hashHex = process.env.OWNER_COURTESY_CODE_HASH) {
  const stripped =
    typeof rawCode === 'string' ? rawCode.toUpperCase().replace(/[\s-]/g, '') : '';
  const normalized = normalizeCode(rawCode);
  // Hash sempre calculado (mesmo sem env / formato estranho): sem oráculo
  // de tempo sobre existência ou formato do código de cortesia. O hash é
  // da forma normalizada (O->0 etc., inclusive no prefixo DONO).
  const given = createHash('sha256').update(normalized).digest();
  if (!hashHex || !/^[0-9a-fA-F]{64}$/.test(String(hashHex).trim())) return false;
  if (!stripped.startsWith('KAMADONO') || stripped.length !== 8 + 26) return false;
  const expected = Buffer.from(String(hashHex).trim(), 'hex');
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// Lockout progressivo por IP nas FALHAS de restauração (protege cortesia e
// código pago igual, sem distinguir os dois na resposta).
// Limite honesto: estado em memória da instância serverless (best-effort,
// como o rateLimited abaixo) — instâncias paralelas têm contadores próprios
// e um restart zera. O push-store da VPS é só de inscrições de push (API
// /subs), não um KV genérico, então não serve de store aqui sem mudar o
// serviço. A barreira real é a entropia: 128 bits não se força nem sem
// lockout; o lockout só corta abuso/ruído e protege o endpoint do MP.
const LOCKOUT_THRESHOLD = 5; // falhas seguidas até travar
const LOCKOUT_DURATIONS_MS = [60_000, 5 * 60_000, 15 * 60_000, 60 * 60_000];
const restoreFailures = new Map();

function clientIp(req) {
  return (
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown'
  );
}

/** true se o IP está em lockout agora (responder 429 genérico). */
export function restoreLocked(req, now = Date.now()) {
  const entry = restoreFailures.get(clientIp(req));
  return Boolean(entry && entry.lockUntil > now);
}

/** Registra uma falha; ao atingir o limite, trava com duração crescente. */
export function registerRestoreFailure(req, now = Date.now()) {
  const ip = clientIp(req);
  let entry = restoreFailures.get(ip);
  if (!entry) {
    entry = { failures: 0, level: 0, lockUntil: 0, lastAt: now };
    restoreFailures.set(ip, entry);
    if (restoreFailures.size > 5000) restoreFailures.clear();
  }
  entry.lastAt = now;
  entry.failures += 1;
  if (entry.failures >= LOCKOUT_THRESHOLD) {
    const idx = Math.min(entry.level, LOCKOUT_DURATIONS_MS.length - 1);
    entry.lockUntil = now + LOCKOUT_DURATIONS_MS[idx];
    entry.level += 1;
    entry.failures = 0;
  }
  return entry.lockUntil > now;
}

/** Sucesso limpa o histórico do IP (dono não fica punido por erro de digitação). */
export function registerRestoreSuccess(req) {
  restoreFailures.delete(clientIp(req));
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

// ---------------------------------------------------------------------------
// Nonce de checkout: prova de quem iniciou a compra.
//
// O payment_id sozinho NÃO pode emitir código de restauração: IDs do
// Mercado Pago são sequenciais e quem compra uma vez conhece um ID válido
// pra sondar vizinhos. O checkout gera um nonce aleatório (128 bits) que
// viaja no external_reference do pagamento e fica guardado no aparelho
// que iniciou a compra; só quem apresenta o nonce recebe o código no
// retorno. Pagamentos antigos (referência com timestamp) não têm nonce:
// o retorno libera o VIP local, e o código sai pelo caminho
// payment_id + e-mail do pagador no modal.
// ---------------------------------------------------------------------------

export function newCheckoutNonce() {
  return randomBytes(16).toString('hex');
}

export function checkoutReference(nonce) {
  return `kamaclub-vip-${nonce}`;
}

/** true se o nonce apresentado confere com o do external_reference. */
export function checkoutNonceMatches(externalReference, presentedNonce) {
  const match = /^kamaclub-vip-([0-9a-f]{32})$/.exec(String(externalReference || ''));
  if (!match || typeof presentedNonce !== 'string') return false;
  const expected = Buffer.from(match[1]);
  const given = Buffer.from(presentedNonce.trim().toLowerCase());
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Prova do pagador pra emitir código a partir do payment_id: o e-mail
 * usado no checkout precisa conferir com o payer do pagamento.
 * Se o Mercado Pago não devolver e-mail utilizável (ausente/mascarado),
 * retorna 'unavailable' e quem chama REJEITA (fail-closed, 24/12/2026):
 * payment_id sozinho nunca emite código. Quem comprou e perdeu o código
 * sem e-mail conferível restaura pelo código guardado ou pelo suporte.
 */
export function payerEmailMatches(payerEmail, presentedEmail) {
  const payer = String(payerEmail || '').trim().toLowerCase();
  if (!payer || payer.includes('*') || !payer.includes('@')) return 'unavailable';
  const presented = String(presentedEmail || '').trim().toLowerCase();
  if (!presented) return false;
  const a = Buffer.from(payer);
  const b = Buffer.from(presented);
  return a.length === b.length && timingSafeEqual(a, b);
}

// ---------------------------------------------------------------------------
// Decisões puras do paywall (testáveis sem rede, 24/12/2026 — matriz).
//
// Anti-replay: payment_id aprovado NÃO libera nada sozinho. IDs do Mercado
// Pago são sequenciais e o link de retorno pode ser compartilhado/vazado;
// quem libera é a prova de quem iniciou o checkout (nonce) ou, na emissão
// de código pelo modal, o e-mail do pagador conferido. Sem banco novo: a
// prova é o nonce de 128 bits que já viaja no external_reference.
// Limite honesto: o conteúdo VIP segue no bundle do cliente (paywall
// cosmético consciente até decisão de backend do Davi) — isto fecha o
// replay pela API, não transforma o cliente em cofre.
// ---------------------------------------------------------------------------

/**
 * Retorno do checkout: só aprova com nonce do aparelho que comprou.
 * Pagamento aprovado sem prova = proofRequired (cliente orienta restaurar
 * com código ou ID + e-mail no modal); não aprovado = pending/genérico.
 */
export function decideVerifyPayment({ approved, externalReference, nonce }) {
  if (approved !== true) return { approved: false, proofRequired: false };
  if (checkoutNonceMatches(externalReference, nonce)) {
    return { approved: true, proofRequired: false };
  }
  return { approved: false, proofRequired: true };
}

/**
 * Emissão de código a partir do payment_id: exige pagamento aprovado E
 * e-mail do pagador conferido (true). 'unavailable' (mascarado/ausente)
 * rejeita igual a e-mail errado — fail-closed.
 */
export function decideIssueRestoreCode({ approved, emailProof }) {
  return approved === true && emailProof === true;
}
