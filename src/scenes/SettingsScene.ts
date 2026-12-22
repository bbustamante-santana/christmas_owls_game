import Phaser from 'phaser';
import { AudioEngine } from '../audio/AudioEngine';
import { loadSave, updateSave } from '../persistence/storage';
import { addBackdrop, addPoweredBy, makeButton, makeTitle } from '../ui/widgets';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  create(): void {
    addBackdrop(this);
    makeTitle(this, 52, 'Configuración', 42);
    AudioEngine.playMenuMusic();
    this.renderControls();
    makeButton(this, 640, 508, 'Cómo instalar', () => {
      window.location.href = './instalar.html';
    }, 280, 0x9be07a);
    makeButton(this, 640, 628, 'Volver', () => this.scene.start('Menu'), 220, 0xffd0a8);
    addPoweredBy(this);
  }

  private renderControls(): void {
    this.children.list
      .filter((child) => child.getData('setting'))
      .forEach((child) => child.destroy());

    const save = loadSave();
    const rows: Array<{ y: number; label: string; action: () => void }> = [
      {
        y: 148,
        label: `Música: ${save.settings.music ? 'Sí' : 'No'}`,
        action: () => {
          updateSave((s) => {
            s.settings.music = !s.settings.music;
          });
          AudioEngine.refreshVolumes();
          this.scene.restart();
        },
      },
      {
        y: 220,
        label: `Sonidos: ${save.settings.sfx ? 'Sí' : 'No'}`,
        action: () => {
          updateSave((s) => {
            s.settings.sfx = !s.settings.sfx;
          });
          this.scene.restart();
        },
      },
      {
        y: 292,
        label: `Volumen música: ${Math.round(save.settings.musicVolume * 100)}%`,
        action: () => {
          updateSave((s) => {
            s.settings.musicVolume = s.settings.musicVolume >= 1 ? 0.2 : Number((s.settings.musicVolume + 0.2).toFixed(1));
          });
          AudioEngine.refreshVolumes();
          this.scene.restart();
        },
      },
      {
        y: 364,
        label: `Volumen efectos: ${Math.round(save.settings.sfxVolume * 100)}%`,
        action: () => {
          updateSave((s) => {
            s.settings.sfxVolume = s.settings.sfxVolume >= 1 ? 0.2 : Number((s.settings.sfxVolume + 0.2).toFixed(1));
          });
          this.scene.restart();
        },
      },
      {
        y: 436,
        label: `Asistente de puntería: ${save.settings.aimAssist ? 'Sí' : 'No'}`,
        action: () => {
          updateSave((s) => {
            s.settings.aimAssist = !s.settings.aimAssist;
          });
          this.scene.restart();
        },
      },
    ];

    rows.forEach((row) => {
      const btn = makeButton(this, 640, row.y, row.label, row.action, 420, 0x7ec8f0);
      btn.setData('setting', true);
    });
  }
}
