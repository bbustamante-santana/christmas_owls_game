import Phaser from 'phaser';
import { AudioEngine } from '../audio/AudioEngine';
import { loadSave } from '../persistence/storage';
import { addBackdrop, addOwlRoster, addPoweredBy, makeButton, makeXmasTitle } from '../ui/widgets';
import { difficultyLabel } from '../ai/adaptive';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create(): void {
    addBackdrop(this);
    makeXmasTitle(this, 640, 62, 64);
    this.add
      .text(640, 118, 'La rebelión de los Grinch', {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '28px',
        color: '#ffe08a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    addOwlRoster(this, 258);

    makeButton(this, 640, 430, 'Jugar', () => {
      const save = loadSave();
      this.scene.start(save.tutorialDone ? 'LevelSelect' : 'Tutorial');
    }, 260, 0xf0b429);
    makeButton(this, 430, 508, 'Niveles', () => this.scene.start('LevelSelect'), 230, 0x7ec8f0);
    makeButton(this, 850, 508, 'Tutorial', () => this.scene.start('Tutorial'), 230, 0x9be07a);
    makeButton(this, 430, 580, 'Estadísticas', () => this.scene.start('Stats'), 230, 0xffd0a8);
    makeButton(this, 850, 580, 'Configuración', () => this.scene.start('Settings'), 230, 0xffd0a8);

    this.add
      .text(640, 624, `Dificultad adaptativa: ${difficultyLabel()}`, {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '18px',
        color: '#d7ecff',
      })
      .setOrigin(0.5);

    const installLink = this.add
      .text(640, 650, 'Cómo instalar en iPhone y Android', {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '18px',
        color: '#9be7ff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    installLink.on('pointerup', () => {
      AudioEngine.unlock();
      AudioEngine.click();
      window.location.href = './instalar.html';
    });

    addPoweredBy(this, 698);
    AudioEngine.playMenuMusic();
    this.add
      .text(640, 672, `♪ ${AudioEngine.getMusicState().name ?? 'Villancico'}`, {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#ffe08a',
      })
      .setOrigin(0.5);
  }
}
