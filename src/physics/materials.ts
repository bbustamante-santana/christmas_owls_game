import type { MaterialId } from '../game/types';

export interface MaterialStats {
  id: MaterialId;
  hp: number;
  density: number;
  friction: number;
  restitution: number;
  color: number;
  edge: number;
  label: string;
}

export const MATERIALS: Record<MaterialId, MaterialStats> = {
  wood: {
    id: 'wood',
    hp: 42,
    density: 0.0016,
    friction: 0.55,
    restitution: 0.12,
    color: 0xc9843a,
    edge: 0x7a4a1d,
    label: 'Madera',
  },
  ice: {
    id: 'ice',
    hp: 24,
    density: 0.0011,
    friction: 0.04,
    restitution: 0.28,
    color: 0x9fe4ff,
    edge: 0x4aa7c9,
    label: 'Hielo',
  },
  gift: {
    id: 'gift',
    hp: 34,
    density: 0.0013,
    friction: 0.4,
    restitution: 0.18,
    color: 0xd64545,
    edge: 0xf0c14a,
    label: 'Regalo',
  },
  stone: {
    id: 'stone',
    hp: 88,
    density: 0.0032,
    friction: 0.7,
    restitution: 0.05,
    color: 0x8b9099,
    edge: 0x4d535c,
    label: 'Piedra',
  },
};
