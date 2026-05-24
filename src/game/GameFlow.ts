import { StoryDirector } from './StoryDirector';
import { createGame } from './Game';
import { SanHun } from './SanHun';
import { BattleUI } from '../ui/BattleUI';
import { DialogueUI } from '../ui/DialogueUI';
import { PlayerAttributesPanel } from '../ui/PlayerAttributesPanel';
import { VirtualJoystick } from '../ui/VirtualJoystick';

const BUILD_TAG = 'v2026-05-23-iso-map';

export class GameFlow {
  private dialogue = new DialogueUI();
  private battle = new BattleUI();
  private attrs = new PlayerAttributesPanel();
  private joystick: VirtualJoystick | null = null;

  constructor() {
    const tag = document.getElementById('build-tag');
    if (tag) tag.textContent = BUILD_TAG;
    this.bindIntro();
    this.bindPlayerSelect();
  }

  private bindIntro(): void {
    document.getElementById('intro-continue-btn')?.addEventListener('click', () => {
      document.getElementById('intro-screen')?.classList.add('hidden');
      document.getElementById('player-select')?.classList.remove('hidden');
    });
  }

  private bindPlayerSelect(): void {
    const input = document.getElementById('player-id-input') as HTMLInputElement;
    const err = document.getElementById('player-id-error')!;
    const startBtn = document.getElementById('player-start-btn')!;
    const resumeBtn = document.getElementById('player-resume-btn');

    if (StoryDirector.load()) {
      resumeBtn?.classList.remove('hidden');
      resumeBtn?.addEventListener('click', () => this.beginJourney(true));
    }

    startBtn.addEventListener('click', () => {
      const name = input.value.trim();
      if (name.length < 2) {
        err.textContent = '名号至少 2 个字';
        return;
      }
      err.textContent = '';
      StoryDirector.playerName = name;
      StoryDirector.souls = new SanHun();
      StoryDirector.completedStations = [];
      StoryDirector.maxUnlockedOrder = 1;
      StoryDirector.flags.clear();
      StoryDirector.persist({ sceneKey: 'TudiReceptionScene' });
      this.beginJourney(false);
    });
  }

  private beginJourney(resume: boolean): void {
    document.getElementById('player-select')?.classList.add('hidden');
    document.getElementById('reception-loading')?.classList.add('hidden');
    document.getElementById('game-overlays')?.classList.remove('hidden');
    document.body.classList.add('game-reception');

    this.attrs.show();
    this.attrs.refresh();

    const startScene = resume ? 'DifuOverworldScene' : 'TudiReceptionScene';
    const game = createGame(this.dialogue, startScene);
    game.registry.set('battle', this.battle);
    document.addEventListener('souls-updated', () => this.attrs.refresh());
    this.joystick = new VirtualJoystick(() => {
      game.registry.set('joystick', { dx: this.joystick!.dx, dy: this.joystick!.dy });
    });
  }
}
