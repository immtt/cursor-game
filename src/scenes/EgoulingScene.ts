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
      { text: '恶狗岭的风里带着铁锈味。' },
      { speaker: '头犬', text: '你身上有杀气。你自己闻得到吗？' },
    ]);

    const result = await this.runBattle('egouling_killing_trial');

    if (result.outcome === 'win') {
      await this.say([
        { speaker: '头犬', text: '杀业未消，但你还知道问。走吧。' },
        { speaker: '副将', text: '将军，我替你挡了一击。' },
      ]);
    } else if (result.outcome === 'draw') {
      await this.say([
        { speaker: '头犬', text: '不分胜负。杀与不问杀，都是选择。' },
      ]);
    } else {
      await this.say([
        { speaker: '头犬', text: '气势散尽时，才看得见真正的杀业。' },
      ]);
    }

    this.completeAndReturn();
  }
}
