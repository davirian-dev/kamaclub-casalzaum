// Testes do código de cortesia do dono + regressão da restauração paga.
// Rodar: node --test tests/courtesy-code.test.mjs
// O código abaixo é FIXTURE de teste (não é o código real do dono).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const TEST_CODE = 'KAMA-DONO-0123-4567-89AB-CDEF-GHJK-MNPQ-RS'; // 26 chars base32
const normalize = (s) =>
  s.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');

process.env.OWNER_COURTESY_CODE_HASH = createHash('sha256')
  .update(normalize(TEST_CODE))
  .digest('hex');
process.env.MP_ACCESS_TOKEN = 'test-token-nao-real';

const {
  isCourtesyCode,
  issueRestoreCode,
  parseRestoreCode,
  registerRestoreFailure,
  registerRestoreSuccess,
  restoreLocked
} = await import('../api/mercadopago/_restore-lib.js');
const { default: handler } = await import('../api/mercadopago/restore-code.js');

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
const req = (ip, body) => ({
  method: 'POST',
  headers: { 'x-forwarded-for': ip, origin: 'https://kamaclub-casalzaum.vercel.app' },
  socket: {},
  body
});

test('cortesia: código certo valida (com/sem hífen, caixa baixa)', () => {
  assert.equal(isCourtesyCode(TEST_CODE), true);
  assert.equal(isCourtesyCode(TEST_CODE.toLowerCase().replace(/-/g, ' ')), true);
});

test('cortesia: errado, curto, vazio e sem env rejeitam sem vazar', () => {
  assert.equal(isCourtesyCode('KAMA-DONO-0123-4567-89AB-CDEF-GHJK-MNPQ-RT'), false);
  assert.equal(isCourtesyCode('KAMA-DONO-0123'), false);
  assert.equal(isCourtesyCode(''), false);
  assert.equal(isCourtesyCode(null), false);
  assert.equal(isCourtesyCode(TEST_CODE, ''), false); // sem env: não existe
  assert.equal(isCourtesyCode(TEST_CODE, 'hash-invalido'), false);
});

test('handler: cortesia certa libera VIP marcado, sem devolver o código', async () => {
  const res = mockRes();
  await handler(req('10.0.0.1', { action: 'restore', code: TEST_CODE }), res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { ok: true, vip_source: 'cortesia' });
  assert.equal(JSON.stringify(res.body).includes('DONO'), false);
});

test('handler: cortesia errada e código pago inválido = mesmo erro genérico', async () => {
  const a = mockRes();
  await handler(req('10.0.0.2', { action: 'restore', code: 'KAMA-DONO-XXXX-XXXX-XXXX-XXXX-XXXX-XX' }), a);
  const b = mockRes();
  await handler(req('10.0.0.3', { action: 'restore', code: 'KAMA-XXXX-XXXX-XXXX' }), b);
  assert.equal(a.statusCode, 400);
  assert.deepEqual(a.body, b.body); // indistinguível: não vaza existência
  assert.equal(a.body.ok, false);
});

test('handler: força bruta trava o IP (lockout) mesmo com código certo depois', async () => {
  const ip = '10.0.0.4';
  for (let i = 0; i < 5; i++) {
    const res = mockRes();
    await handler(req(ip, { action: 'restore', code: `KAMA-DONO-ERRADO-${i}` }), res);
    assert.equal(res.statusCode, 400);
  }
  const locked = mockRes();
  await handler(req(ip, { action: 'restore', code: TEST_CODE }), locked);
  assert.equal(locked.statusCode, 429);
  // Outro IP não é afetado.
  const other = mockRes();
  await handler(req('10.0.0.5', { action: 'restore', code: TEST_CODE }), other);
  assert.equal(other.statusCode, 200);
});

test('lockout: sucesso limpa histórico; duração cresce a cada episódio', () => {
  const r = req('10.0.0.6', {});
  const t0 = 1_000_000;
  for (let i = 0; i < 4; i++) registerRestoreFailure(r, t0);
  assert.equal(restoreLocked(r, t0), false);
  registerRestoreSuccess(r);
  for (let i = 0; i < 4; i++) registerRestoreFailure(r, t0);
  assert.equal(restoreLocked(r, t0), false); // sucesso zerou a contagem
  registerRestoreFailure(r, t0); // 5ª falha: trava 60s
  assert.equal(restoreLocked(r, t0 + 59_000), true);
  assert.equal(restoreLocked(r, t0 + 61_000), false);
  for (let i = 0; i < 5; i++) registerRestoreFailure(r, t0 + 61_000);
  assert.equal(restoreLocked(r, t0 + 61_000 + 4 * 60_000), true); // 2º episódio: 5 min
  assert.equal(restoreLocked(r, t0 + 61_000 + 6 * 60_000), false);
});

test('pago: código de restauração assinado segue emitindo/validando', () => {
  const code = issueRestoreCode('12345678901', process.env.MP_ACCESS_TOKEN);
  assert.match(code, /^KAMA-/);
  assert.equal(parseRestoreCode(code, process.env.MP_ACCESS_TOKEN), '12345678901');
  // Cortesia não é aceita como código pago e vice-versa.
  assert.equal(parseRestoreCode(TEST_CODE, process.env.MP_ACCESS_TOKEN), null);
  assert.equal(isCourtesyCode(code), false);
  // Assinatura adulterada rejeita (meio da assinatura; o último char
  // base32 carrega bits de preenchimento e não serve p/ adulterar).
  const mid = code.length - 5;
  const tampered = code.slice(0, mid) + (code[mid] === '0' ? '1' : '0') + code.slice(mid + 1);
  assert.equal(parseRestoreCode(tampered, process.env.MP_ACCESS_TOKEN), null);
});

test('handler: sem código nenhum não libera (não-VIP sem vazamento)', async () => {
  for (const body of [{ action: 'restore' }, { action: 'restore', code: '' }, {}, { action: 'x' }]) {
    const res = mockRes();
    await handler(req(`10.0.1.${Math.floor(Math.random() * 200)}`, body), res);
    assert.notEqual(res.statusCode, 200);
    assert.equal(res.body.ok, false);
    assert.equal('restore_code' in res.body, false);
    assert.equal('vip_source' in res.body, false);
  }
});
