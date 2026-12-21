import React from 'react';
import { Flame, BookOpen, Users, Compass, Crown } from 'lucide-react';

export type TabType = 'jogar' | 'posicoes' | 'roda' | 'lugares' | 'clube';

interface BottomNavProps {
  currentTab: TabType;
  onChangeTab: (tab: TabType) => void;
}

/** Nav inferior flutuante de vidro (prévia vinho + dourado aprovada). */
export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onChangeTab }) => {
  const tabs: { id: TabType; label: string; icon: typeof Flame }[] = [
    { id: 'jogar', label: 'Jogar', icon: Flame },
    { id: 'posicoes', label: 'Posições', icon: BookOpen },
    { id: 'roda', label: 'Roda / Perfis', icon: Users },
    { id: 'lugares', label: 'Lugares', icon: Compass },
    { id: 'clube', label: 'O Clube', icon: Crown },
  ];

  return (
    <nav
      aria-label="Navegação principal"
      className="kama-glass fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-md md:max-w-xl z-40 rounded-[28px] bg-[#2C0812]/95 px-1.5 py-1.5 flex justify-around items-stretch"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChangeTab(tab.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`kama-chip flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[54px] px-1 rounded-[22px] ${
              isActive
                ? 'kama-gold-btn font-extrabold'
                : 'text-[#E6C2B8] hover:text-[#FDF1EC] font-semibold'
            }`}
          >
            <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 2} />
            <span className="text-[10px] leading-none font-sans whitespace-nowrap">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
