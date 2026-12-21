// PIN discreto: nunca guardar em claro.
//
// Antes o PIN (4–6 dígitos) ficava puro no localStorage: quem pegasse o
// aparelho desbloqueado (ou abrisse o devtools) lia o PIN e o bloqueio
// não protegia nada. Agora guarda PBKDF2-SHA256 com salt aleatório.
// Limite honesto: PIN curto continua forçável offline por quem copiar o
// hash (10 mil–1 milhão de combinações); o KDF lento + trava de
// tentativas na tela elevam o custo, mas isto é privacidade contra
// curioso com o aparelho na mão, não cofre. O conteúdo em si não é
// criptografado pelo PIN.
//
// Formato guardado: pbkdf2$<iter>$<salt b64>$<hash b64>
// Legado (PIN puro de versões antigas) é aceito 1x na verificação e o
// chamador regrava no formato novo (migração transparente).

const ITERATIONS = 120_000;
const PREFIX = 'pbkdf2$';

function toB64(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function fromB64(text: string): Uint8Array {
  const s = atob(text);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

async function derive(pin: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    key,
    256
  );
  return new Uint8Array(bits);
}

export function isHashedPin(stored: string): boolean {
  return stored.startsWith(PREFIX);
}

export async function hashPin(pin: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(pin, salt, ITERATIONS);
  return `${PREFIX}${ITERATIONS}$${toB64(salt)}$${toB64(hash)}`;
}

/** true se o PIN digitado confere com o guardado (hash ou legado puro). */
export async function verifyPin(stored: string, entered: string): Promise<boolean> {
  if (!stored || !entered) return false;
  if (!isHashedPin(stored)) {
    // Legado em claro: comparação direta só pra migrar; não é o caminho novo.
    return entered === stored;
  }
  try {
    const [, iterText, saltB64, hashB64] = stored.split('$');
    const iterations = Number(iterText);
    if (!Number.isFinite(iterations) || iterations < 10_000 || iterations > 2_000_000) {
      return false;
    }
    const expected = fromB64(hashB64);
    const actual = await derive(entered, fromB64(saltB64), iterations);
    if (actual.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
    return diff === 0;
  } catch {
    return false;
  }
}
