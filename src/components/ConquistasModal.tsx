import React, { useState, useEffect } from 'react';
import {
  Trophy, Award, Flame, MapPin, Heart, X, CheckCircle, Wine, Crown, Map,
  Sparkles, Flower2, Zap, Gift, Eye, RefreshCw, Coins
} from 'lucide-react';
import { ComoJogarBox } from './ComoJogarBox';

const CONQUISTA_ICONS: Record<string, typeof Trophy> = { Wine, Flame, Crown, Map, Trophy, MapPin, Heart, Sparkles, Flower2, Zap };

type ConquistaCategory = 'Todas' | 'Romântico' | 'Simulação' | 'Locais' | 'Íntimo';

// Recompensa real de cada conquista, resgatável 1 única vez (sem farm):
// - coringa: 1 coringa grátis (pular carta sem punição)
// - surpresa: carta surpresa entra no baralho
// - previa: prévia de pacote (espiar conteúdo antes de liberar)
// Quem entrega é o pai, via onClaimReward(id da conquista) — o mapa
// id -> tipo está em REWARD_BY_ID abaixo e deve ser espelhado lá.
type RewardType = 'coringa' | 'surpresa' | 'previa';

const REWARD_META: Record<RewardType, { label: string; icon: typeof Gift }> = {
  coringa: { label: '1 coringa grátis', icon: RefreshCw },
  surpresa: { label: 'Carta surpresa no baralho', icon: Gift },
  previa: { label: 'Prévia de pacote', icon: Eye }
};

const CLAIMED_KEY = 'kama_claimed_rewards';
const CORINGA_COST = 100; // 100 pts = 1 coringa na seção "Trocar pontos"

interface Conquista {
  id: string;
  title: string;
  desc: string;
  icon: string;
  category: Exclude<ConquistaCategory, 'Todas'>;
  unlocked: boolean;
  manual: boolean;
  progress: { current: number; target: number; unit: string };
  reward: RewardType;
}

interface ConquistasModalProps {
  isOpen: boolean;
  onClose: () => void;
  score: number;
  donePositionsCount: number;
  donePlacesCount: number;
  roundNumber: number;
  /** Saldo atual de coringas (exibido na seção Trocar pontos). */
  coringas?: number;
  /** Troca 100 pts por 1 coringa. Retorna true se a troca aconteceu. */
  onBuyCoringa?: () => boolean;
  /** Entrega a recompensa da conquista resgatada (1x por conquista). */
  onClaimReward?: (rewardId: string) => void;
}

