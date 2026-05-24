import { StoryDirector } from '../game/StoryDirector';

export class PlayerAttributesPanel {
  private el: HTMLElement;
  private nameEl: HTMLElement;

  constructor() {
    this.el = document.getElementById('player-attrs')!;
    this.nameEl = document.getElementById('attrs-player-name')!;
  }

  show(): void {
    this.el.classList.remove('hidden');
    this.refresh();
  }

  hide(): void {
    this.el.classList.add('hidden');
  }

  refresh(): void {
    this.nameEl.textContent = StoryDirector.playerName;
    const souls = StoryDirector.souls;
    const dom = souls.dominant();
    (['ren', 'zhi', 'wu'] as const).forEach((key) => {
      const row = this.el.querySelector(`[data-soul="${key}"]`)!;
      const val = souls[key];
      row.querySelector('.attr-val')!.textContent = String(val);
      row.querySelector('.attr-fill')!.setAttribute('style', `width:${Math.min(100, val * 10)}%`);
      row.classList.toggle('attr-dominant', key === dom);
    });
  }
}
