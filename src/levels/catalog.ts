import { GROUND_Y } from '../game/config';
import type { BlockDef, LevelDef, MaterialId, OwlId, TeacherDef, TeacherId } from '../game/types';

const G = GROUND_Y;

function box(x: number, y: number, w: number, h: number, material: MaterialId): BlockDef {
  return { x, y, w, h, material };
}

function pig(x: number, y: number, variant: TeacherId): TeacherDef {
  return { x, y, variant };
}

function level(
  index: number,
  name: string,
  biome: LevelDef['biome'],
  owls: OwlId[],
  blocks: BlockDef[],
  teachers: TeacherDef[],
  starScores: [number, number, number],
): LevelDef {
  return { id: `campaign-${index}`, index, name, biome, owls, blocks, teachers, starScores };
}

/** Diez niveles diseñados a mano, con estructuras estables sobre el suelo. */
export const CAMPAIGN_LEVELS: LevelDef[] = [
  level(
    1,
    'Patio del colegio',
    'school',
    ['scarf', 'scarf', 'blue'],
    [
      box(860, G - 20, 140, 40, 'wood'),
      box(820, G - 70, 28, 100, 'wood'),
      box(900, G - 70, 28, 100, 'wood'),
      box(860, G - 130, 140, 24, 'wood'),
    ],
    [pig(860, G - 48, 'grumpy')],
    [2500, 4500, 7000],
  ),
  level(
    2,
    'Puesto de regalos',
    'village',
    ['scarf', 'elf', 'blue'],
    [
      box(800, G - 22, 70, 44, 'gift'),
      box(880, G - 22, 70, 44, 'gift'),
      box(840, G - 66, 150, 24, 'wood'),
      box(840, G - 100, 60, 44, 'gift'),
      box(980, G - 50, 36, 100, 'wood'),
      box(1040, G - 50, 36, 100, 'wood'),
      box(1010, G - 112, 110, 24, 'ice'),
    ],
    [pig(840, G - 48, 'holly'), pig(1010, G - 40, 'grumpy')],
    [4000, 7000, 10000],
  ),
  level(
    3,
    'Cabaña helada',
    'forest',
    ['blue', 'scarf', 'elf', 'reindeer'],
    [
      box(790, G - 60, 30, 120, 'ice'),
      box(930, G - 60, 30, 120, 'ice'),
      box(860, G - 130, 180, 24, 'ice'),
      box(860, G - 24, 90, 48, 'wood'),
      box(860, G - 164, 70, 44, 'gift'),
      box(1020, G - 40, 80, 80, 'stone'),
    ],
    [pig(860, G - 56, 'frost'), pig(860, G - 156, 'holly')],
    [5000, 8500, 12000],
  ),
  level(
    4,
    'Muralla de nieve',
    'mountains',
    ['scarf', 'reindeer', 'blue', 'elf'],
    [
      box(760, G - 40, 50, 80, 'stone'),
      box(760, G - 120, 50, 80, 'stone'),
      box(860, G - 22, 120, 44, 'wood'),
      box(820, G - 70, 26, 96, 'wood'),
      box(900, G - 70, 26, 96, 'wood'),
      box(860, G - 128, 130, 22, 'ice'),
      box(860, G - 162, 54, 46, 'gift'),
      box(1000, G - 50, 40, 100, 'ice'),
      box(1080, G - 50, 40, 100, 'ice'),
      box(1040, G - 112, 140, 24, 'wood'),
    ],
    [pig(860, G - 50, 'grumpy'), pig(1040, G - 42, 'frost')],
    [6000, 10000, 14000],
  ),
  level(
    5,
    'Taller de juguetes',
    'workshop',
    ['elf', 'scarf', 'reindeer', 'blue'],
    [
      box(800, G - 24, 64, 48, 'gift'),
      box(870, G - 24, 64, 48, 'gift'),
      box(940, G - 24, 64, 48, 'gift'),
      box(835, G - 72, 64, 48, 'wood'),
      box(905, G - 72, 64, 48, 'wood'),
      box(870, G - 120, 64, 48, 'gift'),
      box(1040, G - 70, 28, 140, 'wood'),
      box(1120, G - 70, 28, 140, 'wood'),
      box(1080, G - 150, 120, 22, 'wood'),
      box(1080, G - 184, 50, 46, 'ice'),
    ],
    [pig(870, G - 50, 'holly'), pig(1080, G - 40, 'principal')],
    [7000, 11000, 15500],
  ),
  level(
    6,
    'Noche de luces',
    'night',
    ['reindeer', 'blue', 'elf', 'scarf'],
    [
      box(780, G - 80, 26, 160, 'wood'),
      box(900, G - 80, 26, 160, 'wood'),
      box(840, G - 170, 160, 22, 'wood'),
      box(840, G - 24, 80, 48, 'gift'),
      box(840, G - 204, 70, 46, 'ice'),
      box(1000, G - 50, 36, 100, 'stone'),
      box(1088, G - 50, 36, 100, 'stone'),
      box(1044, G - 112, 140, 24, 'stone'),
      box(1044, G - 148, 60, 48, 'gift'),
    ],
    [pig(840, G - 56, 'grumpy'), pig(840, G - 196, 'holly'), pig(1044, G - 42, 'frost')],
    [8000, 13000, 18000],
  ),
  level(
    7,
    'Fortín de piedra',
    'mountains',
    ['scarf', 'scarf', 'reindeer', 'elf'],
    [
      box(820, G - 40, 70, 80, 'stone'),
      box(900, G - 40, 70, 80, 'stone'),
      box(860, G - 100, 160, 28, 'stone'),
      box(830, G - 150, 28, 80, 'wood'),
      box(890, G - 150, 28, 80, 'wood'),
      box(860, G - 200, 110, 22, 'ice'),
      box(1020, G - 30, 90, 60, 'gift'),
      box(1020, G - 80, 90, 28, 'wood'),
    ],
    [pig(860, G - 128, 'principal'), pig(1020, G - 48, 'grumpy')],
    [8500, 13500, 18500],
  ),
  level(
    8,
    'Bosque de piñatas',
    'forest',
    ['elf', 'blue', 'reindeer', 'scarf', 'elf'],
    [
      box(770, G - 22, 56, 44, 'gift'),
      box(834, G - 22, 56, 44, 'gift'),
      box(802, G - 66, 120, 22, 'wood'),
      box(802, G - 100, 50, 46, 'ice'),
      box(930, G - 70, 26, 140, 'wood'),
      box(1040, G - 70, 26, 140, 'wood'),
      box(985, G - 150, 150, 22, 'ice'),
      box(985, G - 24, 70, 48, 'wood'),
      box(985, G - 184, 54, 46, 'gift'),
      box(1120, G - 40, 48, 80, 'stone'),
    ],
    [pig(802, G - 48, 'holly'), pig(985, G - 56, 'frost'), pig(985, G - 176, 'grumpy')],
    [9000, 14500, 20000],
  ),
  level(
    9,
    'Colegio sitiado',
    'school',
    ['blue', 'scarf', 'elf', 'reindeer', 'scarf'],
    [
      box(760, G - 90, 30, 180, 'stone'),
      box(900, G - 90, 30, 180, 'stone'),
      box(830, G - 190, 180, 24, 'wood'),
      box(830, G - 24, 90, 48, 'gift'),
      box(800, G - 224, 26, 48, 'ice'),
      box(860, G - 224, 26, 48, 'ice'),
      box(830, G - 258, 110, 20, 'wood'),
      box(1020, G - 50, 36, 100, 'wood'),
      box(1100, G - 50, 36, 100, 'wood'),
      box(1060, G - 112, 130, 24, 'gift'),
      box(1060, G - 148, 56, 48, 'ice'),
    ],
    [pig(830, G - 56, 'principal'), pig(830, G - 216, 'holly'), pig(1060, G - 42, 'frost')],
    [10000, 16000, 22000],
  ),
  level(
    10,
    'La rebelión final',
    'night',
    ['scarf', 'blue', 'elf', 'reindeer', 'scarf'],
    [
      box(750, G - 40, 56, 80, 'stone'),
      box(750, G - 120, 56, 80, 'stone'),
      box(840, G - 22, 100, 44, 'wood'),
      box(800, G - 80, 24, 116, 'wood'),
      box(880, G - 80, 24, 116, 'wood'),
      box(840, G - 148, 120, 22, 'ice'),
      box(840, G - 182, 50, 46, 'gift'),
      box(980, G - 60, 28, 120, 'stone'),
      box(1080, G - 60, 28, 120, 'stone'),
      box(1030, G - 130, 140, 24, 'stone'),
      box(1030, G - 24, 70, 48, 'gift'),
      box(1030, G - 164, 60, 44, 'ice'),
      box(1160, G - 50, 40, 100, 'wood'),
    ],
    [
      pig(840, G - 50, 'grumpy'),
      pig(840, G - 174, 'holly'),
      pig(1030, G - 56, 'principal'),
      pig(1160, G - 40, 'frost'),
    ],
    [12000, 19000, 26000],
  ),
];

export function getCampaignLevel(index: number): LevelDef {
  return CAMPAIGN_LEVELS[Math.max(0, Math.min(CAMPAIGN_LEVELS.length - 1, index - 1))];
}
