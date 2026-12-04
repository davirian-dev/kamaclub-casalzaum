import { MercadoPagoConfig, Payment } from 'mercadopago';

const ALLOWED_ORIGINS = [
  'https://kamaclub-casalzaum.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000'
];

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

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

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(500).json({
      approved: false,
      error: 'MP_ACCESS_TOKEN não configurado nas variáveis de ambiente da Vercel.'
    });
  }

  try {
    const client = new MercadoPagoConfig({
      accessToken,
      options: { timeout: 5000 }
    });
    const payment = new Payment(client);
    const data = await payment.get({ id: rawPaymentId });

    const isValidReference = String(data.external_reference || '').startsWith('kamaclub-vip-');
    const isValidAmount =
      data.currency_id === 'BRL' && Number(data.transaction_amount) >= 29.9;
    const isApproved =
      data.status === 'approved' && isValidReference && isValidAmount;

    return res.status(200).json({
      approved: isApproved,
      status: data.status,
      payment_id: data.id
    });
  } catch (error) {
    console.error('Erro ao verificar pagamento Mercado Pago:', error);
    return res.status(500).json({
      approved: false,
      error: 'Falha ao verificar pagamento no Mercado Pago.'
    });
  }
}
