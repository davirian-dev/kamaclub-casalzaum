import React, { useState } from 'react';
import { Crown, Check, ExternalLink, ShieldAlert, Sparkles, Copy } from 'lucide-react';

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
  const [isLoadingCheckout, setIsLoadingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const pixKey = '71981223348'; // Chave Pix Oficial de Ativação do Davi Rian / Marina

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(pixKey);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = pixKey;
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
      setCheckoutError('Não foi possível copiar automaticamente. Copie a chave manualmente: ' + pixKey);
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
            <Check className="w-3.5 h-3.5 text-emerald-700" />
            150+ Posições detalhadas com ilustrações
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700" />
            Módulos especiais: Ménage, Swing e LGBTQIA+
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700" />
            Jogo da Garrafa +18 & Verdade ou Desafio Extremo
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700" />
            200+ Lugares & Cartas românticas de ideias
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-700" />
            Bloqueio com PIN & Acesso vitalício sem mensalidade
          </div>
        </div>

        {/* Oferta Mercado Pago (Marina) / Pix Direto */}
        <div className="bg-[#EEDBB7] p-3 rounded-xl border border-[#AA8010]/40 space-y-2">
          <span className="text-[10px] text-[#5C2B1D] font-bold block uppercase tracking-wider">
            Pagamento Único via Pix (Mercado Pago):
          </span>
          <div className="text-2xl font-bold font-cinzel text-[#8A0E26]">
            R$ 29,90 <span className="text-xs font-sans text-[#5C2B1D]">/ Vitalício</span>
          </div>

          <div className="bg-white p-2 rounded-lg border border-[#D4AF37]/60 flex items-center justify-between text-xs font-mono text-[#2E0B12]">
            <span className="truncate mr-2 font-bold">{pixKey}</span>
            <button
              onClick={handleCopy}
              className="px-2.5 py-1 bg-[#8A0E26] text-white rounded text-[10px] font-sans font-bold flex items-center gap-1 hover:bg-[#A31230] transition flex-shrink-0"
            >
              <Copy className="w-3 h-3" />
              {copiedPix ? 'Copiado!' : 'Copiar Chave'}
            </button>
          </div>
          <span className="text-[10px] text-[#5C2B1D] block">
            Nome do favorecido: Marina / Davi Rian (Mercado Pago)
          </span>
        </div>

        {/* Botão de Checkout Mercado Pago */}
        <div className="space-y-2 pt-1">
          {checkoutError && (
            <div className="bg-red-950/80 border border-red-400/50 text-red-100 text-[11px] rounded-xl p-2 text-left">
              <ShieldAlert className="w-3.5 h-3.5 inline mr-1 text-amber-300" />
              {checkoutError}
            </div>
          )}

          <button
            onClick={handleCheckoutMercadoPago}
            disabled={isVip || isLoadingCheckout}
            className="w-full py-2.5 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 text-black font-cinzel font-bold text-xs rounded-xl shadow-lg hover:brightness-110 disabled:opacity-60 transition flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            {isVip
              ? 'VOCÊ JÁ É VIP (ATIVO)'
              : isLoadingCheckout
              ? 'CONECTANDO MERCADO PAGO...'
              : 'PAGAR COM MERCADO PAGO (PIX / CARTÃO)'}
          </button>

          <button
            onClick={onClose}
            className="text-xs text-[#6E3C2B] hover:text-[#2E0B12] font-medium block mx-auto transition"
          >
            Fechar e Continuar no Modo Degustação
          </button>
        </div>
      </div>
    </div>
  );
};
