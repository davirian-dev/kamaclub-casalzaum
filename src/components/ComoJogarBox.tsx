import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface ComoJogarBoxProps {
  title: string;
  steps: string[];
}

export const ComoJogarBox: React.FC<ComoJogarBoxProps> = ({ title, steps }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-[#1C0307]/90 border border-[#D4AF37]/35 rounded-xl overflow-hidden text-left">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full px-3 py-2 flex items-center justify-between text-[11px] font-cinzel font-bold text-[#FFDF78] hover:bg-[#2A050B]/80 transition"
      >
        <span className="flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
          Como jogar: {title}
        </span>
        {isOpen ? (
          <ChevronUp className="w-3.5 h-3.5 text-[#D4AF37]" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37]" />
        )}
      </button>

      {isOpen && (
        <ul className="px-3.5 pb-2.5 pt-1 space-y-1 border-t border-[#D4AF37]/20 text-[11px] text-[#F6EAD2]/90 font-sans leading-snug list-disc list-inside">
          {steps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ul>
      )}
    </div>
  );
};
