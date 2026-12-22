import Phaser from 'phaser';
import { generateLevel } from '../levels/generator';
import { CAMPAIGN_LEVELS } from '../levels/catalog';
import { getLevelProgress, loadSave, saveGeneratedLevel } from '../persistence/storage';
import { Session } from '../game/session';
import { addBackdrop, makeButton, makeTitle } from '../ui/widgets';
import { currentSkill, difficultyLabel } from '../ai/adaptive';
import type { LevelDef } from '../game/types';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelect');
  }

  create(): void {
    addBackdrop(this, 0x12324f, false);
    makeTitle(this, 58, 'Elige un nivel', 42);
    const save = loadSave();

    CAMPAIGN_LEVELS.forEach((level, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const x = 220 + col * 210;
      const y = 180 + row * 150;
      const locked = level.index > save.unlocked;
      const progress = getLevelProgress(level.id);
      const card = this.add.rectangle(x, y, 180, 120, locked ? 0x2a3c4e : 0x1d4d73, 0.95).setStrokeStyle(3, 0xf0b429);
      this.add
        .text(x, y - 28, `${level.index}`, {
          fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
          fontSize: '28px',
          color: '#fff6d8',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      this.add
        .text(x, y + 6, locked ? 'Bloqueado' : level.name, {
          fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
          fontSize: '14px',
          color: '#d7ecff',
          align: 'center',
          wordWrap: { width: 160 },
        })
        .setOrigin(0.5);
      this.add
        .text(x, y + 38, locked ? '' : '★'.repeat(progress.stars) + '☆'.repeat(3 - progress.stars), {
          fontSize: '18px',
          color: '#ffd24a',
        })
        .setOrigin(0.5);
      if (!locked) {
        card.setInteractive({ useHandCursor: true });
        card.on('pointerup', () => this.startLevel(level));
      }
    });

    this.add
      .text(640, 470, `Dificultad actual: ${difficultyLabel()}  ·  factor ${currentSkill().toFixed(2)}`, {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#ffe08a',
      })
      .setOrigin(0.5);

    makeButton(this, 400, 540, 'Generar nivel', () => {
      const seed = (Date.now() ^ Math.floor(Math.random() * 1_000_000)) >>> 0;
      const level = generateLevel(seed, currentSkill());
      saveGeneratedLevel(level);
      this.startLevel(level);
    }, 260, 0x9be07a);

    makeButton(this, 880, 540, 'Volver', () => this.scene.start('Menu'), 220, 0xffd0a8);

    const generated = save.generated.slice(0, 4);
    generated.forEach((level, i) => {
      const x = 220 + i * 250;
      const y = 640;
      const card = this.add.rectangle(x, y, 220, 70, 0x24563f, 0.95).setStrokeStyle(3, 0x9be07a);
      this.add
        .text(x, y, `${level.name}\n★ ${getLevelProgress(level.id).stars}`, {
          fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
          fontSize: '14px',
          color: '#f4ffe8',
          align: 'center',
        })
        .setOrigin(0.5);
      card.setInteractive({ useHandCursor: true });
      card.on('pointerup', () => this.startLevel(level));
    });
  }

  private startLevel(level: LevelDef): void {
    Session.currentLevel = level;
    this.scene.start('Game');
  }
}
