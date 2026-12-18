import {
  applyCors,
  fetchApprovedVipPayment,
  issueRestoreCode,
  rateLimited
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

  if (rateLimited(req, 'verify-payment', 30)) {
    return res.status(429).json({
      approved: false,
      error: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.'
    });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(500).json({
      approved: false,
      error: 'MP_ACCESS_TOKEN não configurado nas variáveis de ambiente da Vercel.'
    });
  }

  try {
    const { approved, status, payment_id } = await fetchApprovedVipPayment(
      rawPaymentId,
      accessToken
    );

    return res.status(200).json({
      approved,
      status,
      payment_id,
      // Código de restauração nasce junto com a ativação: trocar de
      // aparelho depois não perde o VIP (guardar em segredo, é uma chave).
      ...(approved
        ? { restore_code: issueRestoreCode(rawPaymentId, accessToken) }
        : {})
    });
  } catch (error) {
    console.error('Erro ao verificar pagamento Mercado Pago:', error?.message || error);
    return res.status(500).json({
      approved: false,
      error: 'Falha ao verificar pagamento no Mercado Pago.'
    });
  }
}
