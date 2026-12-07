import React, { useState } from 'react';
import { Crown, Check, ShieldAlert, Sparkles, CreditCard } from 'lucide-react';

interface ClubeVipModalProps {
  isOpen: boolean;
  onClose: () => void;
  isVip: boolean;
  onActivateVip?: () => void;
}

export const ClubeVipModal: React.FC<ClubeVipModalProps> = ({
  isOpen,
  onClose,
  isVip
}) => {
  const [isLoadingCheckout, setIsLoadingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCheckoutMercadoPago = async () => {
    if (isVip || isLoadingCheckout) return;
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
            Acesso Completo &amp; Sem Limites ao Kama &amp; Desafios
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
            Jogo da Garrafa +18 &amp; Verdade ou Desafio Extremo
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            200+ Lugares &amp; Cartas românticas de ideias
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            Bloqueio com PIN &amp; Acesso vitalício sem mensalidade
          </div>
        </div>

        {/* Oferta Checkout Pro Mercado Pago */}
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
          ) : (
            <div className="space-y-2 pt-1">
              <button
                onClick={handleCheckoutMercadoPago}
                disabled={isLoadingCheckout}
                className="w-full py-3 bg-gradient-to-r from-[#8A0E26] via-[#B5173B] to-[#8A0E26] text-[#FFDF78] font-cinzel font-bold text-xs rounded-xl shadow-lg hover:brightness-110 disabled:opacity-60 transition flex items-center justify-center gap-1.5 border border-[#D4AF37]/50"
              >
                <CreditCard className="w-4 h-4" />
                {isLoadingCheckout
                  ? 'ABRINDO MERCADO PAGO...'
                  : 'ASSINAR VIP PELO MERCADO PAGO'}
              </button>
              <p className="text-[11px] text-[#5C2B1D] font-serif leading-snug">
                Pagamento 100% verificado pelo Mercado Pago. Assim que aprovar, você retorna ao app com o VIP liberado automaticamente.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-2 pt-0.5">
          {checkoutError && (
            <div className="bg-red-950/85 border border-red-400/50 text-red-100 text-[11px] rounded-xl p-2.5 text-left">
              <ShieldAlert className="w-3.5 h-3.5 inline mr-1 text-amber-300" />
              {checkoutError}
            </div>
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
