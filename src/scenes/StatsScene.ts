import Phaser from 'phaser';
import { currentSkill, difficultyLabel } from '../ai/adaptive';
import { loadSave } from '../persistence/storage';
import { addBackdrop, addPoweredBy, makeButton, makePanel, makeTitle } from '../ui/widgets';
import { AudioEngine } from '../audio/AudioEngine';

export class StatsScene extends Phaser.Scene {
  constructor() {
    super('Stats');
  }

  create(): void {
    addBackdrop(this);
    makeTitle(this, 70, 'Estadísticas', 44);
    AudioEngine.playMenuMusic();
    makePanel(this, 640, 340, 720, 420);
    const save = loadSave();
    const accuracy = save.stats.shots ? Math.round((save.stats.hits / save.stats.shots) * 100) : 0;
    const winRate = save.stats.gamesPlayed ? Math.round((save.stats.victories / save.stats.gamesPlayed) * 100) : 0;
    const stars = Object.values(save.levels).reduce((sum, level) => sum + level.stars, 0);
    const lines = [
      `Partidas: ${save.stats.gamesPlayed}`,
      `Victorias: ${save.stats.victories}   Derrotas: ${save.stats.defeats}`,
      `Porcentaje de victorias: ${winRate}%`,
      `Lanzamientos: ${save.stats.shots}   Precisión: ${accuracy}%`,
      `Puntuación total: ${save.stats.totalScore}`,
      `Estrellas conseguidas: ${stars}`,
      `Habilidades usadas: ${save.stats.abilityUses}`,
      `Niveles generados superados: ${save.stats.generatedClears}`,
      `Dificultad adaptativa: ${difficultyLabel()} (${currentSkill().toFixed(2)})`,
      'La dificultad usa medias móviles de victorias y precisión.',
    ];
    this.add
      .text(640, 340, lines.join('\n'), {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '22px',
        color: '#fff6d8',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);
    makeButton(this, 640, 628, 'Volver', () => this.scene.start('Menu'), 220, 0xffd0a8);
    addPoweredBy(this);
  }
}
