import { renderPortraitHtml, resolvePortraitId } from './CharacterPortraits';

export interface DialogueLine {
  speaker?: string;
  text: string;
  portraitPath?: string;
}

export class DialogueUI {
  private root: HTMLElement;
  private box: HTMLElement;
  private nameEl: HTMLElement;
  private textEl: HTMLElement;
  private portraitEl: HTMLElement;
  private queue: DialogueLine[] = [];
  private index = 0;
  private onDone?: () => void;
  private waiting = false;

  constructor() {
    this.root = document.getElementById('dialogue-ui')!;
    this.box = this.root.querySelector('.dialogue-box')!;
    this.nameEl = document.getElementById('dialogue-name')!;
    this.textEl = document.getElementById('dialogue-text')!;
    this.portraitEl = document.getElementById('dialogue-portrait')!;

    document.getElementById('dialogue-skip-btn')?.addEventListener('click', () => this.skip());
    this.root.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).id === 'dialogue-skip-btn') return;
      this.advance();
    });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !this.root.classList.contains('hidden')) {
        e.preventDefault();
        this.advance();
      }
    });
  }

  async sequence(lines: DialogueLine[], onDone?: () => void): Promise<void> {
    this.queue = lines;
    this.index = 0;
    this.onDone = onDone;
    this.root.classList.remove('hidden');
    this.showLine();
    return new Promise((resolve) => {
      const done = () => {
        this.hide();
        resolve();
      };
      this.onDone = () => {
        onDone?.();
        done();
      };
    });
  }

  private showLine(): void {
    const line = this.queue[this.index];
    if (!line) {
      this.finish();
      return;
    }
    const isPlayer = line.speaker === '你';
    const isNarrator = !line.speaker;
    this.box.classList.toggle('dialogue-player', isPlayer);
    this.box.classList.toggle('dialogue-narrator', isNarrator);
    this.nameEl.textContent = line.speaker ?? '';
    this.textEl.textContent = line.text;
    const pid = resolvePortraitId(line.speaker);
    this.box.dataset.portrait = String(pid);
    this.portraitEl.innerHTML = renderPortraitHtml(pid, line.portraitPath);
    this.waiting = true;
  }

  advance(): void {
    if (!this.waiting) return;
    this.index++;
    if (this.index >= this.queue.length) {
      this.finish();
    } else {
      this.showLine();
    }
  }

  skip(): void {
    this.finish();
  }

  private finish(): void {
    this.waiting = false;
    this.onDone?.();
    this.onDone = undefined;
  }

  hide(): void {
    this.root.classList.add('hidden');
  }

  isVisible(): boolean {
    return !this.root.classList.contains('hidden');
  }
}
