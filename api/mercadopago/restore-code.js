// Restauração do VIP sem conta (Etapa 1).
// POST { action: 'issue', payment_id }  -> emite o código se o pagamento
//   estiver aprovado no Mercado Pago (quem comprou antes / perdeu o código
//   e tem o ID do pagamento no comprovante).
// POST { action: 'restore', code }      -> valida assinatura do código E
//   reconfirma o pagamento aprovado antes de liberar. O mesmo campo aceita
//   o código de cortesia do dono (KAMA-DONO-…, só o hash fica no servidor;
//   ver _restore-lib.js): libera VIP igual, marcado vip_source 'cortesia',
//   sem passar pelo Mercado Pago e sem contar como venda no funil.
// Erros sempre genéricos (não revelam se o código/pagamento existe, nem se
// há código de cortesia configurado). Falhas repetidas travam o IP com
// lockout progressivo (ver _restore-lib.js).
import {
  applyCors,
  decideIssueRestoreCode,
  fetchApprovedVipPayment,
  isCourtesyCode,
  issueRestoreCode,
  parseRestoreCode,
  payerEmailMatches,
  rateLimited,
  registerRestoreFailure,
  registerRestoreSuccess,
  restoreLocked
} from './_restore-lib.js';

const GENERIC_ERROR =
  'Não foi possível confirmar. Confira o código (ou o ID do pagamento) e tente de novo.';
const RATE_ERROR = 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método não permitido. Utilize POST.' });
  }
  if (rateLimited(req, 'restore-code') || restoreLocked(req)) {
    return res.status(429).json({ ok: false, error: RATE_ERROR });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const action = body?.action;

  // Cortesia não depende do Mercado Pago: valida antes de exigir o token.
  // Não devolve o código de volta (o aparelho não precisa guardar a chave
  // do dono em localStorage nem exibi-la no modal).
  if (action === 'restore' && isCourtesyCode(body?.code)) {
    registerRestoreSuccess(req);
    return res.status(200).json({ ok: true, vip_source: 'cortesia' });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    if (action === 'restore') registerRestoreFailure(req);
    return res.status(500).json({ ok: false, error: GENERIC_ERROR });
  }

  try {
    if (action === 'issue') {
      const paymentId = String(body?.payment_id || '').trim();
      if (!/^\d{4,20}$/.test(paymentId)) {
        registerRestoreFailure(req);
        return res.status(400).json({ ok: false, error: GENERIC_ERROR });
      }
      const { approved, payer_email } = await fetchApprovedVipPayment(paymentId, accessToken);
      // payment_id sozinho não emite código (ID sequencial sondável):
      // exige e-mail do pagador conferido. E-mail mascarado/ausente no
      // MP ('unavailable') também rejeita — fail-closed (24/12/2026).
      const emailProof = payerEmailMatches(payer_email, body?.payer_email);
      if (!decideIssueRestoreCode({ approved, emailProof })) {
        registerRestoreFailure(req);
        return res.status(400).json({ ok: false, error: GENERIC_ERROR });
      }
      registerRestoreSuccess(req);
      return res.status(200).json({
        ok: true,
        vip_source: 'pago',
        restore_code: issueRestoreCode(paymentId, accessToken)
      });
    }

    if (action === 'restore') {
      const paymentId = parseRestoreCode(body?.code, accessToken);
      if (!paymentId) {
        registerRestoreFailure(req);
        return res.status(400).json({ ok: false, error: GENERIC_ERROR });
      }
      const { approved } = await fetchApprovedVipPayment(paymentId, accessToken);
      if (!approved) {
        registerRestoreFailure(req);
        return res.status(400).json({ ok: false, error: GENERIC_ERROR });
      }
      registerRestoreSuccess(req);
      return res.status(200).json({
        ok: true,
        vip_source: 'pago',
        // Devolve o código canônico para o aparelho guardar a versão limpa.
        restore_code: issueRestoreCode(paymentId, accessToken)
      });
    }

    return res.status(400).json({ ok: false, error: GENERIC_ERROR });
  } catch (error) {
    console.error('Erro no restore-code:', error?.message || error);
    return res.status(500).json({ ok: false, error: GENERIC_ERROR });
  }
}
