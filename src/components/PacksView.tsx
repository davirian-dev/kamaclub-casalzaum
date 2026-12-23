import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Cake, Check, ChevronLeft, EyeOff, HeartHandshake, Lock, Plane, RotateCcw, SkipForward, Sparkles } from 'lucide-react';
import { THEMED_PACKS, FREE_CARDS_PER_PACK, ThemedPack } from '../data/themedPacks';
import { useShuffleDeck } from '../utils/deck';
import { track } from '../utils/analytics';
import { neutralGender } from '../utils/pronouns';
import { ComoJogarBox } from './ComoJogarBox';

// Etapa 3: pacotes temáticos VIP (aniversário, viagem, reconciliação).
// Prévia grátis honesta: 3 cartas por pacote; o resto é do VIP Vitalício
// já existente. Baralho sem repetir por pacote, salvo neste aparelho
// (mesmo shuffle bag dos outros modos). Pontos só na primeira vez que a
// carta é cumprida neste aparelho (sem farm); rodada avança junto.

const PACK_ICONS: Record<ThemedPack['id'], typeof Cake> = {
  aniversario: Cake,
  viagem: Plane,
  reconciliacao: HeartHandshake,
};

const SCORED_KEY = 'kama_pack_scored';

function readScored(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SCORED_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

interface PacksViewProps {
  isVip: boolean;
  onOpenVipModal: () => void;
  /** carta cumprida: pontos (0 se já pontuou) e se avança a rodada */
  onCompleteCard: (points: number, advanceRound: boolean) => void;
  onNotify?: (msg: string) => void;
}

export const PacksView: React.FC<PacksViewProps> = ({ isVip, onOpenVipModal, onCompleteCard, onNotify }) => {
  const [selectedId, setSelectedId] = useState<ThemedPack['id'] | null>(null);
  const pack = THEMED_PACKS.find((p) => p.id === selectedId) || null;

  const openPack = (id: ThemedPack['id']) => {
    track('pack_open');
    setSelectedId(id);
  };

  return (
    <section aria-label="Pacotes temáticos" className="card-pergaminho p-4 mb-3.5 text-left space-y-3 border-2 border-[#E9C987]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-cinzel text-xs font-bold tracking-[0.18em] text-[#6D1629] flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" aria-hidden /> PACOTES TEMÁTICOS
        </h2>
        <span className="text-[11px] font-bold text-[#6D1629] shrink-0">
          {isVip ? 'VIP: tudo liberado' : `${FREE_CARDS_PER_PACK} cartas grátis por pacote`}
        </span>
      </div>

      <ComoJogarBox
        id="pacotes"
        title="Pacotes Temáticos"
        steps={[
          'Escolha um pacote pela ocasião: aniversário, viagem ou reconciliação.',
          'As cartas saem em ordem, da leve pra picante, sem repetir. Cumpriram? Marquem pra pontuar e avançar.',
          'Grátis joga as 3 primeiras de cada pacote; o resto é do VIP Vitalício.',
        ]}
      />
      {!pack && (
        <>
          <p className="text-[13px] text-[#6D3542] font-serif leading-relaxed">
            Ocasiões especiais com cartas próprias, do leve ao picante, sem repetir até acabar o
            baralho. {isVip
              ? 'Como VIP, os três pacotes estão completos pra vocês.'
              : `Experimentem ${FREE_CARDS_PER_PACK} cartas de cada pacote de graça; o pacote completo faz parte do VIP Vitalício.`}
          </p>
          <div className="space-y-2">
            {THEMED_PACKS.map((p) => {
              const Icon = PACK_ICONS[p.id];
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openPack(p.id)}
                  className="w-full min-h-[56px] text-left px-3.5 py-3 bg-[#FBF4E4] hover:bg-[#F3E5C3] border border-[#E9C987]/70 rounded-2xl transition flex items-center gap-3"
                >
                  <span className="shrink-0 w-10 h-10 rounded-full bg-[#6D1629] text-[#F3D9A0] flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-serif text-[15px] font-semibold text-[#38101C] leading-snug">
                      {p.title}
                    </span>
                    <span className="block text-[12px] text-[#6D3542] font-serif leading-snug">{p.tagline}</span>
                    <span className="block text-[11px] font-bold text-[#B98A3E] mt-0.5">
                      {p.cards.length} cartas · {isVip ? 'completo no VIP ✓' : `${FREE_CARDS_PER_PACK} grátis + ${p.cards.length - FREE_CARDS_PER_PACK} VIP`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {pack && (
        <PackPlayer
          key={pack.id}
          pack={pack}
          isVip={isVip}
          onBack={() => setSelectedId(null)}
          onOpenVipModal={onOpenVipModal}
          onCompleteCard={onCompleteCard}
          onNotify={onNotify}
        />
      )}
    </section>
  );
};

interface PackPlayerProps {
  pack: ThemedPack;
  isVip: boolean;
  onBack: () => void;
  onOpenVipModal: () => void;
  onCompleteCard: (points: number, advanceRound: boolean) => void;
  onNotify?: (msg: string) => void;
}

const PackPlayer: React.FC<PackPlayerProps> = ({ pack, isVip, onBack, onOpenVipModal, onCompleteCard, onNotify }) => {
  const pool = useMemo(
    () => (isVip ? pack.cards : pack.cards.filter((c) => c.free)),
    [pack, isVip]
  );
  const deck = useShuffleDeck(`pack-${pack.id}`, pool, { order: (c) => c.level });
  const card = deck.current;
  const [scored, setScored] = useState<string[]>(() => readScored());
  const [finished, setFinished] = useState(false);
  // Hook junto dos outros, antes de qualquer retorno antecipado: o deck
  // começa sem carta (sorteia no efeito) e o 1º render cai no retorno
  // abaixo; hook depois dele mudava a ordem entre renders (React #310,
  // tela branca ao abrir pacote — corrigido em 23/12/2026).
  const doneLockRef = useRef(0);

  // Última carta do ciclo: mostra a tela de fim em vez de repetir em silêncio
  const advance = () => {
    if (deck.remaining <= 1) setFinished(true);
    else deck.next();
  };

  // Carta exibida (agregado, sem identificar pacote nem carta).
  useEffect(() => {
    if (card) track('pack_card');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id]);

  if (!card) return <div className="bg-[#FBF4E4] border border-[#E9C987] rounded-2xl p-4 text-center text-sm text-[#6D3542] font-serif">Todas as cartas deste pacote foram tiradas e não voltam sozinhas. <button type="button" onClick={onBack} className="font-bold underline">Voltar aos pacotes</button></div>;
  const alreadyScored = scored.includes(card.id);
  const lockedCount = pack.cards.length - FREE_CARDS_PER_PACK;

  const handleDone = () => {
    const now = Date.now();
    if (now - doneLockRef.current < 800) return;
    doneLockRef.current = now;
    if (!alreadyScored) {
      const next = [...scored, card.id];
      setScored(next);
      try { localStorage.setItem(SCORED_KEY, JSON.stringify(next)); } catch { /* vale nesta visita */ }
      onCompleteCard(card.points, true);
      onNotify?.(`Carta do pacote feita! +${card.points} pontos e rodada avançada.`);
    } else {
      onCompleteCard(0, false);
      onNotify?.('Carta feita de novo — essa já pontuou neste aparelho.');
    }
    advance();
  };

  const handleVipClick = () => {
    track('pack_vip_click');
    onOpenVipModal();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-2 -ml-2 text-[12px] font-cinzel font-bold text-[#6D1629] flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden /> Pacotes
        </button>
        <span className="text-[11px] font-bold text-[#6D3542] text-right">
          {finished ? `${deck.total} de ${deck.total}` : `${deck.remaining} de ${deck.total}`} neste ciclo
        </span>
      </div>

      <div>
        <h3 className="font-serif text-lg font-semibold text-[#38101C] leading-snug">{pack.title}</h3>
        <p className="text-[12px] text-[#6D3542] font-serif leading-snug">
          {isVip
            ? `Pacote completo: ${pack.cards.length} cartas, sem repetir até acabar o baralho.`
            : `Prévia grátis: ${FREE_CARDS_PER_PACK} de ${pack.cards.length} cartas. As outras ${lockedCount} são do VIP.`}
        </p>
      </div>

{finished ? (
        <div className="bg-[#FBF4E4] border-2 border-[#E9C987] rounded-2xl p-5 text-center space-y-3">
          <Sparkles className="w-8 h-8 mx-auto text-[#6D1629]" aria-hidden />
          <h4 className="font-serif text-xl font-semibold text-[#38101C]">
            {isVip ? 'Vocês fecharam o pacote!' : 'Fim da prévia grátis'}
          </h4>
          <p className="text-[14px] text-[#6D3542] font-serif leading-relaxed">
            {isVip
              ? `As ${pack.cards.length} cartas de ${pack.title} passaram sem repetir. Reiniciem o baralho pra jogar de novo (as banidas continuam fora).`
              : `Vocês viram as ${FREE_CARDS_PER_PACK} cartas grátis de ${pack.title}. As outras ${lockedCount}, incluindo os níveis picante e bem picante, estão no VIP Vitalício (R$ 29,90, pagamento único, sem mensalidade).`}
          </p>
          {!isVip && (
            <button type="button" onClick={handleVipClick}
              className="w-full min-h-[48px] py-2.5 px-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold transition shadow">
              Liberar o pacote completo no VIP
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => { deck.reset(); setFinished(false); }}
              className="min-h-[44px] py-2 px-3 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/60 rounded-xl text-[11px] font-cinzel font-bold">
              {isVip ? 'Jogar de novo' : 'Rever as grátis'}
            </button>
            <button type="button" onClick={onBack}
              className="min-h-[44px] py-2 px-3 text-[#6D3542] rounded-xl text-[11px] font-cinzel font-bold">
              Voltar aos pacotes
            </button>
          </div>
        </div>
      ) : (<>
      <article className="bg-[#FBF4E4] border border-[#E9C987]/70 rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-cinzel font-bold tracking-[0.18em] text-[#B98A3E]">
            NÍVEL {card.level} · {card.level === 1 ? 'LEVE' : card.level === 2 ? 'PICANTE' : 'BEM PICANTE'}
            {!isVip ? ' · PRÉVIA GRÁTIS' : ''}
          </span>
          <span className="text-[11px] font-bold text-[#6D1629] shrink-0">
            {alreadyScored ? 'já pontuou' : `+${card.points} pts`}
          </span>
        </div>
        <h4 className="font-serif text-xl font-semibold text-[#38101C] leading-snug">{card.title}</h4>
        <p className="text-[15px] text-[#6D3542] font-serif leading-relaxed">{neutralGender(card.text)}</p>
        <p className="text-[11px] text-[#6D3542]/80 font-serif">
          Consentimento sempre: qualquer um pode pular ou parar, sem punição e sem cobrança.
        </p>
      </article>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleDone}
          className="min-h-[48px] py-2.5 px-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold transition shadow flex items-center justify-center gap-1.5"
        >
          <Check className="w-4 h-4" aria-hidden /> Fizemos{alreadyScored ? '' : ` (+${card.points})`}
        </button>
        <button
          type="button"
          onClick={advance}
          className="min-h-[48px] py-2.5 px-3 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/60 rounded-xl text-xs font-cinzel font-bold transition flex items-center justify-center gap-1.5"
        >
          <SkipForward className="w-4 h-4" aria-hidden /> Pular sem punição
        </button>
        <button
          type="button"
          onClick={() => { if (deck.remaining <= 1) setFinished(true); else deck.banCurrent(); onNotify?.('Carta tirada deste baralho até o próximo reinício.'); }}
          className="min-h-[44px] py-2 px-3 text-[#6D3542] rounded-xl text-[11px] font-cinzel font-bold flex items-center justify-center gap-1.5"
        >
          <EyeOff className="w-3.5 h-3.5" aria-hidden /> Não curtimos
        </button>
        <button
          type="button"
          onClick={() => { deck.reset(); setFinished(false); onNotify?.('Baralho do pacote reiniciado (cartas banidas continuam fora).'); }}
          className="min-h-[44px] py-2 px-3 text-[#6D3542] rounded-xl text-[11px] font-cinzel font-bold flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden /> Reiniciar baralho
        </button>
      </div>

      </>)}
      {!isVip && !finished && (
        <div className="border-2 border-dashed border-[#E9C987] rounded-2xl p-3.5 space-y-2 bg-[#6D1629]/5">
          <p className="text-[13px] text-[#38101C] font-serif leading-relaxed flex gap-2">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#6D1629]" aria-hidden />
            <span>
              <strong>{lockedCount} cartas deste pacote estão no VIP</strong> — incluindo os níveis
              picante e bem picante. O VIP Vitalício (R$ 29,90, pagamento único) libera os três
              pacotes completos e todo o resto do app, sem mensalidade.
            </span>
          </p>
          <button
            type="button"
            onClick={handleVipClick}
            className="w-full min-h-[48px] py-2.5 px-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold transition shadow"
          >
            Desbloquear pacotes no VIP
          </button>
        </div>
      )}
    </div>
  );
};
