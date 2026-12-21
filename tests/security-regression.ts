// Regressão da auditoria de segurança 21/12/2026 (Tarefa C).
// Rodar: node_modules/.bin/rolldown tests/security-regression.ts --platform node --format esm --external web-push --file /tmp/kama-sec.mjs && node /tmp/kama-sec.mjs
import { sanitizeImportedExtraLocal, sanitizeIllustrationUrl } from '../src/utils/backupImport';
import { hashPin, verifyPin, isHashedPin } from '../src/utils/pin';
// @ts-expect-error módulo JS da API sem tipos
import { checkoutNonceMatches, checkoutReference, newCheckoutNonce, payerEmailMatches, isCourtesyCode, parseRestoreCode, issueRestoreCode } from '../api/mercadopago/_restore-lib.js';
// @ts-expect-error módulo JS da API sem tipos
import mediaHandler from '../api/media.js';
// @ts-expect-error módulo JS da API sem tipos
import sendDueHandler from '../api/push/send-due.js';

let pass = 0, fail = 0;
const ok = (cond: boolean, label: string, extra = '') => {
  if (cond) { pass++; console.log(`PASS ${label}`); }
  else { fail++; console.log(`FAIL ${label} ${extra}`); }
};

// 1) Backup forjado não escreve credencial/estado sensível
const forged = sanitizeImportedExtraLocal({
  kama_vip: true,
  kama_pin: '1234',
  kama_vip_code: 'KAMA-FALSO',
  kama_vip_source: 'pago',
  kama_checkout_nonce: 'x',
  kama_fetish_matches: ['a'],
  kama_scored_places: ['p1'],
  kama_done_ideas: 'não-objeto',
});
const keys = forged.map(([k]) => k);
ok(!keys.includes('kama_vip'), 'backup não liga kama_vip');
ok(!keys.includes('kama_pin'), 'backup não planta kama_pin');
ok(!keys.includes('kama_vip_code'), 'backup não troca kama_vip_code');
ok(keys.includes('kama_fetish_matches') && keys.includes('kama_scored_places'), 'backup legítimo extraLocal entra');
ok(!keys.includes('kama_done_ideas'), 'extraLocal não-objeto rejeitado');
ok(sanitizeImportedExtraLocal(null).length === 0, 'extraLocal null ok');

// 2) Imagem custom importada: sem URL externa (pixel) nem javascript:
ok(sanitizeIllustrationUrl('https://evil.example/pixel.gif').startsWith('/assets/'), 'img externa vira arte local');
ok(sanitizeIllustrationUrl('javascript:alert(1)').startsWith('/assets/'), 'img javascript: rejeitada');
ok(sanitizeIllustrationUrl('/assets/art/art-lotus.webp') === '/assets/art/art-lotus.webp', 'arte local preservada');
ok(sanitizeIllustrationUrl('data:image/png;base64,iVBORw0KGgo=').startsWith('data:image/png'), 'foto data-url preservada');

// 3) PIN com hash PBKDF2 + legado
const hashed = await hashPin('4321');
ok(isHashedPin(hashed) && !hashed.includes('4321'), 'PIN guardado como hash, sem o valor');
ok(await verifyPin(hashed, '4321'), 'PIN certo verifica');
ok(!(await verifyPin(hashed, '0000')), 'PIN errado rejeita');
ok(await verifyPin('4321', '4321'), 'PIN legado puro ainda verifica (migração)');
ok(!(await verifyPin(hashed, '')), 'PIN vazio rejeita');

// 4) Nonce de checkout: payment_id sozinho não prova compra
const nonce = newCheckoutNonce();
ok(/^[0-9a-f]{32}$/.test(nonce), 'nonce 128 bits hex');
ok(checkoutNonceMatches(checkoutReference(nonce), nonce), 'nonce certo confere');
ok(!checkoutNonceMatches(checkoutReference(nonce), newCheckoutNonce()), 'nonce errado rejeita');
ok(!checkoutNonceMatches('kamaclub-vip-1735689600000', nonce), 'referência antiga sem nonce rejeita');
ok(!checkoutNonceMatches(checkoutReference(nonce), ''), 'nonce ausente rejeita');

// 5) E-mail do pagador
ok(payerEmailMatches('Casal@Exemplo.com', ' casal@exemplo.com ') === true, 'e-mail do pagador confere');
ok(payerEmailMatches('casal@exemplo.com', 'outro@exemplo.com') === false, 'e-mail errado rejeita');
ok(payerEmailMatches('casal@exemplo.com', '') === false, 'e-mail ausente rejeita');
ok(payerEmailMatches('c***@exemplo.com', 'casal@exemplo.com') === 'unavailable', 'e-mail mascarado = unavailable');
ok(payerEmailMatches('', 'casal@exemplo.com') === 'unavailable', 'sem e-mail do MP = unavailable');

// 6) Códigos forjados/adulterados (lógica local, sem produção)
const fakeToken = 'token-de-teste-sem-valor-real';
const code = issueRestoreCode('12345678901', fakeToken);
ok(parseRestoreCode(code, fakeToken) === '12345678901', 'código pago legítimo valida');
const tampered = code.slice(0, -1) + (code.endsWith('0') ? '1' : '0');
ok(parseRestoreCode(tampered, fakeToken) === null, 'código adulterado rejeita');
ok(parseRestoreCode('KAMA-AAAA-AAAA-AAAA-AAAA-AAAA', fakeToken) === null, 'código inventado rejeita');
ok(isCourtesyCode('KAMA-DONO-AAAAAAAAAAAAAAAAAAAAAAAAAA', '') === false, 'cortesia sem env não existe');

// 7) /media não resolve pelo protótipo
function mockRes() {
  return {
    statusCode: 0, body: null as unknown, headers: {} as Record<string, string>,
    setHeader(k: string, v: string) { this.headers[k] = v; },
    status(c: number) { this.statusCode = c; return this; },
    json(o: unknown) { this.body = o; return this; },
    send(b: unknown) { this.body = b; return this; },
    end() { return this; },
  };
}
for (const name of ['__proto__', 'constructor', 'toString']) {
  const res = mockRes();
  mediaHandler({ method: 'GET', query: { name }, headers: {} }, res);
  ok(res.statusCode === 404, `media ${name} = 404`);
}

// 8) send-due sem CRON_SECRET = 401 (não 500 por lib ausente)
{
  const res = mockRes();
  await sendDueHandler({ method: 'GET', headers: {} }, res);
  ok(res.statusCode === 401, 'send-due sem segredo = 401', String(res.statusCode));
}

console.log(`\n${pass} pass / ${fail} fail`);
if (fail > 0) process.exit(1);
