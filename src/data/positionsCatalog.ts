import { Position } from '../types';
import { BASE_POSITIONS } from './basePositions';
import { EXTRA_POSITIONS } from './extraPositions';
import { GROUP_POSITIONS } from './groupPositions';
import { SCRIBD_POSITIONS } from './scribdPositions';
import { DONA_POSITIONS } from './donaPositions';
import { METRO_POSITIONS } from './metroPositions';
import { METRO2_POSITIONS } from './metro2Positions';
import { SOLO_POSITIONS } from './soloPositions';

// Catálogo completo de posições (263). Fica fora do bundle inicial:
// só é baixado ao abrir a aba Posições (lazy em App.tsx). O service
// worker precacheia o chunk, então offline continua completo.
export const INITIAL_POSITIONS: Position[] = [...BASE_POSITIONS, ...EXTRA_POSITIONS, ...GROUP_POSITIONS, ...SCRIBD_POSITIONS, ...DONA_POSITIONS, ...METRO_POSITIONS, ...METRO2_POSITIONS, ...SOLO_POSITIONS];
