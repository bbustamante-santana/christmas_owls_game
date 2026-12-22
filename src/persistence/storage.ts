import type { LevelDef, LevelProgress, SaveData, SettingsState } from '../game/types';

const KEY = 'christmas-owls-save-v1';

const defaultSettings = (): SettingsState => ({
  music: true,
  sfx: true,
  musicVolume: 0.45,
  sfxVolume: 0.8,
  aimAssist: false,
});

export const defaultSave = (): SaveData => ({
  unlocked: 1,
  levels: {},
  stats: {
    shots: 0,
    hits: 0,
    totalScore: 0,
    gamesPlayed: 0,
    victories: 0,
    defeats: 0,
    generatedClears: 0,
    abilityUses: 0,
  },
  settings: defaultSettings(),
  generated: [],
  tutorialDone: false,
  adaptive: {
    skill: 1,
    recentWins: [],
    recentAccuracy: [],
  },
});

function readRaw(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw) as SaveData;
    return {
      ...defaultSave(),
      ...parsed,
      stats: { ...defaultSave().stats, ...parsed.stats },
      settings: { ...defaultSettings(), ...parsed.settings },
      adaptive: { ...defaultSave().adaptive, ...parsed.adaptive },
      levels: parsed.levels ?? {},
      generated: parsed.generated ?? [],
    };
  } catch {
    return defaultSave();
  }
}

let cache: SaveData | null = null;

export function loadSave(): SaveData {
  if (!cache) cache = readRaw();
  return cache;
}

export function writeSave(next: SaveData): void {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function updateSave(mutator: (save: SaveData) => void): SaveData {
  const save = loadSave();
  mutator(save);
  writeSave(save);
  return save;
}

export function getLevelProgress(id: string): LevelProgress {
  return loadSave().levels[id] ?? { stars: 0, bestScore: 0, attempts: 0, wins: 0 };
}

export function recordAttempt(level: LevelDef): void {
  updateSave((save) => {
    const current = save.levels[level.id] ?? { stars: 0, bestScore: 0, attempts: 0, wins: 0 };
    current.attempts += 1;
    save.levels[level.id] = current;
    save.stats.gamesPlayed += 1;
  });
}

export function recordShot(hit: boolean): void {
  updateSave((save) => {
    save.stats.shots += 1;
    if (hit) save.stats.hits += 1;
  });
}

export function recordAbility(): void {
  updateSave((save) => {
    save.stats.abilityUses += 1;
  });
}

export function recordResult(level: LevelDef, won: boolean, score: number, stars: number, accuracy: number): void {
  updateSave((save) => {
    const current = save.levels[level.id] ?? { stars: 0, bestScore: 0, attempts: 0, wins: 0 };
    if (won) {
      current.wins += 1;
      current.stars = Math.max(current.stars, stars);
      current.bestScore = Math.max(current.bestScore, score);
      save.stats.victories += 1;
      save.stats.totalScore += score;
      if (level.generated) save.stats.generatedClears += 1;
      if (!level.generated && level.index >= save.unlocked) {
        save.unlocked = Math.min(10, level.index + 1);
      }
    } else {
      save.stats.defeats += 1;
    }
    save.levels[level.id] = current;
    save.adaptive.recentWins = [...save.adaptive.recentWins, won ? 1 : 0].slice(-12);
    save.adaptive.recentAccuracy = [...save.adaptive.recentAccuracy, accuracy].slice(-12);
  });
}

export function saveGeneratedLevel(level: LevelDef): void {
  updateSave((save) => {
    save.generated = [level, ...save.generated.filter((item) => item.id !== level.id)].slice(0, 12);
  });
}

export function setTutorialDone(): void {
  updateSave((save) => {
    save.tutorialDone = true;
  });
}
