import Phaser from 'phaser';
import { AudioEngine } from '../audio/AudioEngine';
import { Session } from '../game/session';
import { CAMPAIGN_LEVELS, getCampaignLevel } from '../levels/catalog';
import { loadSave } from '../persistence/storage';
import { addPoweredBy, makeButton, makePanel, makeTitle } from '../ui/widgets';

export class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  create(): void {
    const result = Session.lastResult;
    AudioEngine.playMenuMusic();
    this.add.rectangle(640, 360, 1280, 720, 0x0d2238, 1);
    makePanel(this, 640, 370, 980, 560);
    if (!result) {
      makeTitle(this, 220, 'Sin resultado', 40);
      makeButton(this, 640, 420, 'Menú', () => this.scene.start('Menu'), 220);
      addPoweredBy(this);
      return;
    }

    makeTitle(this, 180, result.won ? '¡Victoria!' : 'Derrota', 48);
    this.add.image(640, 270, result.won ? 'owl-scarf' : 'teacher-grumpy').setScale(0.55);
    this.add
      .text(640, 360, `Puntos: ${result.score}\nLanzamientos: ${result.shots}  ·  Aciertos: ${result.hits}`, {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '22px',
        color: '#fff6d8',
        align: 'center',
      })
      .setOrigin(0.5);

    for (let i = 0; i < 3; i += 1) {
      this.add.image(560 + i * 80, 430, i < result.stars ? 'star' : 'star-empty').setScale(0.9);
    }

    if (result.won) AudioEngine.win();
    else AudioEngine.lose();

    makeButton(this, 430, 528, 'Reiniciar', () => this.scene.start('Game', { tutorial: false }), 220, 0x7ec8f0);
    if (result.won) {
      makeButton(this, 850, 528, 'Siguiente', () => this.nextLevel(), 220, 0x9be07a);
    } else {
      makeButton(this, 850, 528, 'Niveles', () => this.scene.start('LevelSelect'), 220, 0x9be07a);
    }
    makeButton(this, 640, 608, 'Menú', () => this.scene.start('Menu'), 200, 0xffd0a8);
    addPoweredBy(this);
  }

  private nextLevel(): void {
    const current = Session.currentLevel;
    if (!current) {
      this.scene.start('LevelSelect');
      return;
    }
    if (current.generated) {
      this.scene.start('LevelSelect');
      return;
    }
    const nextIndex = current.index + 1;
    const save = loadSave();
    if (nextIndex <= CAMPAIGN_LEVELS.length && nextIndex <= save.unlocked) {
      Session.currentLevel = getCampaignLevel(nextIndex);
      this.scene.start('Game', { tutorial: false });
      return;
    }
    this.scene.start('LevelSelect');
  }
}
