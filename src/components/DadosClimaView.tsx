import React, { useState, useEffect, useRef } from 'react';
import { GameMode, Participant } from '../types';
import { canParticipantsInteract } from '../utils/pronouns';
import { audioPlayer } from '../utils/audio';
import { ComoJogarBox } from './ComoJogarBox';
import { drawFromBag } from '../utils/deck';
import { DADOS_FACES_EXTRA } from '../data/extraContent6';
import { DADOS_FACES_EXTRA8 } from '../data/extraContent8';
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
    'Cantar um refrão brega' ];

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
    'Dançar coladinhos sem música',
    'Elogio demorado sussurrando',
    'Abraço apertado com respiração junto' ];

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
    'Segurando o riso a todo custo' ];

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
    'Com as mãos apoiadas nas costas de quem recebe',
    'Trocando de papel no meio' ];

  const LOCAIS_AMIGOS = [
    'No meio da roda',
    'Em pé na sala',
    'Sentado no chão',
    'Perto da porta',
    'No sofá de braços abertos',
    'Em volta da mesa',
    'Na varanda ou janela',
    'Sentado na escada',
    'De costas pra roda' ];

  const LOCAIS_INTIMOS = [
    'Na cama entre travesseiros',
    'Em frente ao espelho grande',
    'No tapete da sala à meia-luz',
    'No sofá macio',
    'No balcão da cozinha',
    'No chuveiro morno',
    'Encostados na parede',
    'No chão, sobre um cobertor',
    'Sentados na beira da cama',
    'Perto da janela à meia-luz' ];

  type RollMode = 'clima' | 'ousado' | 'grupo';
  // Cada modo de jogo tem seu pool: amigos=grupo, esquenta=clima, kama=ousado.
  // (Antes rollMode nascia do modo inicial e nunca sincronizava: trocar de
  // modo mantinha o mesmo pool/bag, e o pool ousado era inalcançável.)
  // Bag, histórico de combinações e contador já são chaveados por rollMode,
  // então diferenciar não quebra progresso salvo.
  const rollModeFor = (m: GameMode): RollMode => (m === 'amigos' ? 'grupo' : m === 'kama' ? 'ousado' : 'clima');
  const [rollMode, setRollMode] = useState<RollMode>(() => rollModeFor(gameMode));
  useEffect(() => { setRollMode(rollModeFor(gameMode)); }, [gameMode]);
  const [timerLeft, setTimerLeft] = useState<number | null>(null);
  const [comboCount, setComboCount] = useState(0);
  const extra = DADOS_FACES_EXTRA[rollMode];
  const extra8 = DADOS_FACES_EXTRA8[rollMode];
  const acoes = [...(rollMode === 'grupo' ? ACOES_AMIGOS : ACOES_INTIMAS), ...extra.acoes, ...extra8.acoes];
  const ritmos = [...(rollMode === 'grupo' ? RITMOS_AMIGOS : RITMOS_INTIMOS), ...extra.ritmos, ...extra8.ritmos];
  const locais = [...(rollMode === 'grupo' ? LOCAIS_AMIGOS : LOCAIS_INTIMOS), ...extra.locais, ...extra8.locais];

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
    try {
      const seen = JSON.parse(localStorage.getItem(`kama_dados_combos_${rollMode}`) || '[]');
      setComboCount(Array.isArray(seen) ? seen.length : 0);
    } catch { setComboCount(0); }
  }, [gameMode, rollMode]);

  useEffect(() => {
    if (timerLeft === null || timerLeft <= 0) return;
    const t = window.setTimeout(() => setTimerLeft((v) => (v === null ? null : Math.max(0, v - 1))), 1000);
    if (timerLeft === 1) audioPlayer.playSuccessChime();
    return () => window.clearTimeout(t);
  }, [timerLeft]);

  const pickPair = (): [string, string] | null => {
    if (participants.length < 2) return null;
    const firstId = drawFromBag(
      `dados-autor-${participants.map((p) => p.id).join('-')}`,
      participants.map((p) => p.id)
    );
    const first = participants.find((p) => p.id === firstId) || participants[0];
    const compatible = participants.filter((p) => canParticipantsInteract(first, p, gameMode)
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
        // combinação inteira sem repetir até esgotar (histórico no aparelho)
        let fa = acoes[0], fr = ritmos[0], fl = locais[0];
        let seen: string[] = [];
        try { seen = JSON.parse(localStorage.getItem(`kama_dados_combos_${rollMode}`) || '[]'); } catch { /* ignore */ }
        for (let tries = 0; tries < 12; tries++) {
          fa = drawFromBag(`dado-acao-${rollMode}`, acoes, { avoidId: dadoAcao }) || acoes[0];
          fr = drawFromBag(`dado-ritmo-${rollMode}`, ritmos, { avoidId: dadoRitmo }) || ritmos[0];
          fl = drawFromBag(`dado-local-${rollMode}`, locais, { avoidId: dadoLocal }) || locais[0];
          if (!seen.includes(`${fa}|${fr}|${fl}`)) break;
        }
        const combo = `${fa}|${fr}|${fl}`;
        const nextSeen = seen.includes(combo) ? seen : [...seen, combo].slice(-2000);
        try { localStorage.setItem(`kama_dados_combos_${rollMode}`, JSON.stringify(nextSeen)); } catch { /* ignore */ }
        setComboCount(nextSeen.length);
        setDadoAcao(fa); setDadoRitmo(fr); setDadoLocal(fl);
        setActivePair(pickPair());
        setIsRolling(false);
        setHasRolled(true);
        setComboScored(false);
        audioPlayer.playCardReveal();
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#E9C987', '#F3D9A0', '#6D1629']
        });
      }
    }, 100);
  };

  const completeLockRef = useRef(0);
  const [comboScored, setComboScored] = useState(false);
  const handleComplete = () => {
    const now = Date.now();
    if (now - completeLockRef.current < 800) return;
    completeLockRef.current = now;
    audioPlayer.playSuccessChime();
    // +50 só na primeira vez desta combinação neste aparelho (farm B7):
    // rolar de novo continua valendo a brincadeira, sem virar coringa.
    const combo = `${dadoAcao}|${dadoRitmo}|${dadoLocal}`;
    let scored: string[] = [];
    try { scored = JSON.parse(localStorage.getItem('kama_dados_scored') || '[]'); } catch { /* ignore */ }
    if (!scored.includes(combo)) {
      try { localStorage.setItem('kama_dados_scored', JSON.stringify([...scored, combo].slice(-2000))); } catch { /* ignore */ }
      onAddScore(50);
      setComboScored(false);
    } else {
      setComboScored(true);
    }
    onAdvanceRound?.();
    setHasRolled(false);
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.5 }
    });
  };

  return (
    <div className="card-pergaminho p-4 sm:p-5 border-2 border-[#E9C987]/60 text-center space-y-4"> <div className="flex items-center justify-between border-b border-[#E9C987]/30 pb-2"> <div className="flex items-center gap-2"> <Dices className="w-5 h-5 text-[#6D1629]" /> <h2 className="font-cinzel font-bold text-sm sm:text-base text-[#38101C]"> DADO DO CLIMA & ESTILO
          </h2> </div> <span className="text-[10px] bg-[#6D1629] text-white font-bold px-2 py-0.5 rounded-full font-cinzel"> Modo {gameMode}
        </span> </div> <p className="text-[11px] text-[#6D3542] font-cinzel font-bold">{comboCount} combinações já sorteadas neste aparelho · {acoes.length * ritmos.length * locais.length} possíveis, sem repetir a combinação</p> <p className="text-xs text-[#6D3542] font-serif leading-relaxed px-1"> Gire os 3 dados mágicos para combinar uma <strong>Ação</strong>, um <strong>Ritmo</strong> e um <strong>Ambiente</strong> imediato!
      </p> <ComoJogarBox
        id="dados"
        title="Dados do Clima" steps={[
          'Toque em "Rolar Dados do Clima" para sortear o par + Ação, Ritmo e Ambiente.',
          'Realizem a combinação juntos e toquem em "Cumpri essa combinação" para ganhar +50 pts.' ]}
      /> {activePair && (
        <div className="bg-[#1D050B] border border-[#E9C987]/60 rounded-xl px-3 py-2 text-xs text-[#FDF1EC] flex items-center justify-center gap-2 shadow-inner">
          <span><span className="text-[#E6C2B8]">faz: </span><span className="font-cinzel font-bold text-[#F3D9A0]">{activePair[0]}</span></span>
          <span className="text-[#E9C987]/60">·</span>
          <span><span className="text-[#E6C2B8]">recebe: </span><span className="font-cinzel font-bold text-[#F3D9A0]">{activePair[1]}</span></span>
        </div> )}

      {/* Grid com os 3 Dados 3D */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-3"> {[
          { label: '1. AÇÃO', value: dadoAcao, sub: 'O que fazer', accent: 'from-[#2A040C] to-[#140104]' },
          { label: '2. RITMO', value: dadoRitmo, sub: 'Como conduzir', accent: 'from-[#310610] to-[#160105]' },
          { label: '3. AMBIENTE', value: dadoLocal, sub: 'Onde realizar', accent: 'from-[#28040B] to-[#130308]' }
        ].map((die) => (
          <div
            key={die.label}
            className={`relative bg-gradient-to-b ${die.accent} p-3.5 rounded-2xl border-2 border-[#E9C987]/65 shadow-[inset_0_1px_0_rgba(255,223,120,0.25),0_10px_20px_rgba(0,0,0,0.45)] flex flex-col justify-between min-h-[104px] transition ${
              isRolling ? 'animate-dice-shake border-[#F3D9A0]' : '' }`}
          > {/* Pontos de dado dourados nos cantos */}
            <span className="w-1.5 h-1.5 rounded-full bg-[#E9C987]/70 absolute top-2 left-2" /> <span className="w-1.5 h-1.5 rounded-full bg-[#E9C987]/70 absolute top-2 right-2" /> <span className="w-1.5 h-1.5 rounded-full bg-[#E9C987]/70 absolute bottom-2 left-2" /> <span className="w-1.5 h-1.5 rounded-full bg-[#E9C987]/70 absolute bottom-2 right-2" /> <span className="text-[10px] text-[#E9C987] font-cinzel font-bold uppercase tracking-wider block"> {die.label}
            </span> <span
              className={`text-xs sm:text-sm font-serif font-bold my-auto py-1 leading-snug ${
                isRolling ? 'text-amber-300' : 'text-[#FFF4D6]' }`}
            > {die.value}
            </span> <span className="text-[9px] text-[#FDF1EC]/55 font-sans">{die.sub}</span> </div> ))}
      </div> {/* Botões de Ação */}
      <div className="space-y-2 pt-1"> <button
          onClick={rollDices}
          disabled={isRolling}
          className="w-full py-3 bg-gradient-to-r from-[#6D1629] via-[#B2334D] to-[#6D1629] hover:brightness-110 active:scale-98 text-white font-cinzel font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2 border border-[#E9C987]/50 disabled:opacity-50" > <Dices className={`w-4 h-4 ${isRolling ? 'animate-spin' : ''}`} /> {isRolling ? 'Rolando os Dados...' : 'ROLAR DADOS DO CLIMA'}
        </button> {hasRolled && (
          <button
            onClick={handleComplete}
            className="w-full py-2.5 bg-gradient-to-r from-[#E9C987] to-[#B98A3E] text-[#1D050B] font-cinzel font-bold text-xs rounded-xl shadow transition hover:brightness-110 flex items-center justify-center gap-1.5" > <CheckCircle className="w-4 h-4 text-[#6D1629]" /> {comboScored ? 'CUMPRI DE NOVO (essa já pontuou)' : 'CUMPRI ESSA COMBINAÇÃO (+50 pts)'}
          </button> )}
      </div> </div> );
};
