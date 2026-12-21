// GET /api/push/send-due — chamado pelo agendador (nunca pelo navegador
// do usuário). Protegido por CRON_SECRET no header Authorization.
//
// Agendador recomendado: cron da VPS que o Davi já paga, a cada 15 min:
//   curl -s -H "Authorization: Bearer $CRON_SECRET" \
//     https://kamaclub-casalzaum.vercel.app/api/push/send-due
// (O cron do plano Hobby da Vercel roda 1x/dia dentro da hora — serve só
// pra um horário fixo pra todo mundo; ver README.)
//
// Cada inscrição recebe no máximo 1 push por dia local, dentro da janela
// de 25 min depois do horário escolhido. Inscrição morta (404/410 do
// serviço de push) é apagada na hora. Texto sempre discreto.

import {
  pushConfig,
  cronSecretOk,
  listSubscriptions,
  isDue,
  localParts,
  markSent,
  deleteById,
} from './_lib.js';

const PAYLOAD = JSON.stringify({
  title: 'Nosso momento ♥',
  body: 'A carta de hoje está esperando vocês.',
  url: '/app',
  tag: 'kamaclub-lembrete',
});

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido. Utilize GET.' });
  }
  if (!cronSecretOk(req)) {
    return res.status(401).json({ error: 'Não autorizado.' });
  }
  const config = pushConfig();
  if (!config.enabled) {
    return res.status(503).json({ error: 'Push não configurado neste servidor.' });
  }

  // 'web-push' ainda não é dependência do projeto: import dinâmico
  // depois de auth/config pra ausência da lib não derrubar o endpoint
  // (nem vazar 500 antes do 401). Pra ligar push de verdade, adicionar
  // web-push ao package.json no deploy coordenado.
  let webpush;
  try {
    webpush = (await import('web-push')).default;
  } catch {
    return res.status(503).json({ error: 'Push não configurado neste servidor.' });
  }
  webpush.setVapidDetails(config.subject, config.publicKey, config.privateKey);

  const now = new Date();
  let subs;
  try {
    subs = await listSubscriptions(config);
  } catch (error) {
    console.error('Erro ao listar inscrições de push:', error?.message || error);
    return res.status(500).json({ error: 'Falha ao listar inscrições.' });
  }

  const due = subs.filter((sub) => isDue(sub, now));
  let sent = 0;
  let removed = 0;
  let failed = 0;

  // Lotes pequenos pra não estourar tempo da função com base grande.
  // (Se um dia passar de alguns milhares de inscrições, paginar por hash.)
  for (const sub of due) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: sub.keys },
        PAYLOAD,
        { TTL: 60 * 60, urgency: 'normal' }
      );
      await markSent(config, sub, localParts(now, sub.timeZone).date);
      sent += 1;
    } catch (error) {
      const status = error?.statusCode;
      if (status === 404 || status === 410) {
        await deleteById(config, sub.id).catch(() => undefined);
        removed += 1;
      } else {
        // Erro transitório: NÃO marca como enviado — a próxima chamada
        // do agendador dentro da janela tenta de novo.
        failed += 1;
        console.error('Falha ao enviar push:', status || error?.message || error);
      }
    }
  }

  return res.status(200).json({ ok: true, total: subs.length, due: due.length, sent, removed, failed });
}
