import React, { useEffect, useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface ComoJogarBoxProps {
  /** chave estável do modo: lembra que já viu (kama_ajuda_vista_<id>) */
  id: string;
  title: string;
  steps: string[];
}

// Ajuda curta por modo: na primeira vez abre sozinha pra ninguém ficar
// perdido; depois fica fechada como botão "?" discreto, sem poluir a carta.
export const ComoJogarBox: React.FC<ComoJogarBoxProps> = ({ id, title, steps }) => {
  const seenKey = `kama_ajuda_vista_${id}`;
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(seenKey) !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isOpen) {
      try {
        localStorage.setItem(seenKey, '1');
      } catch {
        /* anônima/sem storage: ajuda segue abrindo, sem quebrar */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  return (
    <div className="bg-[#1D050B]/90 border border-[#E9C987]/35 rounded-xl overflow-hidden text-left">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-label={`Como jogar: ${title}`}
        className="w-full min-h-[44px] px-3 py-2 flex items-center justify-between gap-2 text-[11px] font-cinzel font-bold text-[#F3D9A0] hover:bg-[#2C0812]/80 transition"
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <HelpCircle className="w-4 h-4 shrink-0 text-[#E9C987]" aria-hidden />
          <span className="truncate">Como jogar: {title}</span>
        </span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 shrink-0 text-[#E9C987]" aria-hidden />
        ) : (
          <ChevronDown className="w-4 h-4 shrink-0 text-[#E9C987]" aria-hidden />
        )}
      </button>
      {isOpen && (
        <ol className="px-3.5 pb-3 pt-1 space-y-1.5 border-t border-[#E9C987]/20 text-[12px] text-[#FDF1EC]/95 font-sans leading-snug list-decimal list-inside">
          {steps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>
      )}
    </div>
  );
};
