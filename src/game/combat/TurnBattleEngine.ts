import { getSkill, getSkillsByIds } from '../SkillRegistry';
import { getEncounter } from '../EncounterRegistry';
import type { BattleUI } from '../../ui/BattleUI';
import {
  appendLog,
  createBattleState,
  tickCooldowns,
  type BattleOutcome,
  type BattleResult,
  type BattleState,
} from './BattleState';
import { executeSkill } from './SkillExecutor';
import {
  advanceScriptBeat,
  checkLoseCondition,
  checkWinCondition,
} from './WinConditionChecker';

export class TurnBattleEngine {
  private state: BattleState;
  private ui: BattleUI;
  private resolveEnd?: (result: BattleResult) => void;

  constructor(encounterId: string, ui: BattleUI) {
    const encounter = getEncounter(encounterId);
    if (!encounter) {
      throw new Error(`Unknown encounter: ${encounterId}`);
    }
    this.state = createBattleState(encounter);
    this.ui = ui;
  }

  getState(): BattleState {
    return this.state;
  }

  async run(): Promise<BattleResult> {
    this.ui.bindEngine(this);
    this.ui.render(this.state);
    appendLog(this.state, `—— ${this.state.encounter.name} 开始 ——`);

    return new Promise((resolve) => {
      this.resolveEnd = resolve;
      void this.playerTurnLoop();
    });
  }

  private async playerTurnLoop(): Promise<void> {
    while (this.state.outcome === null) {
      this.state.phase = 'player';
      tickCooldowns(this.state.playerCooldowns);
      this.ui.render(this.state);

      const skillId = await this.ui.waitForSkillChoice(this.state);
      if (!skillId || this.state.outcome !== null) break;

      executeSkill(this.state, skillId, 'player');

      const loseAfterPlayer = checkLoseCondition(this.state);
      if (loseAfterPlayer) {
        this.endBattle(loseAfterPlayer);
        return;
      }

      const winAfterPlayer = checkWinCondition(this.state);
      if (winAfterPlayer) {
        this.endBattle(winAfterPlayer);
        return;
      }

      await this.enemyTurn();
      if (this.state.outcome !== null) return;

      this.state.turn += 1;
      if (this.state.encounter.encounterType === 'flashback') {
        advanceScriptBeat(this.state);
      }

      const winAfterTurn = checkWinCondition(this.state);
      if (winAfterTurn) {
        this.endBattle(winAfterTurn);
        return;
      }
    }
  }

  private async enemyTurn(): Promise<void> {
    const encounter = this.state.encounter;
    if (!encounter.opponentSkillIds.length && !encounter.opponentCharacterId) {
      appendLog(this.state, '试炼木人默默承受刀锋。');
      this.ui.render(this.state);
      await this.ui.pause(400);
      return;
    }

    this.state.phase = 'enemy';
    tickCooldowns(this.state.opponentCooldowns);
    this.ui.render(this.state);
    await this.ui.pause(500);

    const skillId = this.pickOpponentSkill();
    if (skillId) {
      executeSkill(this.state, skillId, 'opponent');
    } else {
      appendLog(this.state, `${encounter.opponentDisplayName ?? '对手'}按兵不动。`);
    }

    this.ui.render(this.state);
    await this.ui.pause(600);

    const lose = checkLoseCondition(this.state);
    if (lose) {
      this.endBattle(lose);
    }
  }

  private pickOpponentSkill(): string | null {
    const ids = this.state.encounter.opponentSkillIds;
    if (!ids.length) return null;

    const available = ids.filter((id) => (this.state.opponentCooldowns[id] ?? 0) <= 0);
    const pool = available.length ? available : ids;

    if (this.state.encounter.encounterType === 'flashback') {
      const skillId = pool[this.state.opponentSkillIndex % pool.length];
      this.state.opponentSkillIndex += 1;
      return skillId;
    }

    return pool[Math.floor(Math.random() * pool.length)] ?? null;
  }

  private endBattle(outcome: BattleOutcome): void {
    this.state.outcome = outcome;
    this.state.phase = 'ended';
    const label = outcome === 'win' ? '胜' : outcome === 'lose' ? '败' : '平';
    appendLog(this.state, `—— 战斗${label} ——`);
    this.ui.render(this.state);

    const result: BattleResult = {
      encounterId: this.state.encounter.id,
      outcome,
      turns: this.state.turn,
    };

    this.ui.showOutcome(outcome);
    this.resolveEnd?.(result);
    this.resolveEnd = undefined;
  }
}

export function getPlayerSkillsForBattle(state: BattleState) {
  return getSkillsByIds(state.encounter.playerSkillIds);
}

export function isSkillReady(state: BattleState, skillId: string): boolean {
  return (state.playerCooldowns[skillId] ?? 0) <= 0;
}

export function getSkillCooldown(state: BattleState, skillId: string): number {
  return state.playerCooldowns[skillId] ?? 0;
}

export function getSkillDef(skillId: string) {
  return getSkill(skillId);
}
