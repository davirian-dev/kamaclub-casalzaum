import { MercadoPagoConfig, Payment } from 'mercadopago';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido. Utilize GET.' });
  }

  const paymentId = req.query?.payment_id || req.query?.collection_id;
  if (!paymentId) {
    return res.status(400).json({ approved: false, error: 'payment_id ausente.' });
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
    const data = await payment.get({ id: String(paymentId) });

    return res.status(200).json({
      approved: data.status === 'approved',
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
