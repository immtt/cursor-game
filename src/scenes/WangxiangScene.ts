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
      { text: '站得越久，生前越清晰。走开，则像从未发生。' },
    ]);
    this.completeAndReturn();
  }
}
