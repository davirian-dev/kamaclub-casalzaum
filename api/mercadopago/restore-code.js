// Restauração do VIP sem conta (Etapa 1).
// POST { action: 'issue', payment_id }  -> emite o código se o pagamento
//   estiver aprovado no Mercado Pago (quem comprou antes / perdeu o código
//   e tem o ID do pagamento no comprovante).
// POST { action: 'restore', code }      -> valida assinatura do código E
//   reconfirma o pagamento aprovado antes de liberar.
// Erros sempre genéricos (não revelam se o código/pagamento existe).
import {
  applyCors,
  fetchApprovedVipPayment,
  issueRestoreCode,
  parseRestoreCode,
  rateLimited
} from './_restore-lib.js';

const GENERIC_ERROR =
  'Não foi possível confirmar. Confira o código (ou o ID do pagamento) e tente de novo.';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método não permitido. Utilize POST.' });
  }
  if (rateLimited(req, 'restore-code')) {
    return res.status(429).json({
      ok: false,
      error: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.'
    });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(500).json({ ok: false, error: GENERIC_ERROR });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const action = body?.action;

  try {
    if (action === 'issue') {
      const paymentId = String(body?.payment_id || '').trim();
      if (!/^\d{4,20}$/.test(paymentId)) {
        return res.status(400).json({ ok: false, error: GENERIC_ERROR });
      }
      const { approved } = await fetchApprovedVipPayment(paymentId, accessToken);
      if (!approved) {
        return res.status(400).json({ ok: false, error: GENERIC_ERROR });
      }
      return res.status(200).json({
        ok: true,
        restore_code: issueRestoreCode(paymentId, accessToken)
      });
    }

    if (action === 'restore') {
      const paymentId = parseRestoreCode(body?.code, accessToken);
      if (!paymentId) {
        return res.status(400).json({ ok: false, error: GENERIC_ERROR });
      }
      const { approved } = await fetchApprovedVipPayment(paymentId, accessToken);
      if (!approved) {
        return res.status(400).json({ ok: false, error: GENERIC_ERROR });
      }
      return res.status(200).json({
        ok: true,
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
