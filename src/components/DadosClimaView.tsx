import React, { useState, useEffect } from 'react';
import { GameMode, Participant } from '../types';
import { canParticipantsInteract } from '../utils/pronouns';
import { audioPlayer } from '../utils/audio';
import { ComoJogarBox } from './ComoJogarBox';
import { drawFromBag } from '../utils/deck';
import { Dices, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DadosClimaViewProps {
  gameMode: GameMode;
  participants: Participant[];
  onAddScore: (pts: number) => void;
  onAdvanceRound?: () => void;
}

export const DadosClimaView: React.FC<DadosClimaViewProps> = ({
  gameMode,
  participants,
  onAddScore,
  onAdvanceRound
}) => {
  // Ações por modo
  const ACOES_AMIGOS = [
    'Imitar uma celebridade',
    'Contar uma história embaraçosa',
    'Fazer uma dança engraçada',
    'Falar com sotaque diferente',
    'Mandar um elogio sincero',
    'Dar um abraço caloroso',
    'Fazer uma mímica até adivinharem',
    'Contar uma piada ruim com confiança',
    'Dançar forró imaginário',
    'Falar como locutor de futebol',
    'Fazer pose de super-herói',
    'Cantar um refrão brega'
  ];

  const ACOES_INTIMAS = [
    'Massagem com óleo morno',
    'Beijos no pescoço e nuca',
    'Sussurrar fantasias no ouvido',
    'Carícias suaves nas costas',
    'Despir uma peça de roupa',
    'Beijo ardente de cinema',
    'Passar gelo ou calor na pele',
    'Mordidinhas no lóbulo da orelha',
    'Massagem nas costas e ombros',
    'Beijos lentos no ombro e clavícula',
    'Carinho no cabelo olhando nos olhos',
    'Dançar coladinho(a) sem música',
    'Elogio demorado sussurrando',
    'Abraço apertado com respiração junto'
  ];

  const RITMOS_AMIGOS = [
    'Em câmera lenta',
    'Sem poder rir',
    'Falando rimado',
    'Em tom dramático de novela',
    'Durante 30 segundos',
    'Com os olhos fechados',
    'Como repórter de TV',
    'Sussurrando bem baixinho',
    'Com sotaque inventado',
    'Segurando o riso a todo custo'
  ];

  const RITMOS_INTIMOS = [
    'Super Lento & Provocante',
    'Olhos nos olhos a 5cm',
    'Com os olhos vendados',
    'Sem poder usar as mãos',
    'Ritmo acelerado & intenso',
    'Sussurrando palavras quentes',
    'Durante 1 minuto ininterrupto',
    'Parando a 1 cm antes de encostar',
    'Com um elogio entre cada toque',
    'Sem usar as mãos',
    'Trocando de papel no meio'
  ];

  const LOCAIS_AMIGOS = [
    'No meio da roda',
    'Em pé na sala',
    'Sentado no chão',
    'Perto da porta',
    'No sofá de braços abertos',
    'Em volta da mesa',
    'Na varanda ou janela',
    'Sentado na escada',
    'De costas pra roda'
  ];

  const LOCAIS_INTIMOS = [
    'Na cama entre travesseiros',
    'Em frente ao espelho grande',
    'No tapete da sala à meia-luz',
    'No sofá macio',
    'No balcão da cozinha',
    'No chuveiro morno',
    'Encostado(a) na parede',
    'No chão, sobre um cobertor',
    'Sentado(a) na beira da cama',
    'Perto da janela à meia-luz'
  ];

  const acoes = gameMode === 'amigos' ? ACOES_AMIGOS : ACOES_INTIMAS;
  const ritmos = gameMode === 'amigos' ? RITMOS_AMIGOS : RITMOS_INTIMOS;
  const locais = gameMode === 'amigos' ? LOCAIS_AMIGOS : LOCAIS_INTIMOS;

  const [dadoAcao, setDadoAcao] = useState(acoes[0]);
  const [dadoRitmo, setDadoRitmo] = useState(ritmos[0]);
  const [dadoLocal, setDadoLocal] = useState(locais[0]);
  const [activePair, setActivePair] = useState<[string, string] | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [hasRolled, setHasRolled] = useState(false);

  useEffect(() => {
    setDadoAcao(acoes[0]);
    setDadoRitmo(ritmos[0]);
    setDadoLocal(locais[0]);
    setActivePair(null);
    setHasRolled(false);
  }, [gameMode]);

  const pickPair = (): [string, string] | null => {
    if (participants.length < 2) return null;
    const firstId = drawFromBag(
      `dados-autor-${participants.map((p) => p.id).join('-')}`,
      participants.map((p) => p.id)
    );
    const first = participants.find((p) => p.id === firstId) || participants[0];
    const compatible = participants.filter((p) =>
      canParticipantsInteract(first, p, gameMode)
    );
    const pool =
      compatible.length > 0
        ? compatible
        : participants.filter((p) => p.id !== first.id);
    const second = pool[Math.floor(Math.random() * pool.length)];
    return second ? [first.name, second.name] : null;
  };

  const rollDices = () => {
    if (isRolling) return;
    setIsRolling(true);
    audioPlayer.playDiceRoll();

    let count = 0;
    const interval = setInterval(() => {
      setDadoAcao(acoes[Math.floor(Math.random() * acoes.length)]);
      setDadoRitmo(ritmos[Math.floor(Math.random() * ritmos.length)]);
      setDadoLocal(locais[Math.floor(Math.random() * locais.length)]);
      count++;

      if (count > 8) {
        clearInterval(interval);
        // resultado final sem repetir componente até esgotar cada dado
        setDadoAcao(drawFromBag(`dado-acao-${gameMode}`, acoes, { avoidId: dadoAcao }) || acoes[0]);
        setDadoRitmo(drawFromBag(`dado-ritmo-${gameMode}`, ritmos, { avoidId: dadoRitmo }) || ritmos[0]);
        setDadoLocal(drawFromBag(`dado-local-${gameMode}`, locais, { avoidId: dadoLocal }) || locais[0]);
        setActivePair(pickPair());
        setIsRolling(false);
        setHasRolled(true);
        audioPlayer.playCardReveal();
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#D4AF37', '#FFDF78', '#8A0E26']
        });
      }
    }, 100);
  };

  const handleComplete = () => {
    audioPlayer.playSuccessChime();
    onAddScore(50);
    onAdvanceRound?.();
    setHasRolled(false);
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.5 }
    });
  };

  return (
    <div className="card-pergaminho p-4 sm:p-5 border-2 border-[#D4AF37]/60 text-center space-y-4">
      <div className="flex items-center justify-between border-b border-[#D4AF37]/30 pb-2">
        <div className="flex items-center gap-2">
          <Dices className="w-5 h-5 text-[#8A0E26]" />
          <h2 className="font-cinzel font-bold text-sm sm:text-base text-[#2E0B12]">
            DADO DO CLIMA & ESTILO
          </h2>
        </div>
        <span className="text-[10px] bg-[#8A0E26] text-white font-bold px-2 py-0.5 rounded-full font-cinzel">
          Modo {gameMode}
        </span>
      </div>

      <p className="text-xs text-[#5C2B1D] font-serif leading-relaxed px-1">
        Gire os 3 dados mágicos para combinar uma <strong>Ação</strong>, um <strong>Ritmo</strong> e um <strong>Ambiente</strong> imediato!
      </p>

      <ComoJogarBox
        title="Dados do Clima"
        steps={[
          'Toque em "Rolar Dados do Clima" para sortear o par + Ação, Ritmo e Ambiente.',
          'Realizem a combinação juntos e toquem em "Cumpri essa combinação" para ganhar +50 pts.'
        ]}
      />

      {activePair && (
        <div className="bg-[#1C0307] border border-[#D4AF37]/60 rounded-xl px-3 py-2 text-xs text-[#F6EAD2] flex items-center justify-center gap-2 shadow-inner">
          <span className="font-cinzel font-bold text-[#FFDF78]">{activePair[0]}</span>
          <span className="text-[#D4AF37] text-[10px]">➔</span>
          <span className="font-cinzel font-bold text-[#FFDF78]">{activePair[1]}</span>
        </div>
      )}

      {/* Grid com os 3 Dados 3D */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-3">
        {[
          { label: '1. AÇÃO', value: dadoAcao, sub: 'O que fazer', accent: 'from-[#2A040C] to-[#140104]' },
          { label: '2. RITMO', value: dadoRitmo, sub: 'Como conduzir', accent: 'from-[#310610] to-[#160105]' },
          { label: '3. AMBIENTE', value: dadoLocal, sub: 'Onde realizar', accent: 'from-[#28040B] to-[#120104]' }
        ].map((die) => (
          <div
            key={die.label}
            className={`relative bg-gradient-to-b ${die.accent} p-3.5 rounded-2xl border-2 border-[#D4AF37]/65 shadow-[inset_0_1px_0_rgba(255,223,120,0.25),0_10px_20px_rgba(0,0,0,0.45)] flex flex-col justify-between min-h-[104px] transition ${
              isRolling ? 'animate-dice-shake border-[#FFDF78]' : ''
            }`}
          >
            {/* Pontos de dado dourados nos cantos */}
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]/70 absolute top-2 left-2" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]/70 absolute top-2 right-2" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]/70 absolute bottom-2 left-2" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]/70 absolute bottom-2 right-2" />

            <span className="text-[10px] text-[#D4AF37] font-cinzel font-bold uppercase tracking-wider block">
              {die.label}
            </span>
            <span
              className={`text-xs sm:text-sm font-serif font-bold my-auto py-1 leading-snug ${
                isRolling ? 'text-amber-300' : 'text-[#FFF4D6]'
              }`}
            >
              {die.value}
            </span>
            <span className="text-[9px] text-[#F6EAD2]/55 font-sans">{die.sub}</span>
          </div>
        ))}
      </div>

      {/* Botões de Ação */}
      <div className="space-y-2 pt-1">
        <button
          onClick={rollDices}
          disabled={isRolling}
          className="w-full py-3 bg-gradient-to-r from-[#8A0E26] via-[#B5173B] to-[#8A0E26] hover:brightness-110 active:scale-98 text-white font-cinzel font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2 border border-[#D4AF37]/50 disabled:opacity-50"
        >
          <Dices className={`w-4 h-4 ${isRolling ? 'animate-spin' : ''}`} />
          {isRolling ? 'Rolando os Dados...' : 'ROLAR DADOS DO CLIMA'}
        </button>

        {hasRolled && (
          <button
            onClick={handleComplete}
            className="w-full py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#AA8010] text-[#1F0307] font-cinzel font-bold text-xs rounded-xl shadow transition hover:brightness-110 flex items-center justify-center gap-1.5"
          >
            <CheckCircle className="w-4 h-4 text-[#8A0E26]" />
            CUMPRI ESSA COMBINAÇÃO (+50 pts)
          </button>
        )}
      </div>
    </div>
  );
};
