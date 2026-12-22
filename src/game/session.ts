import type { LevelDef } from './types';

export const Session = {
  currentLevel: null as LevelDef | null,
  lastResult: null as null | {
    won: boolean;
    score: number;
    stars: number;
    remainingOwls: number;
    shots: number;
    hits: number;
    levelId: string;
  },
};
