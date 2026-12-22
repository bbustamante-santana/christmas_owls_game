import Phaser from 'phaser';
import { makeButton, makePanel, makeTitle } from '../ui/widgets';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super('Pause');
  }

  create(): void {
    this.add.rectangle(640, 360, 1280, 720, 0x061018, 0.62);
    makePanel(this, 640, 360, 480, 420);
    makeTitle(this, 196, 'Pausa', 48);
    makeButton(this, 640, 286, 'Continuar', () => {
      this.scene.stop();
      this.scene.resume('Game');
    }, 260);
    makeButton(this, 640, 362, 'Reiniciar', () => {
      const tutorial = Boolean((this.scene.get('Game') as Phaser.Scene & { tutorial?: boolean }).tutorial);
      this.scene.stop();
      this.scene.stop('Game');
      this.scene.start('Game', { tutorial });
    }, 260, 0x7ec8f0);
    makeButton(this, 640, 438, 'Niveles', () => {
      this.scene.stop('Game');
      this.scene.start('LevelSelect');
    }, 260, 0xffd0a8);
  }
}
