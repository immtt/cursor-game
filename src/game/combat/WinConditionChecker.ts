import type { BattleEncounterDef } from '../EncounterRegistry';
import type { BattleOutcome, BattleState } from './BattleState';

export function checkLoseCondition(state: BattleState): BattleOutcome | null {
  const lose = state.encounter.loseCondition;
  if (lose?.type === 'momentum_zero' && state.playerMomentum <= 0) {
    return 'lose';
  }
  return null;
}

export function checkWinCondition(state: BattleState): BattleOutcome | null {
  const { winCondition, encounterType } = state.encounter;

  switch (winCondition.type) {
    case 'survive_turns':
      if (state.turn > winCondition.turns) return 'win';
      break;
    case 'deal_damage':
      if (state.totalDamageDealt >= winCondition.amount) return 'win';
      break;
    case 'reach_insight':
      if (state.insight >= winCondition.threshold) return 'win';
      break;
    case 'trial_balance':
      if (state.trialMeter >= winCondition.favorPlayer) return 'win';
      break;
    case 'scripted':
      if (state.scriptBeatIndex >= winCondition.beats.length) return 'win';
      break;
    case 'martial_test':
      if (state.turn > winCondition.surviveTurns) return 'win';
      if (state.totalDamageDealt >= winCondition.dealDamage) return 'win';
      break;
  }

  if (encounterType === 'trial' && state.opponentMomentum <= 0 && state.trialMeter >= 0) {
    return 'draw';
  }

  return null;
}

export function advanceScriptBeat(state: BattleState): void {
  const condition = state.encounter.winCondition;
  if (condition.type !== 'scripted') return;
  const beat = condition.beats[state.scriptBeatIndex];
  if (beat) {
    state.log.push(`— ${beat} —`);
    state.scriptBeatIndex += 1;
  }
}

export function describeWinCondition(encounter: BattleEncounterDef): string {
  const wc = encounter.winCondition;
  switch (wc.type) {
    case 'survive_turns':
      return `撑过 ${wc.turns} 回合`;
    case 'deal_damage':
      return `累计造成 ${wc.amount} 点伤害`;
    case 'reach_insight':
      return `照见值达到 ${wc.threshold}`;
    case 'trial_balance':
      return `审判天平倾向你（≥${wc.favorPlayer}）`;
    case 'scripted':
      return `经历 ${wc.beats.length} 段回忆节拍`;
    case 'martial_test':
      return `撑过 ${wc.surviveTurns} 回合或累计 ${wc.dealDamage} 点伤害`;
  }
}
