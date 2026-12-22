export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const GROUND_Y = 648;
export const SLING_X = 196;
export const SLING_Y = 518;
export const MAX_PULL = 168;
export const LAUNCH_POWER = 0.205;
/** Aceleración vertical por frame a 60 Hz, medida en Matter con gravity.y = 1.15. */
export const TRAJECTORY_GRAVITY = 0.348;
export const TRAJECTORY_AIR = 0.003;
export const WORLD_GRAVITY = 1.15;
export const OWL_RADIUS = 28;
export const SETTLE_SPEED = 0.18;
export const SETTLE_FRAMES = 50;
export const SHOT_TIMEOUT_MS = 9000;
export const GRAB_RADIUS = 110;

/** Masa relativa: a igual estirón, el búho más pesado sale un poco más lento. */
export const OWL_MASS: Record<'scarf' | 'blue' | 'elf' | 'reindeer', number> = {
  scarf: 1.28,
  blue: 1,
  elf: 0.9,
  reindeer: 1.06,
};
