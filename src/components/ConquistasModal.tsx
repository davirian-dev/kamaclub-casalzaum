import React, { useState, useEffect } from 'react';
import { Trophy, Award, Star, Flame, MapPin, Heart, X, CheckCircle, Lock } from 'lucide-react';

type ConquistaCategory = 'Todas' | 'Romântico' | 'Simulação' | 'Locais' | 'Íntimo';

interface ConquistasModalProps {
  isOpen: boolean;
  onClose: () => void;
  score: number;
  donePositionsCount: number;
  donePlacesCount: number;
  roundNumber: number;
}

export const ConquistasModal: React.FC<ConquistasModalProps> = ({
  isOpen,
  onClose,
  score,
  donePositionsCount,
  donePlacesCount,
  roundNumber
}) => {
  const [selectedCat, setSelectedCat] = useState<ConquistaCategory>('Todas');
  const [manualIds, setManualIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('kama_manual_conquistas') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('kama_manual_conquistas', JSON.stringify(manualIds));
  }, [manualIds]);

  const toggleManual = (id: string) => {
    setManualIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (!isOpen) return null;

  // Lista de marcos automáticos + conquistas interativas inspiradas no iKamasutra
  const conquistas = [
    {
      id: 'c-1',
      title: 'Quebrando o Gelo',
      desc: 'Iniciou a partida e concluiu a 1ª rodada',
      icon: '🥂',
      category: 'Íntimo' as const,
      unlocked: roundNumber >= 2 || score >= 20,
      manual: false
    },
    {
      id: 'c-2',
      title: 'Chama Acesa',
      desc: 'Alcançou 100 pontos acumulados na noite',
      icon: '🔥',
      category: 'Íntimo' as const,
      unlocked: score >= 100,
      manual: false
    },
    {
      id: 'c-3',
      title: 'Mestres do Kama',
      desc: 'Praticou pelo menos 1 posição do catálogo',
      icon: '👑',
      category: 'Íntimo' as const,
      unlocked: donePositionsCount >= 1,
      manual: false
    },
    {
      id: 'c-4',
      title: 'Exploradores Noturnos',
      desc: 'Marcou pelo menos 2 lugares explorados',
      icon: '🗺️',
      category: 'Locais' as const,
      unlocked: donePlacesCount >= 2,
      manual: false
    },
    {
      id: 'c-7',
      title: 'Seleção Profissional',
      desc: 'Completou 10 posições diferentes do catálogo',
      icon: '🔥',
      category: 'Íntimo' as const,
      unlocked: donePositionsCount >= 10,
      manual: false
    },
    {
      id: 'c-8',
      title: 'Seleção de Mestre',
      desc: 'Completou 25 posições diferentes do catálogo',
      icon: '🏆',
      category: 'Íntimo' as const,
      unlocked: donePositionsCount >= 25,
      manual: false
    },
    {
      id: 'c-10',
      title: 'Colecionador de Lugares',
      desc: 'Marcou pelo menos 8 lugares diferentes realizados',
      icon: '📍',
      category: 'Locais' as const,
      unlocked: donePlacesCount >= 8,
      manual: false
    },
    // Conquistas Interativas (toque para marcar como realizada)
    {
      id: 'm-1',
      title: 'Acelerar',
      desc: 'Fazer amor 5 vezes em um único dia',
      icon: '💋',
      category: 'Íntimo' as const,
      unlocked: manualIds.includes('m-1'),
      manual: true
    },
    {
      id: 'm-2',
      title: 'Ao Trabalho',
      desc: 'Fantasia / roleplay de chefe e secretária(o)',
      icon: '🎭',
      category: 'Simulação' as const,
      unlocked: manualIds.includes('m-2'),
      manual: true
    },
    {
      id: 'm-3',
      title: 'Apague Meu Fogo',
      desc: 'Fantasia de bombeiro ou uniforme temático',
      icon: '🎭',
      category: 'Simulação' as const,
      unlocked: manualIds.includes('m-3'),
      manual: true
    },
    {
      id: 'm-4',
      title: 'Assumir a Posição',
      desc: 'Fantasia de polícia e ladrão com algemas',
      icon: '🎭',
      category: 'Simulação' as const,
      unlocked: manualIds.includes('m-4'),
      manual: true
    },
    {
      id: 'm-5',
      title: 'Bruto e Preparado',
      desc: 'Encenação intensa de dominação / fantasia ousada',
      icon: '🎭',
      category: 'Simulação' as const,
      unlocked: manualIds.includes('m-5'),
      manual: true
    },
    {
      id: 'm-6',
      title: 'Ardente',
      desc: 'Ter uma sessão completa à luz de velas',
      icon: '🌹',
      category: 'Romântico' as const,
      unlocked: manualIds.includes('m-6'),
      manual: true
    },
    {
      id: 'm-7',
      title: 'Bom Apetite',
      desc: 'Comer fruta, chantilly ou chocolate no corpo do par',
      icon: '🌹',
      category: 'Romântico' as const,
      unlocked: manualIds.includes('m-7'),
      manual: true
    },
    {
      id: 'm-8',
      title: 'Calibrar os Motores',
      desc: 'Mais de 30 minutos de preliminares estimulantes',
      icon: '🌹',
      category: 'Romântico' as const,
      unlocked: manualIds.includes('m-8'),
      manual: true
    },
    {
      id: 'm-9',
      title: 'Aperitivos',
      desc: 'Provocar o par por baixo da mesa em um restaurante',
      icon: '💋',
      category: 'Íntimo' as const,
      unlocked: manualIds.includes('m-9'),
      manual: true
    },
    {
      id: 'm-10',
      title: 'Atordoado',
      desc: 'Fazer amor durante uma tempestade ou chuva forte',
      icon: '⚡',
      category: 'Romântico' as const,
      unlocked: manualIds.includes('m-10'),
      manual: true
    },
    {
      id: 'm-11',
      title: 'Baywatch',
      desc: 'Fazer amor na praia ou beira da piscina',
      icon: '📍',
      category: 'Locais' as const,
      unlocked: manualIds.includes('m-11'),
      manual: true
    }
  ];

  const visibleConquistas =
    selectedCat === 'Todas'
      ? conquistas
      : conquistas.filter((c) => c.category === selectedCat);

  const unlockedCount = conquistas.filter((c) => c.unlocked).length;
  const progressPercent = Math.min(100, Math.round((unlockedCount / conquistas.length) * 100));

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fadeIn">
      <div className="card-pergaminho w-full max-w-md p-5 border-2 border-[#D4AF37] relative max-h-[90vh] overflow-y-auto space-y-4">
        {/* Botão Fechar */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-[#5C2B1D] hover:text-[#8A0E26] p-1 rounded-full transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Título */}
        <div className="text-center border-b border-[#D4AF37]/30 pb-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#8A0E26] text-white flex items-center justify-center shadow-md mb-2">
            <Trophy className="w-6 h-6 text-yellow-300" />
          </div>
          <h2 className="font-cinzel text-lg font-bold text-[#2E0B12]">
            CONQUISTAS & BARRA DE EVOLUÇÃO
          </h2>
          <p className="text-xs text-[#5C2B1D] font-serif">
            Acompanhe a intensidade e os marcos conquistados pela dupla ou grupo
          </p>
        </div>

        {/* Barra de Evolução da Partida */}
        <div className="bg-[#1C0307] p-3.5 rounded-2xl border border-[#D4AF37]/50 shadow-inner space-y-2 text-white">
          <div className="flex justify-between items-center text-xs font-cinzel">
            <span className="text-[#FFDF78] font-bold">EVOLUÇÃO DA NOITE:</span>
            <span className="text-[#FFDF78] font-bold text-sm">{progressPercent}%</span>
          </div>

          <div className="w-full h-3 bg-black/60 rounded-full overflow-hidden border border-[#D4AF37]/40 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-600 via-yellow-400 to-[#FFDF78] rounded-full transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] text-[#F6EAD2]/70 font-sans pt-0.5">
            <span>{unlockedCount} de {conquistas.length} selos conquistados</span>
            <span className="text-amber-300 font-bold">{score} pts acumulados</span>
          </div>
        </div>

        {/* Explicação Clara: Para que servem os pontos? */}
        <div className="bg-[#FAF2DF] border border-[#D4AF37]/45 rounded-xl p-3 text-left space-y-1">
          <h3 className="font-cinzel font-bold text-[11px] text-[#8A0E26]">
            💡 PARA QUE SERVEM OS PONTOS?
          </h3>
          <ul className="text-[11px] text-[#5C2B1D] font-sans leading-snug space-y-0.5 list-disc list-inside">
            <li><strong>Trocar cartas (Coringa):</strong> cada Coringa custa <strong>20 pts</strong> para pular uma carta sem beber.</li>
            <li><strong>Destravar selos:</strong> sua pontuação libera conquistas da noite automaticamente.</li>
            <li><strong>Placar da noite:</strong> ganhe pontos cumprindo desafios, posições, lugares e fetiches.</li>
          </ul>
        </div>

        {/* Filtro por Categoria */}
        <div className="flex gap-1 overflow-x-auto pb-1">
          {(['Todas', 'Romântico', 'Simulação', 'Locais', 'Íntimo'] as ConquistaCategory[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-cinzel whitespace-nowrap border transition ${
                selectedCat === cat
                  ? 'bg-[#8A0E26] text-[#FFDF78] border-[#D4AF37] font-bold'
                  : 'bg-[#F2E4CA] text-[#5C2B1D] border-[#D4AF37]/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Lista de Selos & Conquistas */}
        <div className="space-y-2.5">
          <h3 className="font-cinzel font-bold text-xs text-[#8A0E26]">
            MARCOS & CONQUISTAS (TOQUE NAS MANUAIS PARA MARCAR):
          </h3>

          <div className="grid grid-cols-1 gap-2">
            {visibleConquistas.map((c) => (
              <div
                key={c.id}
                onClick={c.manual ? () => toggleManual(c.id) : undefined}
                className={`p-2.5 rounded-xl border transition flex items-center justify-between ${
                  c.manual ? 'cursor-pointer hover:brightness-95' : ''
                } ${
                  c.unlocked
                    ? 'bg-[#FAF3E3] border-[#D4AF37] shadow-sm'
                    : 'bg-[#EADDC2]/60 border-[#D4AF37]/20 opacity-75'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{c.icon}</span>
                  <div>
                    <h4 className="font-cinzel font-bold text-xs text-[#2E0B12] flex items-center gap-1.5">
                      {c.title}
                      {c.unlocked && <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />}
                    </h4>
                    <p className="text-[10px] text-[#5C2B1D] font-serif leading-tight">
                      {c.desc}
                    </p>
                  </div>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full font-cinzel shrink-0 ${
                  c.unlocked
                    ? 'bg-[#8A0E26] text-white shadow-sm'
                    : 'bg-black/10 text-[#5C2B1D]'
                }`}>
                  {c.unlocked ? 'FEITO' : c.manual ? 'MARCAR' : 'AUTO'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-[#8A0E26] hover:bg-[#A31230] text-white font-cinzel font-bold text-xs rounded-xl shadow transition"
        >
          Continuar Jogando
        </button>
      </div>
    </div>
  );
};
