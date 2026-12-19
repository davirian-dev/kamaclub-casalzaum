// POST   /api/push/subscribe — registra/atualiza a inscrição deste aparelho.
// DELETE /api/push/subscribe — apaga a inscrição (desligar o lembrete).
//
// Sem conta: o corpo é { subscription, time, timeZone } e nada mais.
// Quem tiver o endpoint pode apagar a própria inscrição — é o desenho
// padrão do Web Push (endpoint é um segredo ao portador, como o código
// de restauração do VIP). Não existe endpoint de broadcast: envio só
// pelo cron protegido, 1x por dia, no horário que o próprio usuário pediu.

import {
  applyCors,
  pushConfig,
  rateLimited,
  validateSubscription,
  getSubscription,
  saveSubscription,
  deleteSubscription,
} from './_lib.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const config = pushConfig();
  if (!config.enabled) {
    return res.status(503).json({ error: 'Push não configurado neste servidor.' });
  }
  if (rateLimited(req, 'push-subscribe', 30)) {
    return res.status(429).json({ error: 'Muitas tentativas. Aguarde e tente de novo.' });
  }

  const body = typeof req.body === 'object' && req.body ? req.body : {};

  if (req.method === 'DELETE') {
    const endpoint = typeof body.endpoint === 'string' ? body.endpoint : '';
    if (!endpoint || endpoint.length > 1024) {
      return res.status(400).json({ error: 'endpoint inválido ou ausente.' });
    }
    try {
      await deleteSubscription(config, endpoint);
      return res.status(200).json({ ok: true });
    } catch (error) {
      console.error('Erro ao apagar inscrição de push:', error?.message || error);
      return res.status(500).json({ error: 'Falha ao apagar a inscrição.' });
    }
  }

  const valid = validateSubscription(body);
  if (!valid) {
    return res.status(400).json({ error: 'Inscrição inválida.' });
  }

  try {
    // Atualizar horário não pode zerar o dedupe do dia (senão manda 2x).
    const existing = await getSubscription(config, valid.endpoint).catch(() => null);
    await saveSubscription(config, {
      ...valid,
      createdAt: existing?.createdAt || new Date().toISOString(),
      lastSentDate: existing?.lastSentDate || null,
    });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Erro ao salvar inscrição de push:', error?.message || error);
    return res.status(500).json({ error: 'Falha ao salvar a inscrição.' });
  }
}
