import React, { useState } from 'react';
import { Formation, FORMATION_LABELS } from '../utils/positionFilters';

export const SENSITIVE_FORMATIONS: Formation[] = ['menage', 'trisal', 'troca', 'grupo'];
export const isSensitiveFormation = (f: Formation | null | undefined): f is Formation =>
  !!f && SENSITIVE_FORMATIONS.includes(f);

const AGREEMENTS = [
  'Todo mundo tem 18+ e está aqui porque quer',
  'Limites combinados antes: o que pode, o que não pode',
  'Palavra de segurança vale na hora, sem discussão',
  'Proteção e saúde combinadas entre todos',
  'Discrição: nada sai daqui sem permissão de todos',
  'Álcool só pra quem quer — prenda de beber tem alternativa sem álcool',
];

export const AgreementsDialog: React.FC<{
  formation: Formation;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ formation, onCancel, onConfirm }) => {
  const [agreed, setAgreed] = useState<string[]>([]);
  return (
    <div className="bg-[#FAF3E3] border-2 border-[#E9C987] rounded-2xl p-3.5 space-y-2.5" role="dialog" aria-label="Combinados e consentimento">
      <h3 className="font-cinzel font-bold text-sm text-[#38101C]">Combinados antes de {FORMATION_LABELS[formation].toLowerCase()}</h3>
      <p className="text-xs text-[#6D3542] font-serif">Marquem juntos, em voz alta. Sem todos os combinados, a formação não liga — e ela vale só nesta sessão: fechar o app ou importar backup pede combinados de novo.</p>
      {AGREEMENTS.map((item) => (
        <label key={item} className="flex items-start gap-2 text-xs text-[#38101C] cursor-pointer">
          <input type="checkbox" checked={agreed.includes(item)}
            onChange={(e) => setAgreed((prev) => e.target.checked ? [...prev, item] : prev.filter((x) => x !== item))}
            className="accent-[#6D1629] w-4 h-4 mt-0.5 shrink-0" />
          <span>{item}</span>
        </label>
      ))}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button type="button" onClick={onCancel} className="min-h-[44px] rounded-xl bg-[#EEDCAE] text-[#38101C] font-cinzel font-bold text-xs">Agora não</button>
        <button type="button" disabled={agreed.length < AGREEMENTS.length} onClick={onConfirm}
          className="min-h-[44px] rounded-xl bg-[#6D1629] text-[#F3D9A0] font-cinzel font-bold text-xs disabled:opacity-40">Combinado, ligar formação</button>
      </div>
    </div>
  );
};
