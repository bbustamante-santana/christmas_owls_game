export type OwlId = 'scarf' | 'blue' | 'elf' | 'reindeer';
export type MaterialId = 'wood' | 'ice' | 'gift' | 'stone';
export type TeacherId = 'grumpy' | 'frost' | 'holly' | 'principal';
export type BiomeId = 'village' | 'school' | 'forest' | 'mountains' | 'workshop' | 'night';

export interface BlockDef {
  x: number;
  y: number;
  w: number;
  h: number;
  material: MaterialId;
  angle?: number;
}

export interface TeacherDef {
  x: number;
  y: number;
  variant: TeacherId;
}

export interface LevelDef {
  id: string;
  index: number;
  name: string;
  biome: BiomeId;
  owls: OwlId[];
  blocks: BlockDef[];
  teachers: TeacherDef[];
  starScores: [number, number, number];
  seed?: number;
  generated?: boolean;
}

export interface LevelProgress {
  stars: number;
  bestScore: number;
  attempts: number;
  wins: number;
}

export interface PlayerStats {
  shots: number;
  hits: number;
  totalScore: number;
  gamesPlayed: number;
  victories: number;
  defeats: number;
  generatedClears: number;
  abilityUses: number;
}

export interface SettingsState {
  music: boolean;
  sfx: boolean;
  musicVolume: number;
  sfxVolume: number;
  aimAssist: boolean;
}

export interface SaveData {
  unlocked: number;
  levels: Record<string, LevelProgress>;
  stats: PlayerStats;
  settings: SettingsState;
  generated: LevelDef[];
  tutorialDone: boolean;
  adaptive: {
    skill: number;
    recentWins: number[];
    recentAccuracy: number[];
  };
}

export const OWL_INFO: Record<
  OwlId,
  { name: string; ability: string; texture: string; hint: string }
> = {
  scarf: {
    name: 'Búho Bufanda',
    ability: 'Impacto pesado',
    texture: 'owl-scarf',
    hint: 'Toca en vuelo para volverse más pesado y romper piedra.',
  },
  blue: {
    name: 'Búho Invierno',
    ability: 'Congelar',
    texture: 'owl-blue',
    hint: 'Toca en vuelo para congelar los bloques cercanos.',
  },
  elf: {
    name: 'Búho Duende',
    ability: 'División triple',
    texture: 'owl-elf',
    hint: 'Toca en vuelo para dividirse en tres proyectiles.',
  },
  reindeer: {
    name: 'Búho Reno',
    ability: 'Impulso extra',
    texture: 'owl-reindeer',
    hint: 'Toca en vuelo para acelerar en la dirección actual.',
  },
};
