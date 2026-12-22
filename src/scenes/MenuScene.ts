import Phaser from 'phaser';
import { AudioEngine } from '../audio/AudioEngine';
import { loadSave } from '../persistence/storage';
import { addBackdrop, makeButton, makeTitle } from '../ui/widgets';
import { difficultyLabel } from '../ai/adaptive';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create(): void {
    addBackdrop(this);
    makeTitle(this, 92, 'Christmas Owls', 56);
    this.add
      .text(640, 150, 'La rebelión de los Grinch', {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '28px',
        color: '#ffe08a',
      })
      .setOrigin(0.5);

    const mascot = this.add.image(640, 300, 'owl-reindeer').setScale(0.72);
    this.tweens.add({
      targets: mascot,
      y: 312,
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    makeButton(this, 640, 430, 'Jugar', () => {
      const save = loadSave();
      this.scene.start(save.tutorialDone ? 'LevelSelect' : 'Tutorial');
    });
    makeButton(this, 640, 500, 'Niveles', () => this.scene.start('LevelSelect'), 280, 0x7ec8f0);
    makeButton(this, 470, 580, 'Tutorial', () => this.scene.start('Tutorial'), 220, 0x9be07a);
    makeButton(this, 810, 580, 'Estadísticas', () => this.scene.start('Stats'), 220, 0x9be07a);
    makeButton(this, 640, 650, 'Configuración', () => this.scene.start('Settings'), 260, 0xffd0a8);

    this.add
      .text(640, 700, `Dificultad adaptativa: ${difficultyLabel()}`, {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#d7ecff',
      })
      .setOrigin(0.5);

    AudioEngine.syncMusic();
  }
}
