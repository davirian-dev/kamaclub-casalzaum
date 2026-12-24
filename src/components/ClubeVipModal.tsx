import React, { useEffect, useRef, useState } from 'react';
import { Crown, Check, ShieldAlert, Sparkles, CreditCard, Copy, KeyRound, Smartphone, X } from 'lucide-react';
import { track } from '../utils/analytics';
import { ShareButtons } from './ShareButtons';
import { copyTextToClipboard } from '../utils/share';

interface ClubeVipModalProps {
  isOpen: boolean;
  onClose: () => void;
  isVip: boolean;
  /** Código de restauração guardado neste aparelho (kama_vip_code). */
  vipCode: string;
  /** Origem do VIP neste aparelho: 'pago' | 'cortesia' | '' (legado). */
  vipSource?: string;
  /** Restauração confirmada pelo servidor: ativa VIP + guarda o código
   *  (cortesia não guarda código nenhum, só a marca de origem). */
  onVipRestored: (code: string, source?: 'pago' | 'cortesia') => void;
  /** Código emitido a partir do ID do pagamento: só guardar/mostrar. */
  onRestoreCodeSaved: (code: string) => void;
}

export const ClubeVipModal: React.FC<ClubeVipModalProps> = ({
  isOpen,
  onClose,
  isVip,
  vipCode,
  vipSource = '',
  onVipRestored,
  onRestoreCodeSaved
}) => {
  const [isLoadingCheckout, setIsLoadingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [restoreInput, setRestoreInput] = useState('');
  const [restoreBusy, setRestoreBusy] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [paymentIdInput, setPaymentIdInput] = useState('');
  const [payerEmailInput, setPayerEmailInput] = useState('');
  const [issueBusy, setIssueBusy] = useState(false);
  const [issueMsg, setIssueMsg] = useState<string | null>(null);
  const wasOpenRef = useRef(false);
  const restoreMsgRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) track('vip_modal_open');
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  // Aviso de restauração precisa aparecer na tela: o modal rola e a
  // mensagem nasce abaixo do botão (23/12/2026: código inválido parecia
  // não responder). Rola até ela quando surge.
  useEffect(() => {
    if (restoreMsg) restoreMsgRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [restoreMsg]);

  if (!isOpen) return null;

  const handleCheckoutMercadoPago = async () => {
    if (isVip || isLoadingCheckout) return;
    track('vip_checkout_click');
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
      // Nonce prova no retorno que este aparelho iniciou a compra;
      // é o que autoriza emitir o código de restauração.
      if (data?.checkout_nonce) {
        try { localStorage.setItem('kama_checkout_nonce', data.checkout_nonce); } catch { /* segue */ }
      }
      window.location.href = data.init_point;
    } catch (err: any) {
      setCheckoutError(err?.message || 'Erro ao conectar com o Mercado Pago.');
    } finally {
      setIsLoadingCheckout(false);
    }
  };

  const handleCopyCode = async () => {
    // Fallback sem Clipboard API (WebView/Firefox antigo): textarea+copy.
    if (await copyTextToClipboard(vipCode)) {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2500);
    }
    /* se nem o fallback copiar, o código segue visível pra copiar na mão */
  };

  const handleRestore = async () => {
    const code = restoreInput.trim();
    if (!code || restoreBusy) return;
    setRestoreBusy(true);
    setRestoreMsg(null);
    try {
      const res = await fetch('/api/mercadopago/restore-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore', code })
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok && data?.vip_source === 'cortesia') {
        // Cortesia do dono: libera igual, mas NÃO conta como venda no funil.
        track('vip_courtesy_activated');
        onVipRestored('', 'cortesia');
        setRestoreInput('');
        setRestoreMsg({ ok: true, text: 'VIP liberado neste aparelho. Bem-vindos de volta!' });
      } else if (res.ok && data?.ok && data?.restore_code) {
        track('vip_restore_success');
        track('vip_activated');
        onVipRestored(data.restore_code, 'pago');
        setRestoreInput('');
        setRestoreMsg({ ok: true, text: 'VIP restaurado neste aparelho. Bem-vindos de volta!' });
      } else {
        track('vip_restore_fail');
        setRestoreMsg({
          ok: false,
          text: data?.error || 'Não foi possível confirmar. Confira o código e tente de novo.'
        });
      }
    } catch {
      track('vip_restore_fail');
      setRestoreMsg({ ok: false, text: 'Sem conexão para confirmar agora. Tente de novo em instantes.' });
    } finally {
      setRestoreBusy(false);
    }
  };

  const handleIssueFromPaymentId = async () => {
    const paymentId = paymentIdInput.replace(/\D/g, '');
    if (!paymentId || issueBusy) return;
    setIssueBusy(true);
    setIssueMsg(null);
    try {
      const res = await fetch('/api/mercadopago/restore-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'issue', payment_id: paymentId, payer_email: payerEmailInput.trim() })
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok && data?.restore_code) {
        onRestoreCodeSaved(data.restore_code);
        setPaymentIdInput('');
        setPayerEmailInput('');
      } else {
        setIssueMsg(data?.error || 'Não foi possível confirmar esse pagamento.');
      }
    } catch {
      setIssueMsg('Sem conexão para confirmar agora. Tente de novo em instantes.');
    } finally {
      setIssueBusy(false);
    }
  };

  return (
    <div data-no-tap-sound className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/85 backdrop-blur-md"> <div className="card-pergaminho p-5 border-2 border-[#E9C987] max-w-sm md:max-w-md w-full space-y-4 text-center relative max-h-[90vh] overflow-y-auto">
        <button type="button" onClick={onClose} aria-label="Fechar"
          className="sticky top-0 float-right -mr-2 -mt-2 z-10 w-11 h-11 rounded-full bg-[#38101C] text-[#F3D9A0] grid place-items-center shadow-lg border border-[#E9C987]/50">
          <X className="w-5 h-5" />
        </button> {/* Cabeçalho VIP */}
        <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-tr from-[#C99B4E] to-[#F3D9A0] p-0.5 shadow-lg shadow-amber-500/30 flex items-center justify-center"> <Crown className="w-8 h-8 text-black" /> </div> <div> <h2 className="font-cinzel text-lg font-bold text-[#38101C]"> CLUBE DO CASALZÃO VIP
          </h2> <p className="text-xs text-[#7A3B47] font-serif"> Acesso Completo &amp; Sem Limites ao Kama &amp; Desafios
          </p> </div> {/* Benefícios Liberados */}
        <div className="bg-[#FFFAF0] p-3 rounded-xl border border-[#E9C987]/50 text-left space-y-1.5 text-xs text-[#38101C]"> <div className="flex items-center gap-1.5 font-medium"> <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" /> 198 posições VIP do guia (65 já são grátis, incluindo amostra solo, ménage e troca) com ilustração em cada uma
          </div> <div className="flex items-center gap-1.5 font-medium"> <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" /> Módulos especiais: Ménage, Swing e LGBTQIA+
          </div> <div className="flex items-center gap-1.5 font-medium"> <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" /> Jogo da Garrafa +18 &amp; Verdade ou Desafio Extremo
          </div> <div className="flex items-center gap-1.5 font-medium"> <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" /> Lugares, ideias, fetiches e matches do casal liberados
          </div> <div className="flex items-center gap-1.5 font-medium"> <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" /> Um paga, os dois jogam: código de restauração ativa o VIP também no aparelho do par, sem pagar de novo
          </div> </div> {/* Oferta Checkout Pro Mercado Pago */}
        <div className="bg-[#EEDCAE] p-3.5 rounded-xl border border-[#B98A3E]/40 space-y-2.5"> <span className="text-[10px] text-[#6D3542] font-bold block uppercase tracking-wider"> Pagamento Único • Liberação Automática na Hora:
          </span> <div className="text-2xl font-bold font-cinzel text-[#6D1629]"> R$ 29,90 <span className="text-xs font-sans text-[#6D3542]">/ Vitalício</span> </div> {isVip ? (
            <div className="bg-emerald-900/15 border border-emerald-700/40 rounded-lg p-2 text-xs font-bold text-emerald-900"> ✓ Seu Acesso VIP Vitalício está ativo!
            </div> ) : (
            <div className="space-y-2 pt-1"> <button
                onClick={handleCheckoutMercadoPago}
                disabled={isLoadingCheckout}
                className="w-full min-h-[48px] py-3 bg-gradient-to-r from-[#6D1629] via-[#B2334D] to-[#6D1629] text-[#F3D9A0] font-cinzel font-bold text-xs rounded-xl shadow-lg hover:brightness-110 disabled:opacity-60 transition flex items-center justify-center gap-1.5 border border-[#E9C987]/50" > <CreditCard className="w-4 h-4" /> {isLoadingCheckout
                  ? 'ABRINDO MERCADO PAGO...' : 'LIBERAR VIP PELO MERCADO PAGO'}
              </button> <p className="text-[11px] text-[#6D3542] font-serif leading-snug"> Garantia de 7 dias com reembolso (CDC art. 49). Pagamento 100% verificado pelo Mercado Pago. Assim que aprovar, você retorna ao app com o VIP liberado automaticamente — e recebe um código de restauração para não perder o VIP ao trocar de aparelho. Atenção: na navegação anônima/privada, o VIP some ao fechar a janela — guarde o código de restauração ou compre fora da anônima.
              </p> </div> )}
        </div>

        {/* Código de restauração de quem já é VIP */}
        {isVip && vipCode && (
          <div className="bg-[#FFFAF0] p-3.5 rounded-xl border border-[#E9C987]/60 text-left space-y-2">
            <h3 className="font-cinzel text-xs font-bold text-[#38101C] flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#6D1629]" /> SEU CÓDIGO DE RESTAURAÇÃO
            </h3>
            <p className="font-mono text-[13px] font-bold tracking-wide text-[#6D1629] break-all bg-[#EEDCAE]/60 border border-[#B98A3E]/40 rounded-lg px-2.5 py-2 text-center">
              {vipCode}
            </p>
            <button
              type="button"
              onClick={() => void handleCopyCode()}
              className="w-full min-h-[48px] py-2.5 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 transition shadow"
            >
              {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedCode ? 'Código copiado' : 'Copiar código'}
            </button>
            <p className="text-[11px] text-[#6D3542] font-serif leading-snug">
              Guarde em segredo, como uma senha: é com ele que você restaura o VIP em outro
              aparelho ou depois de limpar o navegador — sem conta e sem pagar de novo.
              Quem tiver o código consegue restaurar, então não compartilhe.
            </p>
          </div>
        )}

        {/* VIP de cortesia: sem código guardado no aparelho, por desenho */}
        {isVip && !vipCode && vipSource === 'cortesia' && (
          <div className="bg-[#FFFAF0] p-3.5 rounded-xl border border-[#E9C987]/60 text-left space-y-2">
            <h3 className="font-cinzel text-xs font-bold text-[#38101C] flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#6D1629]" /> VIP DE CORTESIA ATIVO
            </h3>
            <p className="text-[11px] text-[#6D3542] font-serif leading-snug">
              Acesso completo liberado neste aparelho. Para liberar em outro, use o
              mesmo código de cortesia no campo abaixo — ele não fica guardado aqui.
            </p>
          </div>
        )}

        {/* VIP antigo, sem código guardado neste aparelho */}
        {isVip && !vipCode && vipSource !== 'cortesia' && (
          <div className="bg-[#FFFAF0] p-3.5 rounded-xl border border-[#E9C987]/60 text-left space-y-2">
            <h3 className="font-cinzel text-xs font-bold text-[#38101C] flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#6D1629]" /> CÓDIGO DE RESTAURAÇÃO
            </h3>
            <p className="text-[11px] text-[#6D3542] font-serif leading-snug">
              O código nasce na compra. Como o seu VIP foi ativado antes dele existir (ou o
              código não ficou guardado aqui), gere o seu agora com o ID do pagamento que
              está no comprovante do Mercado Pago e o e-mail usado na compra. Sem o ID,
              fale com o suporte do Club Casalzaum com o comprovante.
            </p>
            <label className="block text-[11px] font-bold text-[#6D3542]" htmlFor="kama-payment-id">
              Tenho o ID do pagamento
            </label>
            <input
              id="kama-payer-email"
              type="email"
              autoComplete="email"
              value={payerEmailInput}
              onChange={(e) => setPayerEmailInput(e.target.value)}
              placeholder="E-mail usado na compra"
              aria-label="E-mail usado na compra"
              className="w-full min-h-[48px] bg-white/80 border border-[#E9C987] rounded-xl px-3 text-sm text-[#38101C] placeholder:text-[#7A3B47]/60"
            />
            <div className="flex gap-2">
              <input
                id="kama-payment-id"
                inputMode="numeric"
                autoComplete="off"
                value={paymentIdInput}
                onChange={(e) => setPaymentIdInput(e.target.value)}
                placeholder="Ex.: 12345678901"
                className="flex-1 min-w-0 min-h-[48px] bg-white/80 border border-[#E9C987] rounded-xl px-3 text-sm text-[#38101C] placeholder:text-[#7A3B47]/60"
              />
              <button
                type="button"
                onClick={() => void handleIssueFromPaymentId()}
                disabled={issueBusy || !paymentIdInput.trim() || !payerEmailInput.trim()}
                className="min-h-[48px] px-3.5 bg-[#6D1629] hover:bg-[#9C2740] disabled:opacity-50 text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold transition shadow"
              >
                {issueBusy ? 'Gerando…' : 'Gerar código'}
              </button>
            </div>
            {issueMsg && (
              <p role="status" className="text-[13px] font-bold leading-snug text-[#9C2740] bg-[#FBE9EC] border border-[#E8A7B4] rounded-xl p-2.5">{issueMsg}</p>
            )}
          </div>
        )}

        {/* Já comprei / trocar de aparelho */}
        <div className="bg-[#FFFAF0] p-3.5 rounded-xl border border-[#E9C987]/60 text-left space-y-2">
          <h3 className="font-cinzel text-xs font-bold text-[#38101C] flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-[#6D1629]" /> JÁ COMPREI / TROCAR DE APARELHO
          </h3>
          <p className="text-[11px] text-[#6D3542] font-serif leading-snug">
            Cole seu código de restauração para liberar o VIP neste aparelho, sem pagar de novo. Na navegação anônima/privada ele vale só até fechar a janela.
          </p>
          <label className="sr-only" htmlFor="kama-restore-code">Código de restauração VIP</label>
          <input
            id="kama-restore-code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={restoreInput}
            onChange={(e) => setRestoreInput(e.target.value)}
            placeholder="KAMA-XXXX-XXXX-…"
            className="w-full min-h-[48px] bg-white/80 border border-[#E9C987] rounded-xl px-3 font-mono text-sm text-[#38101C] placeholder:text-[#7A3B47]/60"
          />
          <button
            type="button"
            onClick={() => void handleRestore()}
            disabled={restoreBusy || !restoreInput.trim()}
            className="w-full min-h-[48px] py-2.5 bg-[#EEDCAE] hover:bg-[#DEC79B] disabled:opacity-50 text-[#38101C] border border-[#B98A3E]/50 rounded-xl text-xs font-cinzel font-bold transition"
          >
            {restoreBusy ? 'Confirmando…' : 'Restaurar meu VIP'}
          </button>
          {restoreMsg && (
            <p
              ref={restoreMsgRef}
              role="status"
              className={`text-[13px] font-bold leading-snug rounded-xl border p-2.5 ${restoreMsg.ok ? 'text-emerald-900 bg-emerald-50 border-emerald-300' : 'text-[#9C2740] bg-[#FBE9EC] border-[#E8A7B4]'}`}
            >
              {restoreMsg.text}
            </p>
          )}
        </div>

        <div className="space-y-2 pt-0.5"> {checkoutError && (
            <div className="bg-red-950/85 border border-red-400/50 text-red-100 text-[11px] rounded-xl p-2.5 text-left"> <ShieldAlert className="w-3.5 h-3.5 inline mr-1 text-amber-300" /> {checkoutError}
            </div> )}

          {isVip && (
            <div className="w-full py-2.5 kama-gold-btn font-cinzel font-bold text-xs rounded-xl flex items-center justify-center gap-1.5"> <Sparkles className="w-4 h-4" /> VOCÊ JÁ É VIP VITALÍCIO
            </div> )}

          <ShareButtons compact />

          <button
            onClick={onClose}
            className="text-xs text-[#7A3B47] hover:text-[#38101C] font-medium block mx-auto transition min-h-[48px] px-4" > Fechar
          </button> </div> </div> </div> );
};
