import { MercadoPagoConfig, Preference } from 'mercadopago';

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

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(500).json({
      error: 'MP_ACCESS_TOKEN não configurado nas variáveis de ambiente da Vercel.'
    });
  }

  const { payer_email } = req.body || {};

  try {
    const client = new MercadoPagoConfig({
      accessToken,
      options: { timeout: 5000 }
    });

    const preference = new Preference(client);
    const baseUrl =
      origin && ALLOWED_ORIGINS.includes(origin)
        ? origin
        : 'https://kamaclub-casalzaum.vercel.app';
    const safeEmail =
      typeof payer_email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payer_email.trim())
        ? payer_email.trim()
        : 'membro@kamaclub.com.br';

    const preferenceData = {
      items: [
        {
          id: 'kamaclub-vip-vitalicio',
          title: 'Clube do Casalzão VIP — Acesso Vitalício',
          description:
            'Acesso completo a todas as posições (+18, Ménage, Swing, LGBTQIA+), jogos extremos, lugares e bloqueio por PIN.',
          quantity: 1,
          currency_id: 'BRL',
          unit_price: 29.9
        }
      ],
      payer: {
        email: safeEmail
      },
      external_reference: `kamaclub-vip-${Date.now()}`,
      back_urls: {
        success: `${baseUrl}/app?vip_status=success`,
        failure: `${baseUrl}/app?vip_status=failure`,
        pending: `${baseUrl}/app?vip_status=pending`
      },
      auto_return: 'approved',
      statement_descriptor: 'KAMACLUB VIP'
    };

    const response = await preference.create({ body: preferenceData });

    return res.status(200).json({
      success: true,
      preference_id: response.id,
      init_point: response.init_point,
      sandbox_init_point: response.sandbox_init_point
    });
  } catch (error) {
    console.error('Erro ao gerar preferência Mercado Pago:', error);
    return res.status(500).json({
      error: 'Falha ao conectar com a API do Mercado Pago.'
    });
  }
}
