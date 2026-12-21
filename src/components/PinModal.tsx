import React, { useState, useEffect } from 'react';
import { Lock, KeyRound } from 'lucide-react';

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Existe PIN configurado (o valor/hash nunca desce pra este componente). */
  hasPin: boolean;
  onVerifyPin: (pin: string) => Promise<boolean>;
  onSavePin: (pin: string) => Promise<void> | void;
  onUnlockSuccess: () => void;
  onLockNow?: () => void;
  isLockedScreen?: boolean;
}

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  onClose,
  hasPin,
  onVerifyPin,
  onSavePin,
  onUnlockSuccess,
  onLockNow,
  isLockedScreen = false
}) => {
  const [enteredPin, setEnteredPin] = useState('');
  const [currentPinCheck, setCurrentPinCheck] = useState('');
  const [newPin, setNewPin] = useState('');
  const [isConfiguring, setIsConfiguring] = useState(!hasPin);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isSuccess?: boolean } | null>(null);
  const [lockUntil, setLockUntil] = useState<number>(() => {
    try { return Number(JSON.parse(localStorage.getItem('kama_pin_lock') || '{}').until) || 0; }
    catch { return 0; }
  });

  useEffect(() => {
    if (isOpen) {
      setIsConfiguring(!hasPin);
      setEnteredPin('');
      setCurrentPinCheck('');
      setNewPin('');
      setStatusMsg(null);
    }
  }, [isOpen, hasPin]);

  if (!isOpen) return null;

  const sanitizePin = (val: string) => val.replace(/\D/g, '').slice(0, 6);

  // Trava progressiva contra força bruta na tela: 5 erros -> espera
  // 30s, dobrando a cada novo ciclo. Persistida pra reload não zerar.
  const registerPinFailure = () => {
    let fails = 0; let level = 0;
    try {
      const prev = JSON.parse(localStorage.getItem('kama_pin_lock') || '{}');
      fails = Number(prev.fails) || 0; level = Number(prev.level) || 0;
    } catch { /* começa do zero */ }
    fails += 1;
    let until = 0;
    if (fails >= 5) {
      until = Date.now() + Math.min(30_000 * 2 ** level, 15 * 60_000);
      level += 1; fails = 0; setLockUntil(until);
    }
    try { localStorage.setItem('kama_pin_lock', JSON.stringify({ fails, level, until })); }
    catch { /* trava vale nesta visita */ }
    return until;
  };
  const clearPinFailures = () => {
    setLockUntil(0);
    try { localStorage.removeItem('kama_pin_lock'); } catch { /* ok */ }
  };
  const pinLockedOut = lockUntil > Date.now();
  const lockWaitSeconds = Math.max(1, Math.ceil((lockUntil - Date.now()) / 1000));

  const handleVerify = async () => {
    if (pinLockedOut) {
      setStatusMsg({ text: `Muitas tentativas. Aguarde ${lockWaitSeconds}s e tente de novo.` });
      return;
    }
    if (await onVerifyPin(enteredPin)) {
      clearPinFailures();
      setStatusMsg(null);
      setEnteredPin('');
      onUnlockSuccess();
      onClose();
    } else {
      const until = registerPinFailure();
      setStatusMsg({ text: until
        ? 'Muitas tentativas. Aguarde um pouco e tente de novo.'
        : 'Senha/PIN incorreto. Tente novamente.' });
      setEnteredPin('');
    }
  };

  const handleSave = async () => {
    if (hasPin && !(await onVerifyPin(currentPinCheck))) {
      setStatusMsg({ text: 'Digite o PIN atual correto para alterar.' });
      return;
    }
    if (newPin.length < 4) {
      setStatusMsg({ text: 'O novo PIN deve conter de 4 a 6 números.' });
      return;
    }
    await onSavePin(newPin);
    setIsConfiguring(false);
    setStatusMsg({ text: 'Novo PIN salvo com sucesso!', isSuccess: true });
    setTimeout(() => {
      setStatusMsg(null);
      onClose();
    }, 1000);
  };

  const handleRemovePin = async () => {
    if (!(await onVerifyPin(currentPinCheck))) {
      setStatusMsg({ text: 'Digite o PIN atual acima para remover o bloqueio.' });
      return;
    }
    await onSavePin('');
    clearPinFailures();
    setStatusMsg({ text: 'PIN removido com sucesso!', isSuccess: true });
    setTimeout(() => {
      setStatusMsg(null);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"> <div className="card-pergaminho p-5 border-2 border-[#E9C987] max-w-xs w-full space-y-4 text-center"> <div className="w-12 h-12 mx-auto rounded-full bg-[#6D1629] flex items-center justify-center text-white shadow-md"> <KeyRound className="w-6 h-6 text-[#F3D9A0]" /> </div> <h3 className="font-cinzel text-base font-bold text-[#38101C]"> {isConfiguring
            ? hasPin
              ? 'ALTERAR PIN DE SEGURANÇA' : 'CONFIGURAR PIN DISCRETO' : isLockedScreen
              ? 'DIGITE SEU PIN DE ACESSO' : 'SEGURANÇA POR PIN'}
        </h3> {statusMsg && (
          <p
            className={`text-[11px] font-bold font-sans ${
              statusMsg.isSuccess ? 'text-emerald-700' : 'text-red-700' }`}
          > {statusMsg.text}
          </p> )}

        {isConfiguring ? (
          <div className="space-y-2"> {hasPin && (
              <input
                type="password" inputMode="numeric" maxLength={6}
                value={currentPinCheck}
                onChange={(e) => setCurrentPinCheck(sanitizePin(e.target.value))}
                placeholder="PIN atual" className="w-full text-center tracking-widest text-base py-2 bg-[#FFFAF0] border border-[#E9C987]/60 rounded-xl text-[#38101C] focus:outline-none" /> )}
            <input
              type="password" inputMode="numeric" maxLength={6}
              value={newPin}
              onChange={(e) => setNewPin(sanitizePin(e.target.value))}
              onKeyDown={(e) => e.key === 'Enter' && void handleSave()}
              placeholder="Novo PIN (4 a 6 números)" className="w-full text-center tracking-widest text-lg py-2 bg-[#FFFAF0] border border-[#E9C987]/60 rounded-xl text-[#38101C] focus:outline-none" /> <button
              onClick={() => void handleSave()}
              className="w-full py-2 bg-[#6D1629] text-white font-cinzel font-bold text-xs rounded-xl hover:bg-[#9C2740] transition" > Salvar PIN de Segurança
            </button> {hasPin && (
              <button
                onClick={() => void handleRemovePin()}
                className="text-[10px] text-red-800 hover:text-red-950 underline block mx-auto pt-1" > Desativar proteção por PIN
              </button> )}
          </div> ) : isLockedScreen ? (
          <div className="space-y-2"> <input
              type="password" inputMode="numeric" maxLength={6}
              value={enteredPin}
              onChange={(e) => setEnteredPin(sanitizePin(e.target.value))}
              onKeyDown={(e) => e.key === 'Enter' && void handleVerify()}
              placeholder="••••" className="w-full text-center tracking-widest text-xl py-2 bg-[#FFFAF0] border border-[#E9C987]/60 rounded-xl text-[#38101C] focus:outline-none" /> <button
              onClick={() => void handleVerify()}
              className="w-full py-2 bg-[#6D1629] text-white font-cinzel font-bold text-xs rounded-xl hover:bg-[#9C2740] transition" > Destravar Aplicativo
            </button> </div> ) : (
          <div className="space-y-2.5"> {onLockNow && (
              <button
                onClick={() => {
                  onLockNow();
                  onClose();
                }}
                className="w-full py-2.5 bg-[#6D1629] text-[#F3D9A0] font-cinzel font-bold text-xs rounded-xl hover:bg-[#9C2740] transition flex items-center justify-center gap-1.5 shadow" > <Lock className="w-3.5 h-3.5" /> Trancar Aplicativo Agora
              </button> )}
            <button
              onClick={() => {
                setStatusMsg(null);
                setIsConfiguring(true);
              }}
              className="w-full py-2 bg-[#EAD8B5] hover:bg-[#DFC699] text-[#38101C] font-cinzel font-bold text-xs rounded-xl transition" > Alterar ou Remover PIN
            </button> </div> )}

        {!isLockedScreen && (
          <button
            onClick={onClose}
            className="text-xs text-[#7A3B47] hover:text-[#38101C] font-medium transition" > Cancelar
          </button> )}
      </div> </div> );
};
