import { BaseStationScene } from './BaseStationScene';

export class TudiMiaoScene extends BaseStationScene {
  constructor() {
    super({ key: 'TudiMiaoScene' });
  }

  create(): void {
    this.createWalkableLevel();
    void this.run();
  }

  private async run(): Promise<void> {
    await this.say([
      { speaker: '土地婆', text: '路引上的名字，你认得不？' },
      { text: '墨迹晕开。你可以沉默，也可以伸手触碰那个名字。' },
    ]);
    this.completeAndReturn();
  }
}
