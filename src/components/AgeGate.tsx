import React, { useState } from 'react';

// Verificação +18 do KamaClub.
// A confirmação fica só neste aparelho (localStorage), vale por 30 dias
// e é exigida em qualquer entrada do app (/app, deep link, PWA instalado),
// não só vindo da landing.
export const AGE_CONFIRM_KEY = 'kama_age_confirmed';
const AGE_CONFIRM_MAX_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

export function hasValidAgeConfirmation(): boolean {
  try {
    const raw = localStorage.getItem(AGE_CONFIRM_KEY);
    if (!raw) return false;
    const when = Date.parse(raw);
    if (!Number.isFinite(when)) return false;
    const age = Date.now() - when;
    return age >= 0 && age <= AGE_CONFIRM_MAX_MS;
  } catch {
    return false;
  }
}

export function saveAgeConfirmation(): void {
  try {
    localStorage.setItem(AGE_CONFIRM_KEY, new Date().toISOString());
  } catch {
    // Sem armazenamento, a confirmação vale só para esta visita.
  }
}

export const AgeGate: React.FC<{ onConfirm: () => void }> = ({ onConfirm }) => {
  const [refused, setRefused] = useState(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="kama-age-title"
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          'radial-gradient(70vw 50vw at 15% 0%, rgba(192,132,252,.35), transparent 60%), radial-gradient(60vw 50vw at 90% 30%, rgba(244,114,182,.28), transparent 60%), #170b26',
        color: '#f7efff',
        fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <div
        className="w-full max-w-sm text-center"
        style={{
          background: 'rgba(255,255,255,.07)',
          border: '1px solid rgba(216,180,254,.3)',
          borderRadius: 28,
          padding: '32px 24px',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          boxShadow: '0 24px 60px -24px rgba(0,0,0,.7)',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '8px 14px',
            borderRadius: 999,
            border: '1.5px solid #e11d48',
            color: '#fb7185',
            fontWeight: 900,
            fontSize: 13,
          }}
        >
          🔞 Somente para maiores de 18 anos
        </span>

        <h1 id="kama-age-title" style={{ fontSize: 28, lineHeight: 1.15, margin: '18px 0 10px' }}>
          Você tem 18 anos ou mais?
        </h1>
        <p style={{ opacity: 0.85, lineHeight: 1.55, fontSize: 15, margin: 0 }}>
          O KamaClub é um app para casais adultos, com consentimento e respeito sempre no
          centro. Ao confirmar, você declara ser maior de 18 anos e aceita os{' '}
          <a href="/termos.html" style={{ color: '#c084fc', textDecoration: 'underline' }}>
            termos
          </a>{' '}
          e a{' '}
          <a href="/privacidade.html" style={{ color: '#c084fc', textDecoration: 'underline' }}>
            política de privacidade
          </a>
          .
        </p>

        {refused ? (
          <p role="alert" style={{ marginTop: 22, lineHeight: 1.55, fontSize: 15 }}>
            Sem problemas — este conteúdo é exclusivo para adultos, então o app não abre por
            aqui. Obrigado pela honestidade. 💜
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 12, marginTop: 24 }}>
            <button
              type="button"
              autoFocus
              onClick={() => {
                saveAgeConfirmation();
                onConfirm();
              }}
              style={{
                minHeight: 56,
                borderRadius: 999,
                border: 'none',
                background: '#c084fc',
                color: '#2a0a3d',
                fontWeight: 900,
                fontSize: 16,
                cursor: 'pointer',
                transition: 'transform .2s',
              }}
            >
              Tenho 18 anos ou mais — entrar
            </button>
            <button
              type="button"
              onClick={() => setRefused(true)}
              style={{
                minHeight: 56,
                borderRadius: 999,
                border: '1px solid rgba(216,180,254,.45)',
                background: 'transparent',
                color: '#f7efff',
                fontWeight: 700,
                fontSize: 15,
                cursor: 'pointer',
              }}
            >
              Sou menor de 18 anos
            </button>
          </div>
        )}

        <p style={{ opacity: 0.65, fontSize: 12.5, lineHeight: 1.5, margin: '20px 0 0' }}>
          🔒 Seus dados do casal ficam só neste celular. A confirmação vale por 30 dias neste
          aparelho.
        </p>
      </div>
    </div>
  );
};
