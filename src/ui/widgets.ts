import Phaser from 'phaser';
import { AudioEngine } from '../audio/AudioEngine';

export function addBackdrop(scene: Phaser.Scene, color = 0x10263d, decorations = true): void {
  scene.add.rectangle(640, 360, 1280, 720, color, 1);
  if (!decorations) return;
  scene.add.image(120, 140, 'owl-santa').setScale(0.36).setAlpha(0.95);
  scene.add.image(1160, 140, 'owl-scarf').setScale(0.32);
  scene.add.image(120, 590, 'owl-blue').setScale(0.3);
  scene.add.image(1160, 590, 'owl-elf').setScale(0.3);
}

export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  width = 280,
  fill = 0xf0b429,
): Phaser.GameObjects.Container {
  const bg = scene.add.rectangle(0, 0, width, 58, fill, 1).setStrokeStyle(4, 0x7a4e10);
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
      fontSize: '26px',
      color: '#3a2508',
      fontStyle: 'bold',
    })
    .setOrigin(0.5);
  const btn = scene.add.container(x, y, [bg, text]);
  bg.setInteractive({ useHandCursor: true });
  bg.on('pointerover', () => bg.setFillStyle(0xffd56a));
  bg.on('pointerout', () => bg.setFillStyle(fill));
  bg.on('pointerup', () => {
    AudioEngine.unlock();
    AudioEngine.click();
    onClick();
  });
  return btn;
}

export function makeTitle(scene: Phaser.Scene, y: number, text: string, size = 48): Phaser.GameObjects.Text {
  return scene.add
    .text(640, y, text, {
      fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
      fontSize: `${size}px`,
      color: '#fff6d8',
      fontStyle: 'bold',
      align: 'center',
      stroke: '#1a3350',
      strokeThickness: 8,
    })
    .setOrigin(0.5);
}

export function makePanel(scene: Phaser.Scene, x: number, y: number, w: number, h: number): Phaser.GameObjects.Rectangle {
  return scene.add.rectangle(x, y, w, h, 0x16324c, 0.88).setStrokeStyle(4, 0xf0b429);
}
