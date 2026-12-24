import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Shield, AlertTriangle, Crown, Trophy, PlusCircle, MoreHorizontal, Heart } from 'lucide-react';
import { shareWithPartner } from '../utils/share';

interface HeaderProps {
  isPlayingAudio: boolean;
  onToggleAudio: () => void;
  tapSoundOn: boolean;
  onToggleTapSound: () => void;
  onPanicMode: () => void;
  onOpenPinModal: () => void;
  onOpenVipModal: () => void;
  onOpenConquistasModal?: () => void;
  onOpenCriarModal?: () => void;
  isVip: boolean;
  score: number;
  coringas: number;
}

/**
 * Header limpo da prévia vinho + dourado aprovada (18/12/2026):
 * monograma K + nome inteiro sem corte + pontos + VIP.
 * Música / criar / modo discreto / PIN ficam no menu "mais" (funções intactas).
 */
export const Header: React.FC<HeaderProps> = ({
  isPlayingAudio,
  onToggleAudio,
  tapSoundOn,
  onToggleTapSound,
  onPanicMode,
  onOpenPinModal,
  onOpenVipModal,
  onOpenConquistasModal,
  onOpenCriarModal,
  isVip,
  score,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [menuOpen]);

  const run = (fn?: () => void) => () => { setMenuOpen(false); fn?.(); };

  return (
    <header className="sticky top-0 z-40 bg-[#1D050B]/88 backdrop-blur-xl border-b border-[#E9C987]/25 px-3.5 pb-2.5 pt-[max(10px,env(safe-area-inset-top))] flex items-center gap-2 text-[#FDF1EC] shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
      {/* Monograma + nome inteiro (sem corte, sem pílula encostando) */}
      <div className="flex items-center gap-2 min-[400px]:gap-2.5 flex-1 min-w-0">
        <span
          aria-hidden="true"
          className="w-8 h-8 min-[400px]:w-9 min-[400px]:h-9 shrink-0 rounded-[11px] grid place-items-center font-serif text-[21px] leading-none text-[#E9C987] bg-gradient-to-br from-[#6D1629] to-[#3A0C18] border border-[#E9C987]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_22px_-10px_rgba(0,0,0,0.8)]"
        >
          K
        </span>
        <div className="min-w-0 overflow-hidden">
          <h1 className="font-serif text-[clamp(12px,3.4vw,17px)] sm:text-lg font-semibold leading-tight whitespace-nowrap truncate">
            Kama &amp; Desafios
          </h1>
          <p className="text-[9px] text-[#E6C2B8]/90 font-sans font-bold tracking-[0.08em] min-[400px]:tracking-[0.14em] whitespace-nowrap truncate">
            CLUBE DO CASALZÃO
          </p>
        </div>
      </div>

      {/* Direita: pontos, som, VIP e menu — alvos grandes, sem lotar */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={onOpenConquistasModal}
          className="kama-glass flex items-center gap-1 h-11 px-2 min-[400px]:px-2.5 rounded-full text-[13px] font-sans"
          title="Ver Conquistas & Barra de Evolução da Noite"
          aria-label="Ver conquistas e pontuação"
        >
          <Trophy className="w-4 h-4 text-[#E9C987] hidden min-[480px]:block" />
          <span className="text-[#F3D9A0] font-extrabold tabular-nums whitespace-nowrap">{score.toLocaleString('pt-BR')}</span>
        </button>


        <button
          data-no-tap-sound
          onClick={onOpenVipModal}
          className={`h-11 px-2.5 min-[400px]:px-3 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-md ${
            isVip
              ? 'kama-gold-btn'
              : 'bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-white border border-[#E9C987]/55 hover:brightness-110'
          }`}
          aria-label="Abrir Clube VIP"
        >
          <Crown className="w-4 h-4 hidden min-[480px]:block" />
          <span>VIP</span>
        </button>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="kama-glass w-11 h-11 rounded-full flex items-center justify-center text-[#FDF1EC]/90"
            aria-label="Mais opções: música, criar, modo discreto e PIN"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
          {menuOpen && (
            <div
              role="menu"
              className="kama-glass absolute right-0 top-[calc(100%+8px)] w-56 rounded-3xl p-1.5 bg-[#2C0812]/95 z-50"
            >
              <button
                role="menuitem"
                onClick={run(onToggleAudio)}
                aria-pressed={isPlayingAudio}
                className="w-full flex items-center gap-2.5 px-3 min-h-[48px] rounded-2xl text-left text-sm font-semibold hover:bg-white/10"
              >
                {isPlayingAudio
                  ? <Volume2 className="w-5 h-5 text-[#E9C987]" />
                  : <VolumeX className="w-5 h-5 text-[#E9C987]" />}
                {isPlayingAudio ? 'Silenciar música' : 'Tocar música ambiente'}
              </button>
              <button
                role="menuitem"
                onClick={run(onToggleTapSound)}
                aria-pressed={tapSoundOn}
                className="w-full flex items-center gap-2.5 px-3 min-h-[48px] rounded-2xl text-left text-sm font-semibold hover:bg-white/10"
              >
                {tapSoundOn
                  ? <Volume2 className="w-5 h-5 text-[#E9C987]" />
                  : <VolumeX className="w-5 h-5 text-[#E9C987]" />}
                {tapSoundOn ? 'Som de toque: ligado' : 'Som de toque: desligado'}
              </button>
              <button
                role="menuitem"
                onClick={run(() => void shareWithPartner())}
                className="w-full flex items-center gap-2.5 px-3 min-h-[48px] rounded-2xl text-left text-sm font-semibold hover:bg-white/10"
              >
                <Heart className="w-5 h-5 text-[#E9C987]" /> Compartilhar com meu par
              </button>
              <button
                role="menuitem"
                onClick={run(onOpenCriarModal)}
                className="w-full flex items-center gap-2.5 px-3 min-h-[48px] rounded-2xl text-left text-sm font-semibold hover:bg-white/10"
              >
                <PlusCircle className="w-5 h-5 text-[#E9C987]" /> Criar desafio ou posição
              </button>
              <button
                role="menuitem"
                data-no-tap-sound
                onClick={run(onPanicMode)}
                className="w-full flex items-center gap-2.5 px-3 min-h-[48px] rounded-2xl text-left text-sm font-semibold hover:bg-white/10"
              >
                <AlertTriangle className="w-5 h-5 text-[#E9C987]" /> Modo discreto
              </button>
              <button
                role="menuitem"
                data-no-tap-sound
                onClick={run(onOpenPinModal)}
                className="w-full flex items-center gap-2.5 px-3 min-h-[48px] rounded-2xl text-left text-sm font-semibold hover:bg-white/10"
              >
                <Shield className="w-5 h-5 text-[#E9C987]" /> Bloquear com PIN
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
