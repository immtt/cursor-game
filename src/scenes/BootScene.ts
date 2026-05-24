import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.load.image('difu_map', '/assets/maps/difu_overworld_iso.png');
  }

  create(): void {
    const data = this.scene.settings.data as {
      nextScene?: string;
      dialogue?: unknown;
    };
    const next = data.nextScene ?? 'DifuOverworldScene';
    this.scene.start(next, { dialogue: data.dialogue });
  }
}
