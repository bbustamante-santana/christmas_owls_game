import Phaser from 'phaser';
import { makeButton, makePanel, makeTitle } from '../ui/widgets';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super('Pause');
  }

  create(): void {
    this.add.rectangle(640, 360, 1280, 720, 0x061018, 0.62);
    makePanel(this, 640, 360, 460, 380);
    makeTitle(this, 230, 'Pausa', 44);
    makeButton(this, 640, 320, 'Continuar', () => {
      this.scene.stop();
      this.scene.resume('Game');
    });
    makeButton(this, 640, 400, 'Reiniciar', () => {
      this.scene.stop();
      this.scene.stop('Game');
      this.scene.start('Game');
    }, 280, 0x7ec8f0);
    makeButton(this, 640, 480, 'Niveles', () => {
      this.scene.stop('Game');
      this.scene.start('LevelSelect');
    }, 280, 0xffd0a8);
  }
}