function loadClaimed(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(CLAIMED_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const ConquistasModal: React.FC<ConquistasModalProps> = ({
  isOpen,
  onClose,
  score,
  donePositionsCount,
  donePlacesCount,
  roundNumber,
  coringas = 0,
  onBuyCoringa,
  onClaimReward
}) => {
  const [selectedCat, setSelectedCat] = useState<ConquistaCategory>('Todas');
  const [manualIds, setManualIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('kama_manual_conquistas') || '[]');
    } catch {
      return [];
    }
  });
  // Resgates já feitos: persiste entre sessões, então desmarcar/remarcar
  // uma conquista manual NUNCA gera recompensa de novo.
  const [claimedIds, setClaimedIds] = useState<string[]>(loadClaimed);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('kama_manual_conquistas', JSON.stringify(manualIds));
  }, [manualIds]);

  useEffect(() => {
    localStorage.setItem(CLAIMED_KEY, JSON.stringify(claimedIds));
  }, [claimedIds]);

  const toggleManual = (id: string) => {
    setManualIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (!isOpen) return null;

  const manual = (id: string) => ({
    unlocked: manualIds.includes(id),
    manual: true,
    progress: { current: manualIds.includes(id) ? 1 : 0, target: 1, unit: 'vez' }
  });

  // Lista de marcos automáticos + conquistas interativas inspiradas no iKamasutra
  const conquistas: Conquista[] = [
    {
      id: 'c-1',
      title: 'Quebrando o Gelo',
      desc: 'Iniciou a partida e concluiu a 1ª rodada',
      icon: 'Wine',
      category: 'Íntimo',
      unlocked: roundNumber >= 2 || score >= 20,
      manual: false,
      progress: { current: roundNumber >= 2 || score >= 20 ? 1 : 0, target: 1, unit: 'rodada' },
      reward: 'coringa'
    },
    {
      id: 'c-2',
      title: 'Chama Acesa',
      desc: 'Alcançou 100 pontos acumulados na noite',
      icon: 'Flame',
      category: 'Íntimo',
      unlocked: score >= 100,
      manual: false,
      progress: { current: Math.min(score, 100), target: 100, unit: 'pts' },
      reward: 'surpresa'
    },
    {
      id: 'c-3',
      title: 'Mestres do Kama',
      desc: 'Praticou pelo menos 1 posição do catálogo',
      icon: 'Crown',
      category: 'Íntimo',
      unlocked: donePositionsCount >= 1,
      manual: false,
      progress: { current: Math.min(donePositionsCount, 1), target: 1, unit: 'posição' },
      reward: 'previa'
    },
    {
      id: 'c-4',
      title: 'Exploradores Noturnos',
      desc: 'Marcou pelo menos 2 lugares explorados',
      icon: 'Map',
      category: 'Locais',
      unlocked: donePlacesCount >= 2,
      manual: false,
      progress: { current: Math.min(donePlacesCount, 2), target: 2, unit: 'lugares' },
      reward: 'coringa'
    },
    {
      id: 'c-7',
      title: 'Seleção Profissional',
      desc: 'Completou 10 posições diferentes do catálogo',
      icon: 'Flame',
      category: 'Íntimo',
      unlocked: donePositionsCount >= 10,
      manual: false,
      progress: { current: Math.min(donePositionsCount, 10), target: 10, unit: 'posições' },
      reward: 'surpresa'
    },
    {
      id: 'c-8',
      title: 'Seleção de Mestre',
      desc: 'Completou 25 posições diferentes do catálogo',
      icon: 'Trophy',
      category: 'Íntimo',
      unlocked: donePositionsCount >= 25,
      manual: false,
      progress: { current: Math.min(donePositionsCount, 25), target: 25, unit: 'posições' },
      reward: 'previa'
    },
    {
      id: 'c-10',
      title: 'Colecionador de Lugares',
      desc: 'Marcou pelo menos 8 lugares diferentes realizados',
      icon: 'MapPin',
      category: 'Locais',
      unlocked: donePlacesCount >= 8,
      manual: false,
      progress: { current: Math.min(donePlacesCount, 8), target: 8, unit: 'lugares' },
      reward: 'coringa'
    },
    // Conquistas Interativas (toque para marcar como realizada).
    // Recompensa sai 1x só: claimedIds não é limpo ao desmarcar.
    { id: 'm-1', title: 'Acelerar', desc: 'Fazer amor 5 vezes em um único dia', icon: 'Heart', category: 'Íntimo', ...manual('m-1'), reward: 'coringa' },
    { id: 'm-2', title: 'Ao Trabalho', desc: 'Fantasia / roleplay de chefe e secretária(o)', icon: 'Sparkles', category: 'Simulação', ...manual('m-2'), reward: 'surpresa' },
    { id: 'm-3', title: 'Apague Meu Fogo', desc: 'Fantasia de bombeiro ou uniforme temático', icon: 'Sparkles', category: 'Simulação', ...manual('m-3'), reward: 'previa' },
    { id: 'm-4', title: 'Assumir a Posição', desc: 'Fantasia de polícia e ladrão com algemas', icon: 'Sparkles', category: 'Simulação', ...manual('m-4'), reward: 'surpresa' },
    { id: 'm-5', title: 'Bruto e Preparado', desc: 'Encenação intensa de dominação / fantasia ousada', icon: 'Sparkles', category: 'Simulação', ...manual('m-5'), reward: 'coringa' },
    { id: 'm-6', title: 'Ardente', desc: 'Ter uma sessão completa à luz de velas', icon: 'Flower2', category: 'Romântico', ...manual('m-6'), reward: 'surpresa' },
    { id: 'm-7', title: 'Bom Apetite', desc: 'Comer fruta, chantilly ou chocolate no corpo do par', icon: 'Flower2', category: 'Romântico', ...manual('m-7'), reward: 'previa' },
    { id: 'm-8', title: 'Calibrar os Motores', desc: 'Mais de 30 minutos de preliminares estimulantes', icon: 'Flower2', category: 'Romântico', ...manual('m-8'), reward: 'surpresa' },
    { id: 'm-9', title: 'Aperitivos', desc: 'Provocar o par por baixo da mesa em um restaurante', icon: 'Heart', category: 'Íntimo', ...manual('m-9'), reward: 'coringa' },
    { id: 'm-10', title: 'Atordoado', desc: 'Fazer amor durante uma tempestade ou chuva forte', icon: 'Zap', category: 'Romântico', ...manual('m-10'), reward: 'previa' },
    { id: 'm-11', title: 'Baywatch', desc: 'Fazer amor na praia ou beira da piscina', icon: 'MapPin', category: 'Locais', ...manual('m-11'), reward: 'surpresa' }
  ];

  const visibleConquistas =
    selectedCat === 'Todas'
      ? conquistas
      : conquistas.filter((c) => c.category === selectedCat);

  const unlockedCount = conquistas.filter((c) => c.unlocked).length;
  const progressPercent = Math.min(100, Math.round((unlockedCount / conquistas.length) * 100));
  const claimableCount = conquistas.filter(
    (c) => c.unlocked && !claimedIds.includes(c.id)
  ).length;

  const handleClaim = (c: Conquista) => {
    if (!c.unlocked || claimedIds.includes(c.id) || !onClaimReward) return;
    // Grava o resgate ANTES de entregar: toque duplo/reabrir o modal
    // não entrega duas vezes. Sem handler do pai o botão fica desabilitado,
    // pra recompensa não queimar sem ser entregue.
    const next = [...claimedIds, c.id];
    setClaimedIds(next);
    try {
      localStorage.setItem(CLAIMED_KEY, JSON.stringify(next));
    } catch {
      /* estado em memória já bloqueia o segundo resgate nesta sessão */
    }
    onClaimReward(c.id);
    setFeedback(`Recompensa resgatada: ${REWARD_META[c.reward].label} (${c.title}).`);
  };

  const canBuy = Boolean(onBuyCoringa) && score >= CORINGA_COST;
  const handleBuy = () => {
    if (!onBuyCoringa) return;
    if (score < CORINGA_COST) {
      setFeedback(`Faltam ${CORINGA_COST - score} pts para trocar por 1 coringa.`);
      return;
    }
    const ok = onBuyCoringa();
    setFeedback(
      ok
        ? 'Troca feita: 100 pts viraram 1 coringa para pular carta sem punição.'
        : 'Não foi possível trocar agora. Confira seu saldo de pontos.'
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fadeIn">
      <div className="card-pergaminho w-full max-w-md md:max-w-lg p-5 border-2 border-[#E9C987] relative max-h-[90vh] overflow-y-auto space-y-4">
        {/* Botão Fechar */}
        <button
          onClick={onClose}
          aria-label="Fechar conquistas"
          className="absolute top-2 right-2 w-11 h-11 flex items-center justify-center text-[#6D3542] hover:text-[#6D1629] rounded-full transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Título */}
        <div className="text-center border-b border-[#E9C987]/30 pb-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#6D1629] text-white flex items-center justify-center shadow-md mb-2">
            <Trophy className="w-6 h-6 text-yellow-300" />
          </div>
          <h2 className="font-cinzel text-lg font-bold text-[#38101C]">
            CONQUISTAS & RECOMPENSAS
          </h2>
          <p className="text-xs text-[#6D3542] font-serif">
            Cada selo desbloqueado rende uma recompensa real, resgatável uma única vez
          </p>
          {claimableCount > 0 && (
            <p className="mt-1.5 inline-block bg-[#6D1629] text-[#F3D9A0] text-[11px] font-bold font-cinzel px-2.5 py-1 rounded-full">
              {claimableCount} {claimableCount === 1 ? 'recompensa pronta' : 'recompensas prontas'} para resgatar
            </p>
          )}
        </div>

        <ComoJogarBox
          id="conquistas"
          title="Conquistas e Coringas"
          steps={[
            'Jogando vocês ganham pontos e desbloqueiam selos automaticamente.',
            'Selo desbloqueado rende recompensa real — resgate aqui, uma única vez cada.',
            '100 pts viram 1 coringa: pula qualquer carta sem prenda nem punição.',
          ]}
        />
        {/* Barra de Evolução da Partida */}
        <div className="bg-[#1D050B] p-3.5 rounded-2xl border border-[#E9C987]/50 shadow-inner space-y-2 text-white">
          <div className="flex justify-between items-center text-xs font-cinzel">
            <span className="text-[#F3D9A0] font-bold">EVOLUÇÃO DA NOITE:</span>
            <span className="text-[#F3D9A0] font-bold text-sm">{progressPercent}%</span>
          </div>

          <div className="w-full h-3 bg-black/60 rounded-full overflow-hidden border border-[#E9C987]/40 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#C99B4E] via-[#E9C987] to-[#F3D9A0] rounded-full transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] text-[#FDF1EC]/70 font-sans pt-0.5">
            <span>{unlockedCount} de {conquistas.length} selos conquistados</span>
            <span className="text-amber-300 font-bold">{score} pts acumulados</span>
          </div>
        </div>

        {/* Trocar pontos por coringa */}
        <div className="bg-[#1D050B] border border-[#E9C987]/50 rounded-2xl p-3.5 text-white space-y-2.5">
          <h3 className="font-cinzel font-bold text-xs text-[#F3D9A0] flex items-center gap-1.5">
            <Coins className="w-4 h-4" /> TROCAR PONTOS
          </h3>
          <div className="flex justify-between text-[11px] font-sans text-[#FDF1EC]/85">
            <span>Saldo: <strong className="text-amber-300">{score} pts</strong></span>
            <span>Coringas: <strong className="text-amber-300">{coringas}</strong></span>
          </div>
          <p className="text-[11px] text-[#FDF1EC]/70 font-serif leading-snug">
            100 pts = 1 coringa, para pular uma carta sem punição quando a carta não combinar com o momento.
          </p>
          <button
            type="button"
            onClick={handleBuy}
            disabled={!canBuy}
            className="w-full min-h-[44px] py-2.5 bg-gradient-to-r from-[#C99B4E] to-[#E9C987] text-[#1D050B] font-cinzel font-bold text-xs rounded-xl shadow transition enabled:hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" />
            {onBuyCoringa
              ? score >= CORINGA_COST
                ? 'Trocar 100 pts por 1 coringa'
                : `Faltam ${CORINGA_COST - score} pts para 1 coringa`
              : 'Troca disponível na partida'}
          </button>
        </div>

        {feedback && (
          <p
            role="status"
            className="bg-[#FBF4E4] border border-[#E9C987] rounded-xl px-3 py-2.5 text-[11px] font-sans font-semibold text-[#6D1629] text-center"
          >
            {feedback}
          </p>
        )}

        {/* Explicação Clara: Para que servem os pontos? */}
        <div className="bg-[#FBF4E4] border border-[#E9C987]/45 rounded-xl p-3 text-left space-y-1">
          <h3 className="font-cinzel font-bold text-[11px] text-[#6D1629]">
            PARA QUE SERVEM OS PONTOS?
          </h3>
          <ul className="text-[11px] text-[#6D3542] font-sans leading-snug space-y-0.5 list-disc list-inside">
            <li><strong>Trocar por coringa:</strong> 100 pts viram 1 coringa para pular carta sem punição.</li>
            <li><strong>Resgatar recompensas:</strong> selo desbloqueado rende coringa grátis, carta surpresa ou prévia de pacote — uma vez por conquista.</li>
            <li><strong>Placar da noite:</strong> ganhe pontos cumprindo desafios, posições, lugares e fetiches.</li>
          </ul>
        </div>

        {/* Filtro por Categoria */}
        <div className="kama-chips flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {(['Todas', 'Romântico', 'Simulação', 'Locais', 'Íntimo'] as ConquistaCategory[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`min-h-[44px] px-3.5 py-1 rounded-full text-[11px] font-cinzel whitespace-nowrap border transition ${
                selectedCat === cat
                  ? 'bg-[#6D1629] text-[#F3D9A0] border-[#E9C987] font-bold'
                  : 'bg-[#F2E4CA] text-[#6D3542] border-[#E9C987]/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Lista de Selos & Conquistas */}
        <div className="space-y-2.5">
          <h3 className="font-cinzel font-bold text-xs text-[#6D1629]">
            MARCOS & CONQUISTAS (TOQUE NAS MANUAIS PARA MARCAR):
          </h3>

          <div className="grid grid-cols-1 gap-2">
            {visibleConquistas.map((c) => {
              const Icon = CONQUISTA_ICONS[c.icon] ?? Award;
              const RewardIcon = REWARD_META[c.reward].icon;
              const claimed = claimedIds.includes(c.id);
              const pct = Math.min(
                100,
                Math.round((c.progress.current / Math.max(1, c.progress.target)) * 100)
              );
              return (
                <div
                  key={c.id}
                  className={`p-3 rounded-xl border transition ${
                    c.unlocked
                      ? 'bg-[#FAF3E3] border-[#E9C987] shadow-sm'
                      : 'bg-[#EADDC2]/60 border-[#E9C987]/20'
                  }`}
                >
                  <div
                    onClick={c.manual ? () => toggleManual(c.id) : undefined}
                    className={`flex items-center justify-between gap-2 ${
                      c.manual ? 'cursor-pointer min-h-[44px]' : ''
                    }`}
                    role={c.manual ? 'button' : undefined}
                    aria-pressed={c.manual ? c.unlocked : undefined}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-11 h-11 shrink-0 rounded-full bg-gradient-to-br from-[#6D1629] to-[#3A0C18] flex items-center justify-center">
                        <Icon className="w-5 h-5 text-[#F3D9A0]" />
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-cinzel font-bold text-xs text-[#38101C] flex items-center gap-1.5">
                          {c.title}
                          {c.unlocked && <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                        </h4>
                        <p className="text-[10px] text-[#6D3542] font-serif leading-tight">
                          {c.desc}
                        </p>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full font-cinzel shrink-0 ${
                      c.unlocked
                        ? 'bg-[#6D1629] text-white shadow-sm'
                        : 'bg-black/10 text-[#6D3542]'
                    }`}>
                      {c.unlocked ? 'FEITO' : c.manual ? 'MARCAR' : 'AUTO'}
                    </span>
                  </div>

                  {/* Progresso visível: atual/meta + barra */}
                  <div className="mt-2.5 space-y-1">
                    <div className="flex justify-between text-[10px] font-sans text-[#6D3542]">
                      <span>
                        Progresso: <strong className="text-[#38101C]">{c.progress.current}/{c.progress.target} {c.progress.unit}</strong>
                      </span>
                      <span className="font-bold">{pct}%</span>
                    </div>
                    <div
                      className="w-full h-2 bg-black/10 rounded-full overflow-hidden border border-[#E9C987]/40"
                      role="progressbar"
                      aria-valuenow={c.progress.current}
                      aria-valuemin={0}
                      aria-valuemax={c.progress.target}
                      aria-label={`Progresso de ${c.title}`}
                    >
                      <div
                        className="h-full bg-gradient-to-r from-[#6D1629] via-[#9C2740] to-[#C99B4E] rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Recompensa + resgate único */}
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[11px] font-sans font-semibold text-[#6D1629]">
                      <RewardIcon className="w-4 h-4 text-[#C99B4E] shrink-0" />
                      {REWARD_META[c.reward].label}
                    </span>
                    {claimed ? (
                      <span className="min-h-[44px] px-3 flex items-center gap-1 text-[11px] font-cinzel font-bold text-emerald-700">
                        <CheckCircle className="w-4 h-4" /> Resgatado
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleClaim(c)}
                        disabled={!c.unlocked || !onClaimReward}
                        className="min-h-[44px] px-4 py-2 bg-[#6D1629] text-[#F3D9A0] font-cinzel font-bold text-[11px] rounded-xl shadow transition enabled:hover:bg-[#9C2740] disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                      >
                        {c.unlocked ? 'Resgatar' : 'Bloqueado'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full min-h-[44px] py-2.5 bg-[#6D1629] hover:bg-[#9C2740] text-white font-cinzel font-bold text-xs rounded-xl shadow transition"
        >
          Continuar Jogando
        </button>
      </div>
    </div>
  );
};
