import Phaser from 'phaser';
import { createGameTextures } from '../art/textures';
import { makeTitle } from '../ui/widgets';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload(): void {
    this.cameras.main.setBackgroundColor('#12324f');
    makeTitle(this, 300, 'Cargando el invierno...', 40);
    const barBg = this.add.rectangle(640, 380, 420, 24, 0x0b1c2d).setStrokeStyle(3, 0xf0b429);
    const bar = this.add.rectangle(434, 380, 8, 16, 0xf0b429).setOrigin(0, 0.5);
    this.load.on('progress', (value: number) => {
      bar.width = 400 * value;
    });
    void barBg;

    this.load.image('owl-scarf', './assets/owls/owl-scarf.png');
    this.load.image('owl-blue', './assets/owls/owl-blue.png');
    this.load.image('owl-elf', './assets/owls/owl-elf.png');
    this.load.image('owl-reindeer', './assets/owls/owl-reindeer.png');
    this.load.image('owl-santa', './assets/owls/owl-santa.png');
    this.load.image('teacher-grumpy', './assets/teachers/teacher-grumpy.png');
    this.load.image('teacher-frost', './assets/teachers/teacher-frost.png');
    this.load.image('teacher-holly', './assets/teachers/teacher-holly.png');
    this.load.image('teacher-principal', './assets/teachers/teacher-principal.png');
    this.load.image('logo-santana', './assets/brand/logo-santana.png');
    this.load.image('logo-santana-clear', './assets/brand/logo-santana-clear.png');
  }

  create(): void {
    createGameTextures(this);
    this.scene.start('Menu');
  }
}
