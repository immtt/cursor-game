import { BaseStationScene } from './BaseStationScene';

export class HuangquanScene extends BaseStationScene {
  constructor() {
    super({ key: 'HuangquanScene' });
  }

  create(): void {
    this.createWalkableLevel(2800, 600);
    const g = this.add.graphics();
    g.fillStyle(0x8b2030, 0.4);
    for (let i = 0; i < 8; i++) {
      g.fillCircle(400 + i * 280, 480, 24 + (i % 3) * 8);
    }
    void this.run();
  }

  private async run(): Promise<void> {
    await this.say([
      { speaker: '引路游魂', text: '彼岸花开在这条路上。走快点，别听花说话。' },
      { speaker: '孟婆', text: '喝汤之前，先看看你还有什么忘不掉的。', portraitPath: '/assets/characters/core/meng_po' },
    ]);
    this.completeAndReturn();
  }
}
