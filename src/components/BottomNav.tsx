import React from 'react';
import { Flame, BookOpen, Users, Compass, Crown } from 'lucide-react';

export type TabType = 'jogar' | 'posicoes' | 'roda' | 'lugares' | 'clube';

interface BottomNavProps {
  currentTab: TabType;
  onChangeTab: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onChangeTab }) => {
  const tabs: { id: TabType; label: string; icon: typeof Flame; badge?: string }[] = [
    { id: 'jogar', label: 'Jogar', icon: Flame },
    { id: 'posicoes', label: 'Posições', icon: BookOpen, badge: 'Em breve' },
    { id: 'roda', label: 'Roda / Perfis', icon: Users },
    { id: 'lugares', label: 'Lugares', icon: Compass },
    { id: 'clube', label: 'O Clube', icon: Crown },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 bg-[#160104]/98 backdrop-blur-lg border-t border-[#D4AF37]/30 py-2 px-2 flex justify-around items-center shadow-[0_-5px_20px_rgba(0,0,0,0.8)] pb-[max(8px,env(safe-area-inset-bottom))]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChangeTab(tab.id as TabType)}
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all relative ${
              isActive
                ? 'text-[#FFDF78] font-bold bg-[#8A0E26]/50 border border-[#D4AF37]/45 shadow-[0_0_16px_rgba(212,175,55,0.2)]'
                : 'text-[#F6EAD2]/70 hover:text-[#F6EAD2]'
            }`}
          >
            {isActive && (
              <span className="absolute -top-[9px] left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFDF78] to-[#D4AF37] shadow-[0_0_8px_rgba(255,223,120,0.8)]" />
            )}
            {tab.badge && (
              <span className="absolute -top-1.5 right-0.5 px-1.5 py-[1px] rounded-full bg-[#D4AF37] text-[#160104] text-[8px] font-black uppercase tracking-tight shadow-sm">
                {tab.badge}
              </span>
            )}
            <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-[#FFDF78] drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]' : ''}`} />
            <span className="text-[10px] tracking-tight font-sans">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
