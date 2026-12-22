import { GROUND_Y, TRAJECTORY_AIR, TRAJECTORY_GRAVITY } from '../game/config';

export interface Point {
  x: number;
  y: number;
}

/**
 * Simulación balística discreta alineada con Matter:
 * cada paso aplica gravedad a la velocidad y luego integra la posición.
 */
export function simulateTrajectory(
  origin: Point,
  velocity: Point,
  steps = 42,
  gravity = TRAJECTORY_GRAVITY,
): Point[] {
  const points: Point[] = [];
  let x = origin.x;
  let y = origin.y;
  let vx = velocity.x;
  let vy = velocity.y;
  for (let i = 0; i < steps; i += 1) {
    vx *= 1 - TRAJECTORY_AIR;
    vy *= 1 - TRAJECTORY_AIR;
    vy += gravity;
    x += vx;
    y += vy;
    points.push({ x, y });
    if (y > GROUND_Y + 20 || x > 1400 || x < -40) break;
  }
  return points;
}

export function launchVelocity(pullX: number, pullY: number, power: number): Point {
  return { x: pullX * power, y: pullY * power };
}
