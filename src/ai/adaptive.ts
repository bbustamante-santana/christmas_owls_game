import { loadSave, updateSave } from '../persistence/storage';

/**
 * Controlador estadístico de dificultad.
 * Usa media móvil de victorias y precisión. No hay red neuronal ni LLM:
 * si el jugador gana mucho y acierta, sube el factor; si falla, lo baja.
 */
export function updateAdaptiveSkill(): number {
  const save = loadSave();
  const wins = save.adaptive.recentWins;
  const acc = save.adaptive.recentAccuracy;
  const winRate = wins.length ? wins.reduce((a, b) => a + b, 0) / wins.length : 0.5;
  const accuracy = acc.length ? acc.reduce((a, b) => a + b, 0) / acc.length : 0.45;
  const target = 0.55 * winRate + 0.45 * accuracy;
  let skill = save.adaptive.skill;
  if (wins.length >= 3) {
    if (target > 0.68) skill += 0.08;
    else if (target < 0.38) skill -= 0.08;
  }
  skill = Math.max(0.72, Math.min(1.38, skill));
  updateSave((next) => {
    next.adaptive.skill = skill;
  });
  return skill;
}

export function currentSkill(): number {
  return loadSave().adaptive.skill;
}

export function difficultyLabel(skill = currentSkill()): string {
  if (skill < 0.88) return 'Suave';
  if (skill < 1.12) return 'Normal';
  return 'Desafiante';
}
