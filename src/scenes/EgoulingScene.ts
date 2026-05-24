import { BaseStationScene } from './BaseStationScene';

export class EgoulingScene extends BaseStationScene {
  constructor() {
    super({ key: 'EgoulingScene' });
  }

  create(): void {
    this.createWalkableLevel(2600, 600);
    void this.run();
  }

  private async run(): Promise<void> {
    await this.say([
      { speaker: '头犬', text: '你身上有杀气。你自己闻得到吗？' },
      { text: '远处传来铁链拖地的声音。' },
    ]);
    this.completeAndReturn();
  }
}
