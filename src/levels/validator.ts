import { GROUND_Y, LAUNCH_POWER, MAX_PULL, SLING_X, SLING_Y, WORLD_GRAVITY } from '../game/config';
import type { LevelDef } from '../game/types';
import { simulateTrajectory } from '../physics/trajectory';

export interface ValidationReport {
  ok: boolean;
  reasons: string[];
  reachableShots: number;
}

interface SimBody {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  kind: 'block' | 'teacher';
}

function overlaps(a: SimBody, b: SimBody): boolean {
  return Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;
}

/**
 * Validación por simulación:
 * 1) Deja caer la estructura unos frames para detectar derrumbes espontáneos.
 * 2) Busca en una rejilla de ángulos y fuerzas disparos que alcancen bloques o profesores.
 */
export function validateLevel(level: LevelDef): ValidationReport {
  const reasons: string[] = [];
  if (level.teachers.length === 0) reasons.push('sin profesores');
  if (level.blocks.length === 0) reasons.push('sin estructura');

  const bodies: SimBody[] = [
    ...level.blocks.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h, vx: 0, vy: 0, kind: 'block' as const })),
    ...level.teachers.map((t) => ({ x: t.x, y: t.y, w: 46, h: 46, vx: 0, vy: 0, kind: 'teacher' as const })),
  ];

  const startY = bodies.map((b) => b.y);
  for (let step = 0; step < 90; step += 1) {
    for (const body of bodies) {
      body.vy += WORLD_GRAVITY * 0.22;
      body.x += body.vx;
      body.y += body.vy;
      const half = body.h / 2;
      if (body.y + half > GROUND_Y) {
        body.y = GROUND_Y - half;
        body.vy *= -0.05;
        body.vx *= 0.8;
      }
    }
    for (let i = 0; i < bodies.length; i += 1) {
      for (let j = i + 1; j < bodies.length; j += 1) {
        if (!overlaps(bodies[i], bodies[j])) continue;
        const a = bodies[i];
        const b = bodies[j];
        const push = (a.h + b.h) / 2 - Math.abs(a.y - b.y);
        if (a.y < b.y) {
          a.y -= push * 0.25;
          b.y += push * 0.25;
        } else {
          b.y -= push * 0.25;
          a.y += push * 0.25;
        }
        a.vy *= 0.4;
        b.vy *= 0.4;
      }
    }
  }

  const collapsedTeachers = bodies.filter((b, i) => b.kind === 'teacher' && Math.abs(b.y - startY[i]) > 70).length;
  if (collapsedTeachers > 0) reasons.push('la estructura se derrumba sola');

  let reachableShots = 0;
  const targets = [
    ...level.blocks.map((b) => ({ x: b.x, y: b.y, r: Math.max(b.w, b.h) * 0.55 })),
    ...level.teachers.map((t) => ({ x: t.x, y: t.y, r: 36 })),
  ];

  for (let angle = 18; angle <= 72; angle += 6) {
    for (let power = 0.55; power <= 1.001; power += 0.15) {
      const rad = (-angle * Math.PI) / 180;
      const pull = MAX_PULL * power;
      const vx = Math.cos(rad) * pull * LAUNCH_POWER;
      const vy = Math.sin(rad) * pull * LAUNCH_POWER;
      const path = simulateTrajectory({ x: SLING_X, y: SLING_Y }, { x: vx, y: vy }, 70);
      const hit = path.some((p) => targets.some((t) => Math.hypot(p.x - t.x, p.y - t.y) < t.r + 18));
      if (hit) reachableShots += 1;
    }
  }

  if (reachableShots < 3) reasons.push('casi ningún disparo alcanza la estructura');

  return { ok: reasons.length === 0, reasons, reachableShots };
}
