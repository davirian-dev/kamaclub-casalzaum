import React, { useState } from 'react';
import { Heart, Link2, Check } from 'lucide-react';
import { copyShareLink, shareWithPartner } from '../utils/share';

/**
 * Botão discreto "compartilhar com meu par": Web Share API com fallback
 * WhatsApp (texto pronto, sem nada explícito na prévia) + copiar link.
 */
export const ShareButtons: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const handleCopy = async () => {
    if (await copyShareLink()) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } else {
      setCopyFailed(true);
      window.setTimeout(() => setCopyFailed(false), 4000);
    }
  };

  return (
    <div className={`flex gap-2 ${compact ? '' : 'pt-1'}`}>
      <button
        type="button"
        onClick={() => void shareWithPartner()}
        className="flex-1 min-h-[48px] py-2.5 px-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 transition shadow"
      >
        <Heart className="w-4 h-4" /> Compartilhar com meu par
      </button>
      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label="Copiar link do KamaClub"
        className="min-h-[48px] py-2.5 px-3 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/60 rounded-xl text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 transition"
      >
        {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
        {copied ? 'Copiado' : copyFailed ? 'kamaclub-casalzaum.vercel.app' : 'Link'}
      </button>
    </div>
  );
};
