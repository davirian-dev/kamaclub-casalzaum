/* Clone beacon — alarme, não trava. Injetar DEPOIS do BLA (fica pequeno).
   Config por projeto via window.__CLONE_BEACON__ antes deste script, ou editar defaults. */
(function () {
  var cfg = window.__CLONE_BEACON__ || {};
  var project = cfg.project || 'PROJECT';
  var authorized = cfg.authorized || [];
  var endpoint = cfg.endpoint || 'https://kamaclub-casalzaum.vercel.app/clone-beacon';
  var host = location.hostname.toLowerCase();
  if (!host || host === 'localhost' || host === '127.0.0.1') return;
  if (host.endsWith('.vercel.app')) return; /* previews */
  if (authorized.indexOf(host) !== -1) return;
  try {
    var payload = JSON.stringify({ project: project, domain: host, path: location.pathname.slice(0, 120) });
    if (navigator.sendBeacon) navigator.sendBeacon(endpoint, new Blob([payload], { type: 'text/plain' }));
    else fetch(endpoint, { method: 'POST', body: payload, keepalive: true, mode: 'cors' }).catch(function () {});
  } catch (e) {}
})();
