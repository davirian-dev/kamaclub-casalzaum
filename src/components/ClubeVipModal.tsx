import React, { useState, useEffect, useRef } from 'react';
import { Crown, Check, ShieldAlert, Sparkles, Copy, QrCode, CreditCard, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PendingPixData {
  payment_id: string;
  qr_code: string;
  qr_code_base64: string | null;
  expires_at: string;
}

const PENDING_PIX_KEY = 'kama_pending_pix';
const CHECKOUT_COMING_SOON = false;

function loadSavedPix(): PendingPixData | null {
  try {
    const raw = localStorage.getItem(PENDING_PIX_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingPixData;
    if (!parsed?.payment_id || !parsed?.qr_code || !parsed?.expires_at) return null;
    if (new Date(parsed.expires_at).getTime() <= Date.now()) {
      localStorage.removeItem(PENDING_PIX_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface ClubeVipModalProps {
  isOpen: boolean;
  onClose: () => void;
  isVip: boolean;
  onActivateVip: () => void;
}

export const ClubeVipModal: React.FC<ClubeVipModalProps> = ({
  isOpen,
  onClose,
  isVip,
  onActivateVip
}) => {
  const [copiedPix, setCopiedPix] = useState(false);
  const [isGeneratingPix, setIsGeneratingPix] = useState(false);
  const [isCheckingPix, setIsCheckingPix] = useState(false);
  const [isLoadingCheckout, setIsLoadingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [pixData, setPixData] = useState<PendingPixData | null>(() => loadSavedPix());
  const pollRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen && !isVip) {
      setPixData(loadSavedPix());
    }
  }, [isOpen, isVip]);

  const checkPixPayment = async (paymentId: string, manual = false) => {
    if (isVip) return;
    if (manual) setIsCheckingPix(true);
    try {
      const res = await fetch(
        `/api/mercadopago/verify-payment?payment_id=${encodeURIComponent(paymentId)}`
      );
      const data = await res.json();
      if (data?.approved) {
        localStorage.removeItem(PENDING_PIX_KEY);
        setPixData(null);
        confetti({
          particleCount: 80,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#D4AF37', '#FFDF78', '#8A0E26']
        });
        onActivateVip();
      } else if (manual) {
        setCheckoutError('Pagamento ainda aguardando confirmação do banco. Assim que compensar, liberaremos na hora!');
      }
    } catch {
      if (manual) {
        setCheckoutError('Não foi possível consultar agora. Tente novamente em alguns segundos.');
      }
    } finally {
      if (manual) setIsCheckingPix(false);
    }
  };

  // Polling automático a cada 4s enquanto o modal estiver aberto com um Pix ativo
  useEffect(() => {
    if (!isOpen || isVip || !pixData?.payment_id) {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      return;
    }

    checkPixPayment(pixData.payment_id, false);
    pollRef.current = window.setInterval(() => {
      checkPixPayment(pixData.payment_id, false);
    }, 4000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && pixData?.payment_id) {
        checkPixPayment(pixData.payment_id, false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isOpen, isVip, pixData?.payment_id]);

  if (!isOpen) return null;

  const copyText = async (value: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedPix(true);
      setTimeout(() => setCopiedPix(false), 3000);
    } catch {
      setCheckoutError('Toque e segure no código Pix para copiar manualmente.');
    }
  };

  const handleGeneratePix = async () => {
    if (isVip || isGeneratingPix) return;
    setIsGeneratingPix(true);
    setCheckoutError(null);
    try {
      const res = await fetch('/api/mercadopago/create-pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (!res.ok || !data?.qr_code || !data?.payment_id) {
        throw new Error(data?.error || 'Não foi possível gerar o QR Code Pix.');
      }
      const saved: PendingPixData = {
        payment_id: String(data.payment_id),
        qr_code: data.qr_code,
        qr_code_base64: data.qr_code_base64 || null,
        expires_at: data.expires_at
      };
      localStorage.setItem(PENDING_PIX_KEY, JSON.stringify(saved));
      setPixData(saved);
    } catch (err: any) {
      setCheckoutError(err?.message || 'Erro ao gerar Pix no Mercado Pago.');
    } finally {
      setIsGeneratingPix(false);
    }
  };

  const handleCheckoutMercadoPago = async () => {
    if (isVip) return;
    setIsLoadingCheckout(true);
    setCheckoutError(null);
    try {
      const res = await fetch('/api/mercadopago/create-preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (!res.ok || !data?.init_point) {
        throw new Error(data?.error || 'Não foi possível iniciar o checkout do Mercado Pago.');
      }
      window.location.href = data.init_point;
    } catch (err: any) {
      setCheckoutError(err?.message || 'Erro ao conectar com o Mercado Pago.');
    } finally {
      setIsLoadingCheckout(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/85 backdrop-blur-md">
      <div className="card-pergaminho p-5 border-2 border-[#D4AF37] max-w-sm w-full space-y-4 text-center relative max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho VIP */}
        <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-tr from-amber-600 to-yellow-400 p-0.5 shadow-lg shadow-amber-500/30 flex items-center justify-center">
          <Crown className="w-8 h-8 text-black" />
        </div>

        <div>
          <h2 className="font-cinzel text-lg font-bold text-[#2E0B12]">
            CLUBE DO CASALZÃO VIP
          </h2>
          <p className="text-xs text-[#6E3C2B] font-serif">
            Acesso Completo & Sem Limites ao Kama & Desafios
          </p>
        </div>

        {/* Benefícios Liberados */}
        <div className="bg-[#FCF8EE] p-3 rounded-xl border border-[#D4AF37]/50 text-left space-y-1.5 text-xs text-[#2E0B12]">
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            150 Posições exclusivas com ilustrações fine-art
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            Módulos especiais: Ménage, Swing e LGBTQIA+
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            Jogo da Garrafa +18 & Verdade ou Desafio Extremo
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            200+ Lugares & Cartas românticas de ideias
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            Bloqueio com PIN & Acesso vitalício sem mensalidade
          </div>
        </div>

        {/* Oferta Pix Automático Mercado Pago */}
        <div className="bg-[#EEDBB7] p-3.5 rounded-xl border border-[#AA8010]/40 space-y-2.5">
          <span className="text-[10px] text-[#5C2B1D] font-bold block uppercase tracking-wider">
            Pagamento Único • Liberação Automática na Hora:
          </span>
          <div className="text-2xl font-bold font-cinzel text-[#8A0E26]">
            R$ 29,90 <span className="text-xs font-sans text-[#5C2B1D]">/ Vitalício</span>
          </div>

          {isVip ? (
            <div className="bg-emerald-900/15 border border-emerald-700/40 rounded-lg p-2 text-xs font-bold text-emerald-900">
              ✓ Seu Acesso VIP Vitalício já está ativo neste aparelho!
            </div>
          ) : CHECKOUT_COMING_SOON ? (
            <div className="space-y-2 pt-1">
              <div className="w-full py-2.5 px-3 bg-[#1C0307] text-[#FFDF78] font-cinzel font-bold text-xs rounded-xl border border-[#D4AF37]/60 shadow-inner">
                ⏳ ASSINATURA VIP EM BREVE
              </div>
              <p className="text-[11px] text-[#5C2B1D] font-serif leading-snug">
                Estamos em fase de testes! Em breve você poderá liberar todas as 150 posições e modos +18 diretamente por aqui via Pix ou Cartão.
              </p>
            </div>
          ) : pixData ? (
            <div className="space-y-2.5 pt-1">
              {pixData.qr_code_base64 && (
                <div className="bg-white p-2.5 rounded-xl border border-[#D4AF37] w-44 h-44 mx-auto flex items-center justify-center shadow">
                  <img
                    src={`data:image/png;base64,${pixData.qr_code_base64}`}
                    alt="QR Code Pix Mercado Pago"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <div className="bg-white p-2 rounded-lg border border-[#D4AF37]/60 space-y-1.5">
                <input
                  type="text"
                  readOnly
                  value={pixData.qr_code}
                  onFocus={(e) => e.currentTarget.select()}
                  className="w-full text-[11px] font-mono text-[#2E0B12] bg-transparent focus:outline-none truncate"
                  aria-label="Código Pix Copia e Cola"
                />
                <button
                  onClick={() => copyText(pixData.qr_code)}
                  className="w-full py-2 bg-[#8A0E26] text-[#FFDF78] rounded-lg text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 hover:bg-[#A31230] transition shadow"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedPix ? 'PIX COPIADO! PAGUE NO SEU BANCO' : 'COPIAR PIX COPIA E COLA'}
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#5C2B1D] font-medium">
                <RefreshCw className="w-3 h-3 animate-spin text-[#8A0E26]" />
                <span>Aguardando pagamento... o VIP libera sozinho!</span>
              </div>

              <button
                onClick={() => checkPixPayment(pixData.payment_id, true)}
                disabled={isCheckingPix}
                className="w-full py-1.5 bg-[#FCF8EE] hover:bg-white border border-[#8A0E26]/40 text-[#8A0E26] rounded-lg text-[11px] font-bold transition disabled:opacity-60"
              >
                {isCheckingPix ? 'Verificando no Mercado Pago...' : 'Já paguei! Verificar agora'}
              </button>
            </div>
          ) : (
            <button
              onClick={handleGeneratePix}
              disabled={isGeneratingPix}
              className="w-full py-3 bg-gradient-to-r from-[#8A0E26] via-[#B5173B] to-[#8A0E26] text-[#FFDF78] font-cinzel font-bold text-xs rounded-xl shadow-lg hover:brightness-110 disabled:opacity-60 transition flex items-center justify-center gap-1.5 border border-[#D4AF37]/50"
            >
              <QrCode className="w-4 h-4" />
              {isGeneratingPix ? 'GERANDO QR CODE PIX...' : 'GERAR PIX INSTANTÂNEO (LIBERA NA HORA)'}
            </button>
          )}
        </div>

        {/* Botão Secundário: Cartão de Crédito via Checkout Pro */}
        <div className="space-y-2 pt-0.5">
          {checkoutError && (
            <div className="bg-red-950/85 border border-red-400/50 text-red-100 text-[11px] rounded-xl p-2.5 text-left">
              <ShieldAlert className="w-3.5 h-3.5 inline mr-1 text-amber-300" />
              {checkoutError}
            </div>
          )}

          {!isVip && !CHECKOUT_COMING_SOON && (
            <button
              onClick={handleCheckoutMercadoPago}
              disabled={isLoadingCheckout}
              className="w-full py-2.5 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 text-black font-cinzel font-bold text-xs rounded-xl shadow hover:brightness-110 disabled:opacity-60 transition flex items-center justify-center gap-1.5"
            >
              <CreditCard className="w-4 h-4" />
              {isLoadingCheckout
                ? 'ABRINDO MERCADO PAGO...'
                : 'PAGAR COM CARTÃO DE CRÉDITO'}
            </button>
          )}

          {isVip && (
            <div className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-cinzel font-bold text-xs rounded-xl flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              VOCÊ JÁ É VIP VITALÍCIO
            </div>
          )}

          <button
            onClick={onClose}
            className="text-xs text-[#6E3C2B] hover:text-[#2E0B12] font-medium block mx-auto transition"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
