import type { BattleEncounterDef } from '../EncounterRegistry';
import type { SoulDelta } from '../SanHun';

export type BattlePhase = 'intro' | 'player' | 'enemy' | 'ended';
export type BattleOutcome = 'win' | 'lose' | 'draw';

export interface BattleResult {
  encounterId: string;
  outcome: BattleOutcome;
  turns: number;
}

export interface BattleState {
  encounter: BattleEncounterDef;
  turn: number;
  phase: BattlePhase;
  playerMomentum: number;
  opponentMomentum: number;
  insight: number;
  trialMeter: number;
  totalDamageDealt: number;
  scriptBeatIndex: number;
  playerCooldowns: Record<string, number>;
  opponentCooldowns: Record<string, number>;
  opponentSkillIndex: number;
  blockCharges: number;
  blockNextHit: boolean;
  nextPlayerSkillBonus: number;
  opponentWeakened: boolean;
  pendingSoulDelta: SoulDelta;
  log: string[];
  outcome: BattleOutcome | null;
}

const DEFAULT_MOMENTUM = 100;

export function createBattleState(encounter: BattleEncounterDef): BattleState {
  return {
    encounter,
    turn: 1,
    phase: 'player',
    playerMomentum: DEFAULT_MOMENTUM,
    opponentMomentum: encounter.opponentCharacterId ? DEFAULT_MOMENTUM : 999,
    insight: 0,
    trialMeter: 0,
    totalDamageDealt: 0,
    scriptBeatIndex: 0,
    playerCooldowns: {},
    opponentCooldowns: {},
    opponentSkillIndex: 0,
    blockCharges: 0,
    blockNextHit: false,
    nextPlayerSkillBonus: 0,
    opponentWeakened: false,
    pendingSoulDelta: {},
    log: [],
    outcome: null,
  };
}

export function appendLog(state: BattleState, message: string): void {
  state.log.push(message);
  if (state.log.length > 12) {
    state.log.shift();
  }
}

export function tickCooldowns(cooldowns: Record<string, number>): void {
  for (const key of Object.keys(cooldowns)) {
    if (cooldowns[key] > 0) {
      cooldowns[key] -= 1;
    }
  }
}
