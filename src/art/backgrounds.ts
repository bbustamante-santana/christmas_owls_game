import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y } from '../game/config';
import type { BiomeId } from '../game/types';

interface Palette {
  skyTop: number;
  skyBot: number;
  hill: number;
  hill2: number;
  ground: number;
  snow: number;
}

const PALETTES: Record<BiomeId, Palette> = {
  village: { skyTop: 0x7ec8f0, skyBot: 0xeaf6ff, hill: 0xd7ecf8, hill2: 0xb9d7ea, ground: 0xf4fbff, snow: 0xffffff },
  school: { skyTop: 0x8fd0c8, skyBot: 0xf4efe2, hill: 0xd9c7a2, hill2: 0xc4ae86, ground: 0xf7f1e4, snow: 0xfffaf0 },
  forest: { skyTop: 0x6fb7d8, skyBot: 0xdff3ea, hill: 0x2f6b4f, hill2: 0x24563f, ground: 0xeaf7f0, snow: 0xffffff },
  mountains: { skyTop: 0x6aa4d8, skyBot: 0xe8f2ff, hill: 0x8aa4c4, hill2: 0x6d88aa, ground: 0xf3f8ff, snow: 0xffffff },
  workshop: { skyTop: 0xf0b27a, skyBot: 0xffe6c8, hill: 0xc9844a, hill2: 0xa86a34, ground: 0xfff1dc, snow: 0xfff8ee },
  night: { skyTop: 0x0d1b3a, skyBot: 0x243868, hill: 0x1a2c52, hill2: 0x142444, ground: 0xdce8ff, snow: 0xf4f8ff },
};

function tree(g: Phaser.GameObjects.Graphics, x: number, y: number, s: number, dark: number): void {
  g.fillStyle(0x6b3e22, 1);
  g.fillRect(x - 5 * s, y - 18 * s, 10 * s, 18 * s);
  g.fillStyle(dark, 1);
  g.fillTriangle(x, y - 78 * s, x - 28 * s, y - 28 * s, x + 28 * s, y - 28 * s);
  g.fillTriangle(x, y - 58 * s, x - 34 * s, y - 8 * s, x + 34 * s, y - 8 * s);
  g.fillStyle(0xffe08a, 1);
  g.fillCircle(x, y - 80 * s, 3.5 * s);
}

export function drawBiome(scene: Phaser.Scene, biome: BiomeId): Phaser.GameObjects.Container {
  const p = PALETTES[biome];
  const root = scene.add.container(0, 0);
  const sky = scene.add.graphics();
  sky.fillGradientStyle(p.skyTop, p.skyTop, p.skyBot, p.skyBot, 1);
  sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  root.add(sky);

  if (biome === 'night') {
    const stars = scene.add.graphics();
    stars.fillStyle(0xfff4c4, 1);
    for (let i = 0; i < 40; i += 1) {
      stars.fillCircle(30 + ((i * 97) % 1220), 20 + ((i * 53) % 260), i % 3 === 0 ? 2.2 : 1.3);
    }
    root.add(stars);
    const moon = scene.add.circle(1120, 90, 34, 0xfff1b8);
    root.add(moon);
  } else {
    root.add(scene.add.circle(1080, 88, 36, 0xffe08a, 0.95));
  }

  const far = scene.add.graphics();
  far.fillStyle(p.hill2, 1);
  far.fillEllipse(220, 430, 520, 180);
  far.fillEllipse(700, 410, 640, 200);
  far.fillEllipse(1120, 440, 480, 170);
  root.add(far);

  const mid = scene.add.graphics();
  mid.fillStyle(p.hill, 1);
  mid.fillEllipse(160, 520, 420, 160);
  mid.fillEllipse(640, 530, 560, 170);
  mid.fillEllipse(1100, 520, 460, 160);
  root.add(mid);

  const deco = scene.add.graphics();
  if (biome === 'village' || biome === 'night') {
    deco.fillStyle(0xb84a3a, 1);
    deco.fillRect(980, 430, 90, 70);
    deco.fillStyle(0x7a2e28, 1);
    deco.fillTriangle(970, 430, 1025, 388, 1080, 430);
    deco.fillStyle(0xffe08a, 1);
    deco.fillRect(1014, 458, 18, 22);
  }
  if (biome === 'school') {
    deco.fillStyle(0xc45c4a, 1);
    deco.fillRect(960, 400, 180, 120);
    deco.fillStyle(0x8d3b32, 1);
    deco.fillTriangle(950, 400, 1050, 340, 1150, 400);
    deco.fillStyle(0xf4e2b0, 1);
    deco.fillRect(1034, 450, 28, 70);
    deco.fillStyle(0x7ec8f0, 1);
    deco.fillRect(980, 430, 28, 24);
    deco.fillRect(1090, 430, 28, 24);
  }
  if (biome === 'workshop') {
    deco.fillStyle(0x8a4b28, 1);
    deco.fillRect(940, 410, 200, 110);
    deco.fillStyle(0x5c3018, 1);
    deco.fillRect(1020, 450, 40, 70);
    deco.fillStyle(0xf0c14a, 1);
    deco.fillCircle(980, 450, 8);
    deco.fillCircle(1100, 450, 8);
  }
  tree(deco, 70, GROUND_Y - 8, 1.1, biome === 'night' ? 0x1d4a38 : 0x2f7a4a);
  tree(deco, 1240, GROUND_Y - 4, 1.25, biome === 'forest' ? 0x1f5a38 : 0x2c6e45);
  tree(deco, 1180, GROUND_Y + 4, 0.85, 0x246640);
  root.add(deco);

  const ground = scene.add.graphics();
  ground.fillStyle(p.ground, 1);
  ground.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
  ground.fillStyle(p.snow, 1);
  ground.fillEllipse(200, GROUND_Y + 8, 280, 28);
  ground.fillEllipse(640, GROUND_Y + 10, 360, 30);
  ground.fillEllipse(1040, GROUND_Y + 8, 300, 26);
  root.add(ground);

  const lights = scene.add.container(0, 0);
  const colors = [0xff5a5a, 0xffd24a, 0x5ad0ff, 0x7dff9a];
  for (let i = 0; i < 10; i += 1) {
    const bulb = scene.add.circle(80 + i * 120, 36 + (i % 2) * 10, 6, colors[i % colors.length]);
    lights.add(bulb);
    scene.tweens.add({
      targets: bulb,
      alpha: 0.25,
      duration: 500 + i * 40,
      yoyo: true,
      repeat: -1,
    });
  }
  root.add(lights);

  const snow = scene.add.particles(0, 0, 'snowflake', {
    x: { min: 0, max: GAME_WIDTH },
    y: -10,
    lifespan: 7000,
    speedY: { min: 30, max: 80 },
    speedX: { min: -20, max: 20 },
    scale: { min: 0.3, max: 0.9 },
    quantity: 2,
    frequency: 80,
    alpha: { start: 0.9, end: 0.1 },
  });
  root.add(snow);

  return root;
}
