import React, { useMemo } from 'react';
import { Position } from '../types';
import { INITIAL_POSITIONS } from '../data/positionsCatalog';
import { PositionsView } from './PositionsView';

// Aba Posições inteira num chunk lazy (21/12/2026): a view + o catálogo
// de 251 posições só baixam ao abrir a aba, não na abertura do app.
// O service worker precacheia o chunk, então offline segue completo.
type PositionsTabProps = Omit<React.ComponentProps<typeof PositionsView>, 'positions'> & {
  customPositions: Position[];
};

export const PositionsTab: React.FC<PositionsTabProps> = ({ customPositions, ...rest }) => {
  const positions = useMemo(
    () => [...INITIAL_POSITIONS, ...customPositions],
    [customPositions]
  );
  return <PositionsView positions={positions} {...rest} />;
};
