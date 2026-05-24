import { BaseStationScene } from './BaseStationScene';

export class WangxiangScene extends BaseStationScene {
  constructor() {
    super({ key: 'WangxiangScene' });
  }

  create(): void {
    this.createWalkableLevel(2600, 600);
    void this.run();
  }

  private async run(): Promise<void> {
    await this.say([
      { speaker: '望乡客', text: '阳世还在亮着。你敢看吗？' },
      { text: '站得越久，生前越清晰。' },
    ]);

    const result = await this.runBattle('wangxiang_battle_memory');

    if (result.outcome === 'win') {
      await this.say([
        { text: '刀光散去的瞬间，你看见一面战旗——已经忘了是哪一场仗。' },
        { speaker: '望乡客', text: '看见了？那就别假装没发生过。' },
      ]);
    } else {
      await this.say([
        { speaker: '望乡客', text: '记不清也没关系。有些仗，本就不该记住。' },
      ]);
    }

    this.completeAndReturn();
  }
}
