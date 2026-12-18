import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface ComoJogarBoxProps {
  title: string;
  steps: string[];
}

export const ComoJogarBox: React.FC<ComoJogarBoxProps> = ({ title, steps }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-[#1D050B]/90 border border-[#E9C987]/35 rounded-xl overflow-hidden text-left"> <button
        type="button" onClick={() => setIsOpen((v) => !v)}
        className="w-full px-3 py-2 flex items-center justify-between text-[11px] font-cinzel font-bold text-[#F3D9A0] hover:bg-[#2C0812]/80 transition" > <span className="flex items-center gap-1.5"> <HelpCircle className="w-3.5 h-3.5 text-[#E9C987]" /> Como jogar: {title}
        </span> {isOpen ? (
          <ChevronUp className="w-3.5 h-3.5 text-[#E9C987]" /> ) : (
          <ChevronDown className="w-3.5 h-3.5 text-[#E9C987]" /> )}
      </button> {isOpen && (
        <ul className="px-3.5 pb-2.5 pt-1 space-y-1 border-t border-[#E9C987]/20 text-[11px] text-[#FDF1EC]/90 font-sans leading-snug list-disc list-inside"> {steps.map((step, idx) => (
            <li key={idx}>{step}</li> ))}
        </ul> )}
    </div> );
};
