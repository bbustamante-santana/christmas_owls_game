import Phaser from 'phaser';
import { CAMPAIGN_LEVELS } from '../levels/catalog';
import { Session } from '../game/session';
import { setTutorialDone } from '../persistence/storage';
import { addBackdrop, addPoweredBy, makeButton, makeTitle } from '../ui/widgets';
import { AudioEngine } from '../audio/AudioEngine';

const STEPS = [
  'Arrastra un búho hacia atrás en la resortera para cargar el lanzamiento.',
  'Suelta para disparar. La fuerza depende de cuánto estires y el ángulo.',
  'Mientras vuela, toca la pantalla para usar su habilidad especial.',
  'Bufanda: impacto pesado. Invierno: congela. Duende: se divide. Reno: impulso.',
  'Derriba las estructuras y a los profesores gruñones para ganar estrellas.',
];

export class TutorialScene extends Phaser.Scene {
  private step = 0;
  private body!: Phaser.GameObjects.Text;

  constructor() {
    super('Tutorial');
  }

  create(): void {
    addBackdrop(this);
    makeTitle(this, 80, 'Tutorial interactivo', 42);
    AudioEngine.playTutorialMusic();
    this.add.image(640, 250, 'owl-scarf').setScale(0.7);
    this.body = this.add
      .text(640, 400, STEPS[0], {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '24px',
        color: '#fff6d8',
        align: 'center',
        wordWrap: { width: 760 },
      })
      .setOrigin(0.5);

    makeButton(this, 430, 528, 'Siguiente', () => this.next(), 220, 0x7ec8f0);
    makeButton(this, 850, 528, 'Probar ahora', () => this.playDemo(), 230, 0x9be07a);
    makeButton(this, 640, 608, 'Volver', () => this.scene.start('Menu'), 200, 0xffd0a8);
    addPoweredBy(this);
  }

  private next(): void {
    this.step = (this.step + 1) % STEPS.length;
    this.body.setText(STEPS[this.step]);
  }

  private playDemo(): void {
    setTutorialDone();
    Session.currentLevel = { ...CAMPAIGN_LEVELS[0], name: 'Tutorial: primer disparo' };
    this.scene.start('Game', { tutorial: true });
  }
}
