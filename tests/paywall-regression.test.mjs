// Regressão paywall KamaClub (matriz 24/12/2026): anti-replay de
// payment_id, emissão de código fail-closed, 404 de verdade.
// Sem rede: decisões puras + handlers nos caminhos que não chamam o
// Mercado Pago (método/formato). Compra real segue gate do Davi.
// Rodar: node --test tests/paywall-regression.test.mjs (ou npm test)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

process.env.MP_ACCESS_TOKEN = 'TEST-token-fixture-nao-real';

const {
  checkoutReference,
  decideIssueRestoreCode,
  decideVerifyPayment,
  newCheckoutNonce,
  payerEmailMatches
} = await import('../api/mercadopago/_restore-lib.js');
const { default: verifyHandler } = await import('../api/mercadopago/verify-payment.js');
const { default: restoreHandler } = await import('../api/mercadopago/restore-code.js');

function mockRes() {
  return {
    statusCode: null,
    body: null,
    headers: {},
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(obj) { this.body = obj; return this; },
    end() { return this; }
  };
}

test('verify: aprovado + nonce do aparelho libera', () => {
  const nonce = newCheckoutNonce();
  const d = decideVerifyPayment({
    approved: true,
    externalReference: checkoutReference(nonce),
    nonce
  });
  assert.deepEqual(d, { approved: true, proofRequired: false });
});

test('verify: replay — aprovado sem nonce NÃO libera (link vazado)', () => {
  const nonce = newCheckoutNonce();
  for (const presented of ['', undefined, null, newCheckoutNonce(), 'lixo']) {
    const d = decideVerifyPayment({
      approved: true,
      externalReference: checkoutReference(nonce),
      nonce: presented
    });
    assert.deepEqual(d, { approved: false, proofRequired: true });
  }
});

test('verify: referência antiga sem nonce não libera pelo retorno', () => {
  const d = decideVerifyPayment({
    approved: true,
    externalReference: 'kamaclub-vip-1735689600000',
    nonce: newCheckoutNonce()
  });
  assert.deepEqual(d, { approved: false, proofRequired: true });
});

test('verify: não aprovado nunca libera, com ou sem nonce', () => {
  const nonce = newCheckoutNonce();
  for (const approved of [false, undefined, 'approved']) {
    const d = decideVerifyPayment({
      approved,
      externalReference: checkoutReference(nonce),
      nonce
    });
    assert.equal(d.approved, false);
    assert.equal(d.proofRequired, false);
  }
});

test('issue: só emite com aprovado + e-mail conferido (fail-closed)', () => {
  assert.equal(decideIssueRestoreCode({ approved: true, emailProof: true }), true);
  assert.equal(decideIssueRestoreCode({ approved: true, emailProof: false }), false);
  // E-mail mascarado/ausente no MP não vira passe livre pro payment_id.
  assert.equal(decideIssueRestoreCode({ approved: true, emailProof: 'unavailable' }), false);
  assert.equal(decideIssueRestoreCode({ approved: false, emailProof: true }), false);
  assert.equal(payerEmailMatches('c***@exemplo.com', 'casal@exemplo.com'), 'unavailable');
});

test('handler verify: método errado 405, payment_id inválido 400', async () => {
  const post = mockRes();
  await verifyHandler(
    { method: 'POST', headers: {}, query: { payment_id: '123456789' }, socket: {} },
    post
  );
  assert.equal(post.statusCode, 405);

  for (const query of [{}, { payment_id: 'abc' }, { payment_id: '12' }, { payment_id: '1'.repeat(21) }]) {
    const res = mockRes();
    await verifyHandler({ method: 'GET', headers: {}, query, socket: {} }, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.approved, false);
    assert.equal('restore_code' in res.body, false);
  }
});

test('handler restore issue: payment_id inválido 400 genérico, sem código', async () => {
  const res = mockRes();
  await restoreHandler(
    {
      method: 'POST',
      headers: { 'x-forwarded-for': '10.9.0.1' },
      socket: {},
      body: { action: 'issue', payment_id: 'abc', payer_email: 'casal@exemplo.com' }
    },
    res
  );
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.ok, false);
  assert.equal('restore_code' in res.body, false);
});

test('404: vercel.json sem catch-all; só /app e /vip caem no app', () => {
  const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const sources = vercel.rewrites.map((r) => r.source);
  assert.ok(sources.includes('/app'));
  assert.ok(sources.includes('/vip'));
  assert.ok(!sources.some((s) => s.includes('.*')), `catch-all presente: ${sources}`);
  const notFound = readFileSync(new URL('../public/404.html', import.meta.url), 'utf8');
  assert.ok(notFound.includes('noindex'));
  assert.ok(notFound.includes('href="/app"'));
});

test('cliente: retorno trata proof_required orientando restauração', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("data?.status === 'proof_required'"));
  assert.ok(app.includes('restaure com seu código'));
});
