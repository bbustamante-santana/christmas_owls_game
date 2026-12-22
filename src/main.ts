import Phaser from 'phaser';
import './style.css';
import { GAME_HEIGHT, GAME_WIDTH } from './game/config';
import { BootScene } from './scenes/BootScene';
import { IntroScene } from './scenes/IntroScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MenuScene } from './scenes/MenuScene';
import { LevelSelectScene } from './scenes/LevelSelectScene';
import { TutorialScene } from './scenes/TutorialScene';
import { GameScene } from './scenes/GameScene';
import { PauseScene } from './scenes/PauseScene';
import { ResultScene } from './scenes/ResultScene';
import { SettingsScene } from './scenes/SettingsScene';
import { StatsScene } from './scenes/StatsScene';
import { AudioEngine } from './audio/AudioEngine';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#12324f',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  physics: {
    default: 'matter',
    matter: {
      gravity: { x: 0, y: 1.15 },
      debug: false,
      enableSleeping: false,
    },
  },
  input: {
    activePointers: 3,
  },
  scene: [
    BootScene,
    IntroScene,
    PreloadScene,
    MenuScene,
    LevelSelectScene,
    TutorialScene,
    GameScene,
    PauseScene,
    ResultScene,
    SettingsScene,
    StatsScene,
  ],
};

const game = new Phaser.Game(config);
(window as unknown as { christmasOwls: Phaser.Game; christmasOwlsAudio: typeof AudioEngine }).christmasOwls = game;
(window as unknown as { christmasOwlsAudio: typeof AudioEngine }).christmasOwlsAudio = AudioEngine;

window.addEventListener('pointerdown', () => AudioEngine.unlock(), { once: true });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  });
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const installBtn = document.getElementById('install-btn') as HTMLButtonElement | null;

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event as BeforeInstallPromptEvent;
  if (installBtn) installBtn.hidden = false;
});

installBtn?.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  await deferredPrompt.prompt();
  deferredPrompt = null;
  installBtn.hidden = true;
});

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

export default game;
