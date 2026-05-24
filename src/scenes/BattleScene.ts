import Phaser from 'phaser';

export class BattleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BattleScene' });
  }

  create(data: { parentKey?: string }): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.cameras.main.setBackgroundColor('#0a0908');

    const bg = this.add.graphics();
    bg.fillStyle(0x1a1814, 1);
    bg.fillRect(0, 0, w, h);
    bg.fillStyle(0x2a2824, 0.6);
    bg.fillRect(0, h * 0.55, w, h * 0.45);

    const lines = this.add.graphics();
    lines.lineStyle(1, 0x3a3834, 0.4);
    for (let i = 0; i < 12; i++) {
      const y = h * 0.55 + i * 18;
      lines.lineBetween(0, y, w, y + 40);
    }

    const label = this.add.text(w / 2, h * 0.12, '战', {
      fontFamily: 'Songti SC, STSong, SimSun, serif',
      fontSize: '96px',
      color: '#1a1814',
    });
    label.setOrigin(0.5);
    label.setAlpha(0.15);

    if (data.parentKey) {
      this.registry.set('battleParentKey', data.parentKey);
    }
  }
}
