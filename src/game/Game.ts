import Phaser from 'phaser';
import { BootScene } from '../scenes/BootScene';
import { BattleScene } from '../scenes/BattleScene';
import { DifuOverworldScene } from '../scenes/DifuOverworldScene';
import { EgoulingScene } from '../scenes/EgoulingScene';
import { HuangquanScene } from '../scenes/HuangquanScene';
import { JinjiScene } from '../scenes/JinjiScene';
import { TudiMiaoScene } from '../scenes/TudiMiaoScene';
import { TudiReceptionScene } from '../scenes/TudiReceptionScene';
import { WangxiangScene } from '../scenes/WangxiangScene';
import type { DialogueUI } from '../ui/DialogueUI';

let gameInstance: Phaser.Game | null = null;

export function createGame(dialogue: DialogueUI, startScene = 'TudiReceptionScene'): Phaser.Game {
  if (gameInstance) {
    gameInstance.destroy(true);
    gameInstance = null;
  }

  const container = document.getElementById('game-container')!;
  container.classList.add('game-active');

  gameInstance = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0a0908',
    physics: {
      default: 'arcade',
      arcade: { gravity: { x: 0, y: 0 }, debug: false },
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [
      BootScene,
      TudiReceptionScene,
      DifuOverworldScene,
      TudiMiaoScene,
      HuangquanScene,
      WangxiangScene,
      EgoulingScene,
      JinjiScene,
      BattleScene,
    ],
  });

  gameInstance.registry.set('dialogue', dialogue);
  gameInstance.scene.start('BootScene', { nextScene: startScene, dialogue });

  return gameInstance;
}

export function destroyGame(): void {
  gameInstance?.destroy(true);
  gameInstance = null;
}
