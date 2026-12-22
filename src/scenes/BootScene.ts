import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.cameras.main.setBackgroundColor('#000000');
    this.load.image('logo-santana', './assets/brand/logo-santana.png');
    this.load.image('logo-santana-clear', './assets/brand/logo-santana-clear.png');
  }

  create(): void {
    this.scene.start('Intro');
  }
}
