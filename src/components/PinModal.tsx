import React, { useState, useEffect } from 'react';
import { Lock, KeyRound } from 'lucide-react';

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPin: string;
  onSavePin: (pin: string) => void;
  onUnlockSuccess: () => void;
  onLockNow?: () => void;
  isLockedScreen?: boolean;
}

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  onClose,
  currentPin,
  onSavePin,
  onUnlockSuccess,
  onLockNow,
  isLockedScreen = false
}) => {
  const [enteredPin, setEnteredPin] = useState('');
  const [currentPinCheck, setCurrentPinCheck] = useState('');
  const [newPin, setNewPin] = useState('');
  const [isConfiguring, setIsConfiguring] = useState(!currentPin);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isSuccess?: boolean } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsConfiguring(!currentPin);
      setEnteredPin('');
      setCurrentPinCheck('');
      setNewPin('');
      setStatusMsg(null);
    }
  }, [isOpen, currentPin]);

  if (!isOpen) return null;

  const sanitizePin = (val: string) => val.replace(/\D/g, '').slice(0, 6);

  const handleVerify = () => {
    if (enteredPin === currentPin) {
      setStatusMsg(null);
      setEnteredPin('');
      onUnlockSuccess();
      onClose();
    } else {
      setStatusMsg({ text: 'Senha/PIN incorreto. Tente novamente.' });
      setEnteredPin('');
    }
  };

  const handleSave = () => {
    if (currentPin && currentPinCheck !== currentPin) {
      setStatusMsg({ text: 'Digite o PIN atual correto para alterar.' });
      return;
    }
    if (newPin.length < 4) {
      setStatusMsg({ text: 'O novo PIN deve conter de 4 a 6 números.' });
      return;
    }
    onSavePin(newPin);
    setIsConfiguring(false);
    setStatusMsg({ text: 'Novo PIN salvo com sucesso!', isSuccess: true });
    setTimeout(() => {
      setStatusMsg(null);
      onClose();
    }, 1000);
  };

  const handleRemovePin = () => {
    if (currentPinCheck !== currentPin) {
      setStatusMsg({ text: 'Digite o PIN atual acima para remover o bloqueio.' });
      return;
    }
    onSavePin('');
    setStatusMsg({ text: 'PIN removido com sucesso!', isSuccess: true });
    setTimeout(() => {
      setStatusMsg(null);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="card-pergaminho p-5 border-2 border-[#D4AF37] max-w-xs w-full space-y-4 text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#8A0E26] flex items-center justify-center text-white shadow-md">
          <KeyRound className="w-6 h-6 text-[#FFDF78]" />
        </div>

        <h3 className="font-cinzel text-base font-bold text-[#2E0B12]">
          {isConfiguring
            ? currentPin
              ? 'ALTERAR PIN DE SEGURANÇA'
              : 'CONFIGURAR PIN DISCRETO'
            : isLockedScreen
              ? 'DIGITE SEU PIN DE ACESSO'
              : 'SEGURANÇA POR PIN'}
        </h3>

        {statusMsg && (
          <p
            className={`text-[11px] font-bold font-sans ${
              statusMsg.isSuccess ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {statusMsg.text}
          </p>
        )}

        {isConfiguring ? (
          <div className="space-y-2">
            {currentPin && (
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={currentPinCheck}
                onChange={(e) => setCurrentPinCheck(sanitizePin(e.target.value))}
                placeholder="PIN atual"
                className="w-full text-center tracking-widest text-base py-2 bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-xl text-[#2E0B12] focus:outline-none"
              />
            )}
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={newPin}
              onChange={(e) => setNewPin(sanitizePin(e.target.value))}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              placeholder="Novo PIN (4 a 6 números)"
              className="w-full text-center tracking-widest text-lg py-2 bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-xl text-[#2E0B12] focus:outline-none"
            />
            <button
              onClick={handleSave}
              className="w-full py-2 bg-[#8A0E26] text-white font-cinzel font-bold text-xs rounded-xl hover:bg-[#A31230] transition"
            >
              Salvar PIN de Segurança
            </button>
            {currentPin && (
              <button
                onClick={handleRemovePin}
                className="text-[10px] text-red-800 hover:text-red-950 underline block mx-auto pt-1"
              >
                Desativar proteção por PIN
              </button>
            )}
          </div>
        ) : isLockedScreen ? (
          <div className="space-y-2">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={enteredPin}
              onChange={(e) => setEnteredPin(sanitizePin(e.target.value))}
              onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
              placeholder="••••"
              className="w-full text-center tracking-widest text-xl py-2 bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-xl text-[#2E0B12] focus:outline-none"
            />
            <button
              onClick={handleVerify}
              className="w-full py-2 bg-[#8A0E26] text-white font-cinzel font-bold text-xs rounded-xl hover:bg-[#A31230] transition"
            >
              Destravar Aplicativo
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {onLockNow && (
              <button
                onClick={() => {
                  onLockNow();
                  onClose();
                }}
                className="w-full py-2.5 bg-[#8A0E26] text-[#FFDF78] font-cinzel font-bold text-xs rounded-xl hover:bg-[#A31230] transition flex items-center justify-center gap-1.5 shadow"
              >
                <Lock className="w-3.5 h-3.5" />
                Trancar Aplicativo Agora
              </button>
            )}
            <button
              onClick={() => {
                setStatusMsg(null);
                setIsConfiguring(true);
              }}
              className="w-full py-2 bg-[#EAD8B5] hover:bg-[#DFC699] text-[#2E0B12] font-cinzel font-bold text-xs rounded-xl transition"
            >
              Alterar ou Remover PIN
            </button>
          </div>
        )}

        {!isLockedScreen && (
          <button
            onClick={onClose}
            className="text-xs text-[#6E3C2B] hover:text-[#2E0B12] font-medium transition"
          >
            Cancelar
          </button>
        )}
      </div>
    </div>
  );
};
