// Som de toque menu/botões (24/12/2026): padrão DESLIGADO (discrição +18),
// toggle no menu do Header persistido, volume baixíssimo, sem som no
// gate +18 (fora do App), no checkout/VIP, no PIN nem no modo discreto.
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (c, l) => { if (c) { pass++; console.log(`PASS ${l}`); } else { fail++; console.log(`FAIL ${l}`); } };
const read = (p) => readFileSync(p, 'utf8');

const audio = read('src/utils/audio.ts');
ok(audio.includes("const TAP_SOUND_KEY = 'kama_tap_sound'"), 'chave de persistência kama_tap_sound');
ok(audio.includes("localStorage.getItem(TAP_SOUND_KEY) === 'true'"), 'padrão desligado: só liga com true salvo');
ok(audio.includes('public playTap()') && audio.includes('if (!isTapSoundEnabled()) return;'), 'playTap silencioso com toggle desligado');
ok(audio.includes('gain.gain.setValueAtTime(0.035, now)'), 'volume baixíssimo (gain 0.035)');
const playTapBody = audio.slice(audio.indexOf('public playTap()'), audio.indexOf('public playSpin'));
ok(playTapBody.length > 0 && !playTapBody.includes('new Audio('), 'sem arquivo de áudio (WebAudio gerado)');

const header = read('src/components/Header.tsx');
ok(header.includes('Som de toque: ligado') && header.includes('Som de toque: desligado'), 'toggle visível no menu do Header');
ok(header.includes('aria-pressed={tapSoundOn}'), 'toggle com aria-pressed');
ok((header.match(/data-no-tap-sound/g) || []).length >= 3, 'VIP, modo discreto e PIN sem som de toque');

const app = read('src/App.tsx');
ok(app.includes('useState(() => isTapSoundEnabled())'), 'estado inicial lê a preferência salva');
ok(app.includes("document.addEventListener('click', onClick)"), 'listener global de toque no App');
ok(app.includes('isVipModalOpen || isPanicActive || isPinModalOpen || isPinLocked'), 'sem som com VIP/PIN/modo discreto abertos');
ok(app.includes("el.closest('[data-no-tap-sound]')"), 'respeita data-no-tap-sound');
ok(app.includes('tapSoundOn={tapSoundOn}'), 'App passa o toggle pro Header');

const vip = read('src/components/ClubeVipModal.tsx');
ok(vip.includes('data-no-tap-sound'), 'checkout/VIP inteiro sem som de toque');

const main = read('src/main.tsx');
ok(!main.includes('playTap') && !read('src/components/AgeGate.tsx').includes('playTap'), 'gate +18 sem som de toque');

console.log(`\n${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
