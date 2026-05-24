import { BaseStationScene } from './BaseStationScene';

export class JinjiScene extends BaseStationScene {
  constructor() {
    super({ key: 'JinjiScene' });
  }

  create(): void {
    this.createWalkableLevel(2600, 600);
    const g = this.add.graphics();
    g.fillStyle(0xc9a227, 0.15);
    for (let i = 0; i < 6; i++) {
      g.fillRect(300 + i * 200, 420, 40, 120);
    }
    void this.run();
  }

  private async run(): Promise<void> {
    await this.say([
      { text: '金鸡山的晨昏光影交错，木人桩列于道旁。' },
      { speaker: '你', text: '路引在握，且试这魂体还剩多少武力。' },
    ]);

    const result = await this.runBattle('jinji_martial_test');

    if (result.outcome === 'win') {
      await this.say([
        { text: '木人桩上留下深浅不一的刀痕。' },
        { speaker: '你', text: '武力未散……生前那一身本事，似乎还在。' },
      ]);
    } else {
      await this.say([
        { text: '刀锋偏了，木人纹丝不动。' },
        { speaker: '你', text: '这具魂体……比想象中更虚。' },
      ]);
    }

    this.completeAndReturn();
  }
}
