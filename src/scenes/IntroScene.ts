import Phaser from 'phaser';

export class IntroScene extends Phaser.Scene {
  private leaving = false;

  constructor() {
    super('Intro');
  }

  create(): void {
    this.leaving = false;
    this.cameras.main.setBackgroundColor('#000000');
    this.add.rectangle(640, 360, 1280, 720, 0x000000, 1);

    const logo = this.add.image(640, 330, 'logo-santana-clear').setAlpha(0);
    const maxWidth = 560;
    logo.setScale(Math.min(1, maxWidth / logo.width));

    const caption = this.add
      .text(640, 560, 'Unidad Educativa Santana  ·  Unesa S.A.  ·  Ecuador', {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '22px',
        color: '#d6e4ff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setAlpha(0);

    const hint = this.add
      .text(640, 680, 'Toca para continuar', {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#8aa0c2',
      })
      .setOrigin(0.5)
      .setAlpha(0);

    this.tweens.add({
      targets: [logo, caption],
      alpha: 1,
      duration: 800,
      ease: 'Sine.easeOut',
    });
    this.tweens.add({
      targets: hint,
      alpha: 0.9,
      delay: 900,
      duration: 400,
    });

    this.time.delayedCall(2800, () => this.leave());
    window.setTimeout(() => {
      if (this.scene.isActive('Intro')) this.leave();
    }, 3000);
    this.input.once('pointerdown', () => this.leave());
    this.input.keyboard?.once('keydown', () => this.leave());
  }

  private leave(): void {
    if (this.leaving) return;
    this.leaving = true;
    this.scene.start('Preload');
  }
}
