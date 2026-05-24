import encountersManifest from '../data/encounters-manifest.json';
import type { SoulDelta } from './SanHun';

export type EncounterType = 'martial_test' | 'flashback' | 'projection' | 'trial';

export type WinCondition =
  | { type: 'survive_turns'; turns: number }
  | { type: 'deal_damage'; amount: number }
  | { type: 'reach_insight'; threshold: number }
  | { type: 'trial_balance'; favorPlayer: number }
  | { type: 'scripted'; beats: string[] }
  | { type: 'martial_test'; surviveTurns: number; dealDamage: number };

export interface EncounterIntroLine {
  speaker?: string;
  text: string;
  portraitPath?: string;
}

export interface BattleEncounterDef {
  id: string;
  eventId: string;
  encounterType: EncounterType;
  name: string;
  opponentDisplayName?: string;
  introLines: EncounterIntroLine[];
  playerCharacterId: string;
  opponentCharacterId: string | null;
  allyCharacterIds: string[];
  playerSkillIds: string[];
  opponentSkillIds: string[];
  winCondition: WinCondition;
  loseCondition?: { type: 'momentum_zero' };
  soulReward?: SoulDelta;
  flagsOnWin?: Record<string, boolean>;
}

export const ENCOUNTERS: BattleEncounterDef[] = encountersManifest.encounters as unknown as BattleEncounterDef[];

const encounterById = new Map(ENCOUNTERS.map((encounter) => [encounter.id, encounter]));
const encounterByEventId = new Map(ENCOUNTERS.map((encounter) => [encounter.eventId, encounter]));

export function getEncounter(id: string): BattleEncounterDef | undefined {
  return encounterById.get(id);
}

export function getEncounterByEventId(eventId: string): BattleEncounterDef | undefined {
  return encounterByEventId.get(eventId);
}

export const ENCOUNTER_TYPE_LABELS: Record<EncounterType, string> = {
  martial_test: '武力试炼',
  flashback: '战斗回忆',
  projection: '内心映射',
  trial: '审判对峙',
};
