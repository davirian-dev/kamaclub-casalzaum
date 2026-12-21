import crypto from 'node:crypto';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import { checkoutReference, newCheckoutNonce, rateLimited } from './_restore-lib.js';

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
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido. Utilize POST.' });
  }

  if (rateLimited(req, 'create-pix')) {
    return res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.' });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(500).json({ error: 'Checkout Pix indisponível agora. Tente novamente em instantes.' });
  }

  const { payer_email } = req.body || {};
  const safeEmail =
    typeof payer_email === 'string' && payer_email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payer_email.trim())
      ? payer_email.trim()
      : `vip.${Date.now()}@kamaclub.com.br`;

  try {
    const client = new MercadoPagoConfig({
      accessToken,
      options: { timeout: 8000 }
    });

    const payment = new Payment(client);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    const checkoutNonce = newCheckoutNonce();
    const response = await payment.create({
      body: {
        transaction_amount: 29.9,
        description: 'Clube do Casalzão VIP — Acesso Vitalício',
        payment_method_id: 'pix',
        external_reference: checkoutReference(checkoutNonce),
        date_of_expiration: expiresAt,
        payer: {
          email: safeEmail,
          first_name: 'Membro',
          last_name: 'KamaClub'
        }
      },
      requestOptions: {
        idempotencyKey: crypto.randomUUID()
      }
    });

    const txData = response.point_of_interaction?.transaction_data;
    if (!txData?.qr_code) {
      return res.status(502).json({
        error: 'O Mercado Pago não retornou o QR Code Pix. Tente novamente ou use o Checkout Cartão/Pix.'
      });
    }

    return res.status(200).json({
      success: true,
      payment_id: String(response.id),
      status: response.status,
      qr_code: txData.qr_code,
      qr_code_base64: txData.qr_code_base64 || null,
      ticket_url: txData.ticket_url || null,
      expires_at: expiresAt,
      checkout_nonce: checkoutNonce
    });
  } catch (error) {
    console.error('Erro ao gerar Pix Mercado Pago:', error);
    return res.status(500).json({
      error: 'Não foi possível gerar o Pix dinâmico agora. Tente novamente ou use o botão Checkout Mercado Pago.'
    });
  }
}
