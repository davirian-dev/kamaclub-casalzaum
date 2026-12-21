// Regressão de compatibilidade (21/12/2026): iPhone/iPad/tablet/desktop,
// Android antigo e celular fraco. Guardas estáticas + .ics de verdade.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
let pass = 0;
const ok = (name, cond) => { assert(cond, name); pass++; console.log('ok -', name); };

// dvh com fallback vh antes (Safari barra dinâmica x navegador antigo)
const css = read('src/index.css');
ok('min-h-screen vh antes de dvh', css.indexOf('min-height:100vh') < css.indexOf('min-height:100dvh'));
ok('modal 90dvh com fallback', css.includes('max-height:90vh;max-height:90dvh'));
ok('abas sticky com -webkit-backdrop-filter', css.includes('-webkit-backdrop-filter:blur(10px)'));
ok('lista de posições content-visibility', css.includes('.kama-pos-card{content-visibility:auto'));

// zoom iOS em tablet: pointer coarse, não só largura de celular
const mobile = read('src/mobile.css');
ok('input 16px em tela de toque', mobile.includes('@media (pointer: coarse)'));

// iPad disfarçado de Mac + instrução Safari no banner
const app = read('src/App.tsx');
ok('iPad MacIntel+toque detectado', app.includes("platform === 'MacIntel' && window.navigator.maxTouchPoints > 1"));
ok('banner iOS manda abrir no Safari fora dele', app.includes('abra esta p') && app.includes('CriOS|FxiOS'));
ok('coluna tablet/desktop md:max-w-xl', app.includes('sm:max-w-md md:max-w-xl'));
ok('nav acompanha a coluna', read('src/components/BottomNav.tsx').includes('max-w-md md:max-w-xl'));

// compartilhar/copiar sem Web Share/Clipboard API
const share = read('src/utils/share.ts');
ok('share cancelado não força WhatsApp', share.includes("name === 'AbortError'"));
ok('copiar tem fallback execCommand', share.includes("execCommand('copy')"));
ok('modal VIP usa o mesmo fallback', read('src/components/ClubeVipModal.tsx').includes('copyTextToClipboard'));

// FAQ honesto por aparelho
const landing = read('index.html');
ok('FAQ iPhone pelo Safari', landing.includes('abra esta página no Safari'));
ok('FAQ aparelhos/navegadores + piso antigo', landing.includes('Funciona no meu aparelho e navegador?'));
ok('FAQ push iOS só instalado 16.4+', landing.includes('iOS 16.4 ou mais novo'));

// lembrete: UI não promete push onde não pode
const retention = read('src/components/RetentionCards.tsx');
ok('card explica notificação sem suporte', retention.includes("notifPermission === 'unsupported'"));

// .ics recorrente válido (importa o TS direto, sem build)
const { buildReminderIcs, parseReminderTime } = await import('../src/utils/reminder.ts');
const ics = buildReminderIcs('21:00', new Date(2026, 11, 21, 10, 0));
ok('ics tem RRULE diário', ics.includes('RRULE:FREQ=DAILY'));
ok('ics título discreto', ics.includes('SUMMARY:Nosso momento'));
ok('ics CRLF', ics.includes('\r\n'));
ok('horário inválido cai pra 21:00', parseReminderTime('99:99').h === 21);

ok('splash iOS sem fundo branco', read('app.html').includes('apple-touch-startup-image') && read('index.html').includes('splash-1170x2532'));
ok('manifest fundo/tema escuros', read('public/manifest.json').includes('"background_color": "#1D050B"'));
console.log(`\ncompat-regression: ${pass} pass / 0 fail`);
