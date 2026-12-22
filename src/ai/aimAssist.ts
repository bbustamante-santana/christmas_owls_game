import { LAUNCH_POWER, MAX_PULL, OWL_MASS, SLING_X, SLING_Y } from '../game/config';
import type { LevelDef } from '../game/types';
import { launchVelocity, simulateTrajectory, type Point } from '../physics/trajectory';

export interface AimSuggestion {
  angleDeg: number;
  power: number;
  score: number;
  path: Point[];
  pullX: number;
  pullY: number;
}

/**
 * Búsqueda en rejilla + simulación de trayectorias.
 * Evalúa ángulos y fuerzas, puntúa impactos cercanos a profesores y bloques,
 * y devuelve la mejor sugerencia. No usa aprendizaje automático.
 */
export function suggestAim(level: LevelDef): AimSuggestion | null {
  const targets = [
    ...level.teachers.map((t) => ({ x: t.x, y: t.y, weight: 3.2 })),
    ...level.blocks.map((b) => ({ x: b.x, y: b.y, weight: 1 })),
  ];
  if (!targets.length) return null;

  const mass = OWL_MASS[level.owls[0] ?? 'blue'];
  let best: AimSuggestion | null = null;
  for (let angle = 16; angle <= 74; angle += 2) {
    for (let power = 0.48; power <= 1.001; power += 0.06) {
      const rad = (-angle * Math.PI) / 180;
      const pull = MAX_PULL * power;
      const vel = launchVelocity(Math.cos(rad) * pull, Math.sin(rad) * pull, LAUNCH_POWER, mass);
      const path = simulateTrajectory({ x: SLING_X, y: SLING_Y }, vel, 72);
      let score = 0;
      for (const point of path) {
        for (const target of targets) {
          const d = Math.hypot(point.x - target.x, point.y - target.y);
          if (d < 70) score += target.weight * (70 - d);
        }
      }
      if (!best || score > best.score) {
        best = {
          angleDeg: angle,
          power,
          score,
          path,
          pullX: -Math.cos(rad) * pull,
          pullY: -Math.sin(rad) * pull,
        };
      }
    }
  }
  return best && best.score > 8 ? best : best;
}
