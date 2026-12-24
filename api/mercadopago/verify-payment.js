// Retorno do checkout Mercado Pago (anti-replay, 24/12/2026).
// payment_id aprovado sozinho NÃO libera VIP nem código: IDs são
// sequenciais e o link de retorno pode vazar/ser compartilhado. Só libera
// quem apresenta o nonce guardado no aparelho que iniciou a compra
// (header x-kama-checkout-nonce, conferido contra o external_reference).
// Aprovado sem prova: approved=false + status 'proof_required' — o cliente
// orienta restaurar com código ou ID + e-mail do pagador no modal VIP.
// Sondagem de payment_id alheio conta pro lockout progressivo do restore.
import {
  applyCors,
  decideVerifyPayment,
  fetchApprovedVipPayment,
  issueRestoreCode,
  rateLimited,
  registerRestoreFailure,
  registerRestoreSuccess,
  restoreLocked
} from './_restore-lib.js';

export default async function handler(req, res) {
  applyCors(req, res, 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido. Utilize GET.' });
  }

  const rawPaymentId = String(req.query?.payment_id || req.query?.collection_id || '').trim();
  if (!/^\d{4,20}$/.test(rawPaymentId)) {
    return res.status(400).json({ approved: false, error: 'payment_id inválido ou ausente.' });
  }

  if (rateLimited(req, 'verify-payment', 30) || restoreLocked(req)) {
    return res.status(429).json({
      approved: false,
      error: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.'
    });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(500).json({
      approved: false,
      error: 'Não foi possível confirmar o pagamento agora.'
    });
  }

  try {
    const payment = await fetchApprovedVipPayment(rawPaymentId, accessToken);
    const decision = decideVerifyPayment({
      approved: payment.approved,
      externalReference: payment.external_reference,
      nonce: req.headers['x-kama-checkout-nonce']
    });

    if (decision.approved) {
      registerRestoreSuccess(req);
      return res.status(200).json({
        approved: true,
        status: payment.status,
        payment_id: payment.payment_id,
        restore_code: issueRestoreCode(rawPaymentId, accessToken)
      });
    }

    if (decision.proofRequired) {
      // Pagamento existe e está aprovado, mas este aparelho não provou
      // que comprou: não libera, não emite código, conta pro lockout.
      registerRestoreFailure(req);
      return res.status(200).json({
        approved: false,
        status: 'proof_required',
        payment_id: payment.payment_id
      });
    }

    return res.status(200).json({
      approved: false,
      status: payment.status,
      payment_id: payment.payment_id
    });
  } catch (error) {
    console.error('Erro ao verificar pagamento Mercado Pago:', error?.message || error);
    return res.status(500).json({
      approved: false,
      error: 'Falha ao verificar pagamento no Mercado Pago.'
    });
  }
}
