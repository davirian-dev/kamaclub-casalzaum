import React from 'react';
import { Volume2, VolumeX, Shield, AlertTriangle, Crown, Trophy, PlusCircle } from 'lucide-react';

interface HeaderProps {
  isPlayingAudio: boolean;
  onToggleAudio: () => void;
  onPanicMode: () => void;
  onOpenPinModal: () => void;
  onOpenVipModal: () => void;
  onOpenConquistasModal?: () => void;
  onOpenCriarModal?: () => void;
  isVip: boolean;
  score: number;
  coringas: number;
}

export const Header: React.FC<HeaderProps> = ({
  isPlayingAudio,
  onToggleAudio,
  onPanicMode,
  onOpenPinModal,
  onOpenVipModal,
  onOpenConquistasModal,
  onOpenCriarModal,
  isVip,
  score,
  coringas
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#180206]/95 backdrop-blur-md border-b border-[#D4AF37]/35 px-3 pb-2.5 pt-[max(10px,env(safe-area-inset-top))] flex items-center justify-between text-[#F6EAD2] shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
      {/* Esquerda: Logo Oficial e Nome */}
      <div className="flex items-center gap-2.5 min-w-0">
        <img
          src="/assets/logo-crest.jpg"
          alt="Clube do Casalzão"
          className="w-9 h-9 rounded-full border border-[#D4AF37]/80 object-cover shadow-md shadow-[#D4AF37]/20 shrink-0"
        />
        <div className="min-w-0">
          <h1 className="font-cinzel text-sm sm:text-base font-bold tracking-wider gold-gradient-text leading-tight truncate">
            KAMA & DESAFIOS
          </h1>
          <p className="text-[10px] text-[#D4AF37]/85 font-sans tracking-widest truncate">
            CLUBE DO CASALZÃO
          </p>
        </div>
      </div>

      {/* Direita: Ações Rápidas (Conquistas, Criar, Áudio, Pânico, PIN, VIP) */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Conquistas & Pontos (Clicável) */}
        <button
          onClick={onOpenConquistasModal}
          className="flex items-center gap-1 bg-[#240307] hover:bg-[#38050B] border border-[#D4AF37]/40 px-2 h-7 rounded-xl text-[11px] leading-tight font-sans transition"
          title="Ver Conquistas & Barra de Evolução da Noite"
          aria-label="Ver conquistas e pontuação"
        >
          <Trophy className="w-3 h-3 text-amber-400" />
          <span className="text-[#FFDF78] font-bold">{score}</span>
          <span className="text-[9px] text-[#D4AF37]/85 font-semibold hidden sm:inline">pts</span>
        </button>

        {/* Botão Criar Desafio / Posição */}
        <button
          onClick={onOpenCriarModal}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-[#2A050B] border border-[#D4AF37]/40 text-[#FFDF78] hover:bg-[#3D0811] transition"
          title="Criar Desafio ou Posição Personalizada"
          aria-label="Criar desafio ou posição personalizada"
        >
          <PlusCircle className="w-3.5 h-3.5" />
        </button>

        {/* Botão de Áudio Sexy */}
        <button
          onClick={onToggleAudio}
          className={`h-7 rounded-full border transition-all flex items-center justify-center gap-1 text-xs px-1.5 ${
            isPlayingAudio
              ? 'bg-[#8A0E26] border-[#FFDF78] text-[#FFDF78] shadow-sm shadow-[#D4AF37]/40 animate-pulse'
              : 'bg-[#2A050B] border-[#D4AF37]/40 text-[#F6EAD2]/85 hover:bg-[#3D0811]'
          }`}
          title={isPlayingAudio ? 'Silenciar música sexy' : 'Tocar música sexy lounge'}
          aria-label={isPlayingAudio ? 'Silenciar música' : 'Tocar música ambiente'}
        >
          {isPlayingAudio ? <Volume2 className="w-3.5 h-3.5 text-[#FFDF78]" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span className="text-[10px] hidden sm:inline">Música</span>
        </button>

        {/* Botão Modo Pânico / Discreto */}
        <button
          onClick={onPanicMode}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-[#2A050B] border border-[#D4AF37]/30 text-[#F6EAD2]/75 hover:text-amber-400 hover:border-amber-400 transition"
          title="Modo Discreto / Pânico (Ocultar tela)"
          aria-label="Ativar modo discreto"
        >
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        </button>

        {/* Botão Bloqueio PIN */}
        <button
          onClick={onOpenPinModal}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-[#2A050B] border border-[#D4AF37]/30 text-[#F6EAD2]/75 hover:text-[#D4AF37] hover:border-[#D4AF37] transition"
          title="Bloquear com PIN"
          aria-label="Configurar ou bloquear com PIN"
        >
          <Shield className="w-3.5 h-3.5" />
        </button>

        {/* Botão VIP / Mercado Pago */}
        <button
          onClick={onOpenVipModal}
          className={`px-2 h-7 rounded-full text-[10px] font-bold flex items-center gap-1 transition shadow-md ${
            isVip
              ? 'bg-gradient-to-r from-amber-600 to-yellow-500 text-black border border-yellow-200'
              : 'bg-gradient-to-r from-[#8A0E26] to-[#B5173B] text-white border border-[#D4AF37]/60 hover:brightness-110'
          }`}
          aria-label="Abrir Clube VIP"
        >
          <Crown className="w-3 h-3 text-yellow-300" />
          <span className="inline">VIP</span>
        </button>
      </div>
    </header>
  );
};
