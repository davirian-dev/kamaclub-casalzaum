// Lembrete honesto (Etapa 2): sem servidor de push, não existe notificação
// com o app fechado. O que funciona de verdade:
//  1) lembrete interno (e Notification local, se houver permissão) ao abrir
//     o app depois do horário escolhido, com a carta do dia pendente;
//  2) evento recorrente .ics no calendário do celular (Android/iOS),
//     discreto, que o próprio aparelho dispara mesmo com o app fechado.

export function parseReminderTime(value: string): { h: number; m: number } {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value || '');
  if (!match) return { h: 21, m: 0 };
  return { h: Number(match[1]), m: Number(match[2]) };
}

/** Já passou do horário escolhido hoje? */
export function isReminderDue(time: string, now = new Date()): boolean {
  const { h, m } = parseReminderTime(time);
  return now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

// Data/hora flutuante (sem fuso): o calendário usa o fuso do aparelho.
function floatingStamp(d: Date): string {
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}` +
    `T${pad(d.getHours())}${pad(d.getMinutes())}00`
  );
}

function utcStamp(d: Date): string {
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

/** .ics recorrente diário e discreto (sem nada +18 no título/descrição). */
export function buildReminderIcs(time: string, now = new Date()): string {
  const { h, m } = parseReminderTime(time);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
  if (start.getTime() <= now.getTime()) start.setDate(start.getDate() + 1);
  const end = new Date(start.getTime() + 15 * 60 * 1000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NossoMomento//Lembrete//PT-BR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:nosso-momento-${now.getTime()}@local`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART:${floatingStamp(start)}`,
    `DTEND:${floatingStamp(end)}`,
    'RRULE:FREQ=DAILY',
    'SUMMARY:Nosso momento ♥',
    'DESCRIPTION:Um tempinho só de vocês dois.',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Nosso momento ♥',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}

export function downloadReminderIcs(time: string): void {
  const ics = buildReminderIcs(time);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const ua = navigator.userAgent || '';
  const isIosLike = /iPhone|iPad|iPod/.test(ua)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches === true
    || (navigator as { standalone?: boolean }).standalone === true;
  // iPhone com app instalado: download de blob costuma nao sair do app.
  // Compartilhar o arquivo abre a folha do iOS (Calendario/Arquivos).
  if (isIosLike && isStandalone && typeof File !== 'undefined') {
    const file = new File([ics], 'nosso-momento.ics', { type: 'text/calendar' });
    const nav = navigator as Navigator & {
      canShare?: (data: { files: File[] }) => boolean;
      share?: (data: { files: File[] }) => Promise<void>;
    };
    if (nav.canShare?.({ files: [file] }) && nav.share) {
      nav.share({ files: [file] }).catch(() => downloadBlob(blob));
      return;
    }
  }
  downloadBlob(blob);
}

function downloadBlob(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'nosso-momento.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Safari precisa do URL vivo ate terminar de baixar/abrir o arquivo.
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
