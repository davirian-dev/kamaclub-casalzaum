import React from 'react';
export const EmptyDeck: React.FC = () => (
  <div className="card-pergaminho p-5 text-center space-y-2" role="status">
    <h3 className="font-serif text-lg font-semibold text-[#38101C]">Baralho vazio por escolha de vocês</h3>
    <p className="text-sm text-[#6D3542] font-serif">Todas as cartas deste modo foram tiradas com “não curtimos” e não voltam sozinhas. Troquem de modo, clima ou formação pra continuar.</p>
  </div>
);
