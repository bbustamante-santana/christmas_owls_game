import { LAUNCH_POWER, TRAJECTORY_AIR, TRAJECTORY_GRAVITY } from '../game/config';
import { GROUND_Y } from '../game/config';

export interface Point {
  x: number;
  y: number;
}

/**
 * Tiro parabólico en caída libre, discretizado como Matter:
 * 1) la gravedad suma aceleración constante a vy  (caída libre)
 * 2) se integra la posición: x += vx, y += vy
 * La resistencia del aire es mínima para que el arco se parezca al vacío.
 *
 * Resortera (Hooke): la energía elástica es (1/2) k x^2, así que
 * la rapidez de salida crece en proporción al estirón.
 * Conservación de energía: (1/2) m v^2 = (1/2) k x^2  =>  v = x * sqrt(k/m)
 * En el juego: v = estirón * k / sqrt(masa)
 */
export function simulateTrajectory(
  origin: Point,
  velocity: Point,
  steps = 56,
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

export function launchVelocity(pullX: number, pullY: number, power = LAUNCH_POWER, mass = 1): Point {
  const stretch = Math.hypot(pullX, pullY);
  if (stretch < 0.001) return { x: 0, y: 0 };
  const speed = (stretch * power) / Math.sqrt(Math.max(0.6, mass));
  return {
    x: (pullX / stretch) * speed,
    y: (pullY / stretch) * speed,
  };
}

export function pullPower(pullX: number, pullY: number, maxPull: number): number {
  return Math.max(0, Math.min(1, Math.hypot(pullX, pullY) / maxPull));
}
