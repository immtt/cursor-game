import Phaser from 'phaser';
import { StoryDirector } from '../game/StoryDirector';
import type { DialogueUI } from '../ui/DialogueUI';

/** 土地庙接引（非行走） */
export class TudiReceptionScene extends Phaser.Scene {
  private dialogue!: DialogueUI;

  constructor() {
    super({ key: 'TudiReceptionScene' });
  }

  init(data: { dialogue: DialogueUI }): void {
    this.dialogue = data.dialogue;
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0a0908');
    void this.run();
  }

  private async run(): Promise<void> {
    await this.dialogue.sequence([
      { speaker: '土地婆', text: '又一个迷路的。路引拿着，别走错站。' },
      { speaker: '土地婆', text: '前方是十三站。每一站都有人等你，也有一件事要你面对。' },
      { text: '她指向远处蜿蜒的冥路。地图上，第一站已经亮起。' },
    ]);
    StoryDirector.maxUnlockedOrder = Math.max(StoryDirector.maxUnlockedOrder, 1);
    StoryDirector.persist({ sceneKey: 'DifuOverworldScene' });
    this.scene.start('DifuOverworldScene', { dialogue: this.dialogue });
  }
}
