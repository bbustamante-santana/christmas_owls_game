import Phaser from 'phaser';
import { AudioEngine } from '../audio/AudioEngine';
import { OWL_INFO, type OwlId } from '../game/types';

const FONT = 'Trebuchet MS, Arial Rounded MT Bold, Segoe UI, sans-serif';

export function addBackdrop(scene: Phaser.Scene, color = 0x0f2c4a, decorations = true): void {
  scene.add.rectangle(640, 360, 1280, 720, color, 1);
  const glow = scene.add.graphics();
  glow.fillStyle(0x1f6f8a, 0.28);
  glow.fillEllipse(640, 80, 900, 220);
  glow.fillStyle(0xc43b3b, 0.12);
  glow.fillEllipse(200, 640, 420, 180);
  glow.fillStyle(0xf0b429, 0.1);
  glow.fillEllipse(1100, 620, 380, 160);

  if (!decorations) return;
  scene.add.image(92, 128, 'owl-santa').setScale(0.34).setAlpha(0.95);
  scene.add.image(1188, 128, 'owl-reindeer').setScale(0.32);
}

export function addPoweredBy(scene: Phaser.Scene, y = 698): void {
  const label = 'Powered by Unidad Educativa Santana Unesa S.A. (Ecuador)';
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: FONT,
      fontSize: '16px',
      color: '#ffe9a8',
      fontStyle: 'bold',
    })
    .setOrigin(0, 0.5);

  const hasLogo = scene.textures.exists('logo-santana-clear');
  const logo = hasLogo ? scene.add.image(0, 0, 'logo-santana-clear').setOrigin(0, 0.5) : null;
  if (logo) logo.setScale(34 / logo.height);

  const gap = logo ? 10 : 0;
  const logoWidth = logo ? logo.displayWidth : 0;
  const total = logoWidth + gap + text.width;
  const left = 640 - total / 2;
  if (logo) logo.setPosition(left, y).setDepth(30);
  text.setPosition(left + logoWidth + gap, y).setDepth(30);
}

export function makeXmasTitle(scene: Phaser.Scene, x: number, y: number, size = 72): Phaser.GameObjects.Container {
  const xLetter = scene.add
    .text(0, 4, 'X', {
      fontFamily: FONT,
      fontSize: `${Math.round(size * 1.22)}px`,
      color: '#ff2a2a',
      fontStyle: 'bold',
      stroke: '#7a0d0d',
      strokeThickness: 10,
    })
    .setOrigin(0, 0.5)
    .setAngle(-14);

  const rest = scene.add
    .text(0, 0, 'mas Owls', {
      fontFamily: FONT,
      fontSize: `${size}px`,
      color: '#fff6d8',
      fontStyle: 'bold',
      stroke: '#16324c',
      strokeThickness: 10,
    })
    .setOrigin(0, 0.5);

  rest.setX(xLetter.width - 6);
  const container = scene.add.container(0, y, [xLetter, rest]);
  container.setX(x - (rest.x + rest.width) / 2);
  return container;
}

function lighten(color: number, amount = 0.18): number {
  const r = Math.min(255, ((color >> 16) & 0xff) + Math.round(255 * amount));
  const g = Math.min(255, ((color >> 8) & 0xff) + Math.round(255 * amount));
  const b = Math.min(255, (color & 0xff) + Math.round(255 * amount));
  return (r << 16) | (g << 8) | b;
}

function paintPill(
  gfx: Phaser.GameObjects.Graphics,
  width: number,
  height: number,
  fill: number,
): void {
  const radius = height / 2;
  gfx.clear();
  gfx.fillStyle(0x000000, 0.2);
  gfx.fillRoundedRect(-width / 2, -height / 2 + 4, width, height, radius);
  gfx.fillStyle(fill, 1);
  gfx.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
  gfx.fillStyle(0xffffff, 0.28);
  gfx.fillRoundedRect(-width / 2 + 10, -height / 2 + 5, width - 20, Math.max(10, height * 0.32), radius * 0.7);
  gfx.lineStyle(3, 0xffffff, 0.45);
  gfx.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
}

export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  width = 240,
  fill = 0xf0b429,
  height = 56,
): Phaser.GameObjects.Container {
  const gfx = scene.add.graphics();
  paintPill(gfx, width, height, fill);
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: FONT,
      fontSize: height >= 54 ? '22px' : '18px',
      color: '#2d1b06',
      fontStyle: 'bold',
    })
    .setOrigin(0.5);
  const btn = scene.add.container(x, y, [gfx, text]);
  gfx.setInteractive(new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height), Phaser.Geom.Rectangle.Contains);
  gfx.input!.cursor = 'pointer';
  gfx.on('pointerover', () => {
    paintPill(gfx, width, height, lighten(fill));
    btn.setScale(1.04);
  });
  gfx.on('pointerout', () => {
    paintPill(gfx, width, height, fill);
    btn.setScale(1);
  });
  gfx.on('pointerdown', () => btn.setScale(0.97));
  gfx.on('pointerup', () => {
    btn.setScale(1);
    AudioEngine.unlock();
    AudioEngine.click();
    onClick();
  });
  return btn;
}

export function makeTitle(scene: Phaser.Scene, y: number, text: string, size = 48): Phaser.GameObjects.Text {
  return scene.add
    .text(640, y, text, {
      fontFamily: FONT,
      fontSize: `${size}px`,
      color: '#fff6d8',
      fontStyle: 'bold',
      align: 'center',
      stroke: '#1a3350',
      strokeThickness: 8,
    })
    .setOrigin(0.5);
}

export function makePanel(scene: Phaser.Scene, x: number, y: number, w: number, h: number): Phaser.GameObjects.Graphics {
  const panel = scene.add.graphics();
  panel.fillStyle(0x16324c, 0.94);
  panel.fillRoundedRect(x - w / 2, y - h / 2, w, h, 28);
  panel.lineStyle(4, 0xf0b429, 1);
  panel.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 28);
  return panel;
}

export function addOwlRoster(scene: Phaser.Scene, y = 292): void {
  const ids: OwlId[] = ['scarf', 'blue', 'elf', 'reindeer'];
  ids.forEach((id, index) => {
    const x = 250 + index * 260;
    const card = scene.add.graphics();
    card.fillStyle(0x173a5c, 0.94);
    card.fillRoundedRect(x - 115, y - 84, 230, 168, 22);
    card.lineStyle(3, 0xffd56a, 1);
    card.strokeRoundedRect(x - 115, y - 84, 230, 168, 22);
    scene.add.image(x, y - 28, OWL_INFO[id].texture).setScale(0.34);
    scene.add
      .text(x, y + 48, OWL_INFO[id].name, {
        fontFamily: FONT,
        fontSize: '22px',
        color: '#fff6d8',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    scene.add
      .text(x, y + 72, OWL_INFO[id].ability, {
        fontFamily: FONT,
        fontSize: '16px',
        color: '#9be7ff',
      })
      .setOrigin(0.5);
    void card;
  });
}
