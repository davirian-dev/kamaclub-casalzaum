// GET /api/push/config — o app pergunta se push existe de verdade.
// Sem VAPID + armazenamento configurados: { enabled: false } e a UI
// mantém só banner + .ics. A chave PÚBLICA pode ir pro navegador
// (é pública por desenho do VAPID); a privada nunca sai do servidor.

import { applyCors, pushConfig } from './_lib.js';

export default async function handler(req, res) {
  applyCors(req, res, 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') {
    return res.status(405).json({ enabled: false, error: 'Método não permitido. Utilize GET.' });
  }
  const config = pushConfig();
  if (!config.enabled) return res.status(200).json({ enabled: false });
  return res.status(200).json({ enabled: true, publicKey: config.publicKey });
}
