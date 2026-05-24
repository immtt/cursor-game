import stationsManifest from '../data/stations-manifest.json';
import { ENCOUNTER_TYPE_LABELS } from '../game/EncounterRegistry';
import { StoryDirector } from '../game/StoryDirector';
import {
  getPlayerSkillsForBattle,
  getSkillCooldown,
  isSkillReady,
  type TurnBattleEngine,
} from '../game/combat/TurnBattleEngine';
import { describeWinCondition } from '../game/combat/WinConditionChecker';
import type { BattleOutcome, BattleState } from '../game/combat/BattleState';
import { renderPortraitHtml } from './CharacterPortraits';

const CORE_NAMES: Record<string, string> = Object.fromEntries(
  stationsManifest.coreCharacters.map((c) => [c.id, c.name]),
);

export class BattleUI {
  private root: HTMLElement;
  private titleEl: HTMLElement;
  private typeEl: HTMLElement;
  private turnEl: HTMLElement;
  private goalEl: HTMLElement;
  private playerPortraitEl: HTMLElement;
  private opponentPortraitEl: HTMLElement;
  private playerNameEl: HTMLElement;
  private opponentNameEl: HTMLElement;
  private playerBarEl: HTMLElement;
  private opponentBarEl: HTMLElement;
  private insightRow: HTMLElement;
  private insightBarEl: HTMLElement;
  private trialRow: HTMLElement;
  private trialBarEl: HTMLElement;
  private skillsEl: HTMLElement;
  private logEl: HTMLElement;
  private outcomeEl: HTMLElement;
  private dismissBtn: HTMLElement;

  private skillResolve: ((skillId: string | null) => void) | null = null;
  private dismissResolve: (() => void) | null = null;

  constructor() {
    this.root = document.getElementById('battle-ui')!;
    this.titleEl = document.getElementById('battle-title')!;
    this.typeEl = document.getElementById('battle-type')!;
    this.turnEl = document.getElementById('battle-turn')!;
    this.goalEl = document.getElementById('battle-goal')!;
    this.playerPortraitEl = document.getElementById('battle-player-portrait')!;
    this.opponentPortraitEl = document.getElementById('battle-opponent-portrait')!;
    this.playerNameEl = document.getElementById('battle-player-name')!;
    this.opponentNameEl = document.getElementById('battle-opponent-name')!;
    this.playerBarEl = document.getElementById('battle-player-bar')!;
    this.opponentBarEl = document.getElementById('battle-opponent-bar')!;
    this.insightRow = document.getElementById('battle-insight-row')!;
    this.insightBarEl = document.getElementById('battle-insight-bar')!;
    this.trialRow = document.getElementById('battle-trial-row')!;
    this.trialBarEl = document.getElementById('battle-trial-bar')!;
    this.skillsEl = document.getElementById('battle-skills')!;
    this.logEl = document.getElementById('battle-log')!;
    this.outcomeEl = document.getElementById('battle-outcome')!;
    this.dismissBtn = document.getElementById('battle-dismiss-btn')!;

    this.dismissBtn.addEventListener('click', () => this.dismissResolve?.());
  }

  bindEngine(_engine: TurnBattleEngine): void {
    // Reserved for future two-way engine callbacks.
  }

  show(): void {
    this.root.classList.remove('hidden');
    this.outcomeEl.classList.add('hidden');
  }

  hide(): void {
    this.root.classList.add('hidden');
    this.outcomeEl.classList.add('hidden');
  }

  render(state: BattleState): void {
    this.show();
    const { encounter } = state;

    this.titleEl.textContent = encounter.name;
    this.typeEl.textContent = ENCOUNTER_TYPE_LABELS[encounter.encounterType];
    this.turnEl.textContent = `第 ${state.turn} 回合`;
    this.goalEl.textContent = describeWinCondition(encounter);

    const playerPath = `/assets/characters/core/${encounter.playerCharacterId}_default`;
    this.playerPortraitEl.innerHTML = renderPortraitHtml('player', playerPath);
    this.playerNameEl.textContent = StoryDirector.playerName;

    const oppId = encounter.opponentCharacterId;
    const oppName = encounter.opponentDisplayName ?? (oppId ? CORE_NAMES[oppId] : '—') ?? '—';
    this.opponentNameEl.textContent = oppName;
    if (oppId) {
      const oppPath = `/assets/characters/core/${oppId}_default`;
      this.opponentPortraitEl.innerHTML = renderPortraitHtml(oppId, oppPath);
    } else {
      this.opponentPortraitEl.innerHTML = renderPortraitHtml('default');
    }

    this.playerBarEl.style.width = `${state.playerMomentum}%`;
    this.opponentBarEl.style.width = `${Math.min(100, state.opponentMomentum)}%`;

    const showInsight = encounter.encounterType === 'projection';
    this.insightRow.classList.toggle('hidden', !showInsight);
    if (showInsight) {
      const threshold =
        encounter.winCondition.type === 'reach_insight' ? encounter.winCondition.threshold : 5;
      this.insightBarEl.style.width = `${Math.min(100, (state.insight / threshold) * 100)}%`;
    }

    const showTrial = encounter.encounterType === 'trial';
    this.trialRow.classList.toggle('hidden', !showTrial);
    if (showTrial) {
      const target =
        encounter.winCondition.type === 'trial_balance' ? encounter.winCondition.favorPlayer : 3;
      const pct = Math.min(100, Math.max(0, ((state.trialMeter + target) / (target * 2)) * 100));
      this.trialBarEl.style.width = `${pct}%`;
    }

    this.logEl.innerHTML = state.log.map((line) => `<p>${line}</p>`).join('');

    this.renderSkills(state);
  }

  private renderSkills(state: BattleState): void {
    const skills = getPlayerSkillsForBattle(state);
    const canAct = state.phase === 'player' && state.outcome === null;

    this.skillsEl.innerHTML = skills
      .map((skill) => {
        const ready = isSkillReady(state, skill.id);
        const cd = getSkillCooldown(state, skill.id);
        const disabled = !canAct || !ready;
        return `<button type="button" class="battle-skill-btn" data-skill-id="${skill.id}" ${
          disabled ? 'disabled' : ''
        }>
          <span class="battle-skill-name">${skill.name}</span>
          <span class="battle-skill-desc">${skill.description}</span>
          ${cd > 0 ? `<span class="battle-skill-cd">冷却 ${cd}</span>` : ''}
        </button>`;
      })
      .join('');

    if (canAct) {
      this.skillsEl.querySelectorAll<HTMLButtonElement>('.battle-skill-btn:not([disabled])').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.skillId;
          if (id && this.skillResolve) {
            this.skillResolve(id);
            this.skillResolve = null;
          }
        };
      });
    }
  }

  waitForSkillChoice(state: BattleState): Promise<string | null> {
    this.render(state);
    return new Promise((resolve) => {
      this.skillResolve = resolve;
    });
  }

  showOutcome(outcome: BattleOutcome): void {
    const labels: Record<BattleOutcome, string> = {
      win: '胜',
      lose: '败',
      draw: '平',
    };
    this.outcomeEl.textContent = `战斗${labels[outcome]}`;
    this.outcomeEl.classList.remove('hidden');
  }

  waitForDismiss(): Promise<void> {
    return new Promise((resolve) => {
      this.dismissResolve = () => {
        this.dismissResolve = null;
        resolve();
      };
    });
  }

  pause(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
