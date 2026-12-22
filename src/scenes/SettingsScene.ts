import Phaser from 'phaser';
import { AudioEngine } from '../audio/AudioEngine';
import { loadSave, updateSave } from '../persistence/storage';
import { addBackdrop, makeButton, makeTitle } from '../ui/widgets';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  create(): void {
    addBackdrop(this);
    makeTitle(this, 80, 'Configuración', 44);
    this.renderControls();
    makeButton(this, 640, 640, 'Volver', () => this.scene.start('Menu'), 220, 0xffd0a8);
  }

  private renderControls(): void {
    this.children.list
      .filter((child) => child.getData('setting'))
      .forEach((child) => child.destroy());

    const save = loadSave();
    const rows: Array<{ y: number; label: string; action: () => void }> = [
      {
        y: 200,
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
        y: 280,
        label: `Sonidos: ${save.settings.sfx ? 'Sí' : 'No'}`,
        action: () => {
          updateSave((s) => {
            s.settings.sfx = !s.settings.sfx;
          });
          this.scene.restart();
        },
      },
      {
        y: 360,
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
        y: 440,
        label: `Volumen efectos: ${Math.round(save.settings.sfxVolume * 100)}%`,
        action: () => {
          updateSave((s) => {
            s.settings.sfxVolume = s.settings.sfxVolume >= 1 ? 0.2 : Number((s.settings.sfxVolume + 0.2).toFixed(1));
          });
          this.scene.restart();
        },
      },
      {
        y: 520,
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
      const btn = makeButton(this, 640, row.y, row.label, row.action, 520, 0x7ec8f0);
      btn.setData('setting', true);
    });
  }
}
