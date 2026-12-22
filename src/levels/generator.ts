import { GROUND_Y } from '../game/config';
import type { BiomeId, BlockDef, LevelDef, MaterialId, OwlId, TeacherDef, TeacherId } from '../game/types';
import { currentSkill } from '../ai/adaptive';
import { mulberry32, pick, randInt } from '../ai/rng';
import { validateLevel } from './validator';

const BIOMES: BiomeId[] = ['village', 'school', 'forest', 'mountains', 'workshop', 'night'];
const OWLS: OwlId[] = ['scarf', 'blue', 'elf', 'reindeer'];
const TEACHERS: TeacherId[] = ['grumpy', 'frost', 'holly', 'principal'];

function materialFor(rng: () => number, skill: number, prefer?: MaterialId): MaterialId {
  if (prefer && rng() < 0.55) return prefer;
  const roll = rng();
  if (skill > 1.15 && roll > 0.72) return 'stone';
  if (roll > 0.78) return 'ice';
  if (roll > 0.5) return 'gift';
  return 'wood';
}

function tower(rng: () => number, x: number, skill: number, blocks: BlockDef[], teachers: TeacherDef[]): void {
  const floors = randInt(rng, 2, skill > 1.1 ? 4 : 3);
  const width = randInt(rng, 110, 150);
  const pillar = 26;
  let y = GROUND_Y;
  for (let i = 0; i < floors; i += 1) {
    const h = 78;
    const mat = materialFor(rng, skill, i === 0 && skill > 1.2 ? 'stone' : 'wood');
    blocks.push({ x: x - width / 2, y: y - h / 2, w: pillar, h, material: mat });
    blocks.push({ x: x + width / 2, y: y - h / 2, w: pillar, h, material: mat });
    const roofMat = materialFor(rng, skill, 'wood');
    blocks.push({ x, y: y - h - 12, w: width + 28, h: 22, material: roofMat });
    if (i === 0) {
      teachers.push({ x, y: y - 28, variant: pick(rng, TEACHERS) });
    }
    y -= h + 22;
  }
}

function pyramid(rng: () => number, x: number, skill: number, blocks: BlockDef[], teachers: TeacherDef[]): void {
  const size = 52;
  const rows = skill > 1.15 ? 4 : 3;
  for (let row = 0; row < rows; row += 1) {
    const count = rows - row;
    const y = GROUND_Y - size / 2 - row * size;
    const start = x - ((count - 1) * size) / 2;
    for (let i = 0; i < count; i += 1) {
      blocks.push({
        x: start + i * size,
        y,
        w: size - 4,
        h: size - 4,
        material: materialFor(rng, skill, row === 0 ? 'gift' : undefined),
      });
    }
  }
  teachers.push({ x: x + size * rows + 36, y: GROUND_Y - 28, variant: pick(rng, TEACHERS) });
}

function wall(rng: () => number, x: number, skill: number, blocks: BlockDef[], teachers: TeacherDef[]): void {
  const h = 120;
  const mat = materialFor(rng, skill, skill > 1.05 ? 'stone' : 'ice');
  blocks.push({ x, y: GROUND_Y - h / 2, w: 36, h, material: mat });
  blocks.push({ x: x + 70, y: GROUND_Y - 24, w: 64, h: 48, material: 'gift' });
  teachers.push({ x: x + 70, y: GROUND_Y - 56, variant: pick(rng, TEACHERS) });
}

/**
 * Generación procedural por reglas de construcción + semilla reproducible.
 * Cada intento usa una semilla derivada; el validador descarta estructuras inestables
 * o inalcanzables mediante simulación de físicas y búsqueda de disparos.
 */
export function generateLevel(seed: number, skill = currentSkill()): LevelDef {
  for (let attempt = 0; attempt < 18; attempt += 1) {
    const localSeed = (seed + attempt * 9973) >>> 0;
    const rng = mulberry32(localSeed);
    const biome = BIOMES[localSeed % BIOMES.length];
    const blocks: BlockDef[] = [];
    const teachers: TeacherDef[] = [];
    const structures = skill > 1.15 ? 3 : 2;
    const xs = [800, 980, 1140].slice(0, structures);
    xs.forEach((x, i) => {
      const kind = (localSeed + i) % 3;
      if (kind === 0) tower(rng, x, skill, blocks, teachers);
      else if (kind === 1) pyramid(rng, x, skill, blocks, teachers);
      else wall(rng, x - 20, skill, blocks, teachers);
    });

    const owlCount = skill < 0.9 ? 5 : skill > 1.2 ? 3 : 4;
    const owls: OwlId[] = Array.from({ length: owlCount }, (_, i) => OWLS[(localSeed + i) % OWLS.length]);
    const level: LevelDef = {
      id: `gen-${localSeed}`,
      index: 100 + (localSeed % 900),
      name: `Nivel generado ${localSeed % 10000}`,
      biome,
      owls,
      blocks,
      teachers: teachers.slice(0, skill > 1.2 ? 4 : 3),
      starScores: [5000, 9000, 14000],
      seed: localSeed,
      generated: true,
    };
    const report = validateLevel(level);
    if (report.ok) return level;
  }

  // Último recurso: estructura mínima ya validada a mano.
  return {
    id: `gen-${seed}`,
    index: 100,
    name: `Nivel generado ${seed % 10000}`,
    biome: 'village',
    owls: ['scarf', 'blue', 'elf', 'reindeer'],
    blocks: [
      { x: 860, y: GROUND_Y - 20, w: 140, h: 40, material: 'wood' },
      { x: 820, y: GROUND_Y - 70, w: 28, h: 100, material: 'wood' },
      { x: 900, y: GROUND_Y - 70, w: 28, h: 100, material: 'wood' },
      { x: 860, y: GROUND_Y - 130, w: 140, h: 24, material: 'gift' },
    ],
    teachers: [{ x: 860, y: GROUND_Y - 48, variant: 'grumpy' }],
    starScores: [3000, 5500, 8000],
    seed,
    generated: true,
  };
}
