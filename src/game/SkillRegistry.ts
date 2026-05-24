import skillsManifest from '../data/skills-manifest.json';
import type { SanHun, SoulDelta, SoulKey } from './SanHun';

export type SkillCategory =
  | 'attack'
  | 'defense'
  | 'support'
  | 'judgment'
  | 'debuff'
  | 'control'
  | 'stealth'
  | 'special';

export type SkillEffectTarget = 'self' | 'enemy' | 'ally' | 'scenario';

export interface SkillEffect {
  type: string;
  target: SkillEffectTarget;
  value?: number;
  duration?: number;
  soulDelta?: SoulDelta;
  flag?: string;
  category?: SkillCategory;
}

export interface SkillDef {
  id: string;
  name: string;
  ownerId: string;
  description: string;
  category: SkillCategory;
  tags: string[];
  soulAffinity: SoulKey | null;
  cooldown: number;
  effects: SkillEffect[];
}

export interface CharacterLoadout {
  characterId: string;
  skillIds: string[];
}

export interface ScenarioTemplate {
  eventId: string;
  name: string;
  description: string;
  playerCharacterId: string;
  enemyCharacterId: string | null;
  allyCharacterIds: string[];
  recommendedTags: string[];
}

const SKILLS = skillsManifest.skills as SkillDef[];
const LOADOUTS = skillsManifest.characterLoadouts as CharacterLoadout[];
const SCENARIO_TEMPLATES = skillsManifest.scenarioTemplates as ScenarioTemplate[];

const skillById = new Map(SKILLS.map((skill) => [skill.id, skill]));
const loadoutByCharacterId = new Map(LOADOUTS.map((loadout) => [loadout.characterId, loadout]));
const scenarioByEventId = new Map(SCENARIO_TEMPLATES.map((scenario) => [scenario.eventId, scenario]));

export function getSkill(id: string): SkillDef | undefined {
  return skillById.get(id);
}

export function getAllSkills(): SkillDef[] {
  return SKILLS;
}

export function getSkillsForCharacter(characterId: string): SkillDef[] {
  const loadout = loadoutByCharacterId.get(characterId);
  if (!loadout) return [];
  return loadout.skillIds
    .map((id) => skillById.get(id))
    .filter((skill): skill is SkillDef => skill !== undefined);
}

export function getCharacterLoadout(characterId: string): CharacterLoadout | undefined {
  return loadoutByCharacterId.get(characterId);
}

export function getSkillsByTag(tag: string): SkillDef[] {
  return SKILLS.filter((skill) => skill.tags.includes(tag));
}

export function getSkillsByCategory(category: SkillCategory): SkillDef[] {
  return SKILLS.filter((skill) => skill.category === category);
}

export function getScenarioTemplate(eventId: string): ScenarioTemplate | undefined {
  return scenarioByEventId.get(eventId);
}

export function getAllScenarioTemplates(): ScenarioTemplate[] {
  return SCENARIO_TEMPLATES;
}

export function getSkillsByIds(ids: string[]): SkillDef[] {
  return ids
    .map((id) => skillById.get(id))
    .filter((skill): skill is SkillDef => skill !== undefined);
}

export function resolveSkillPower(skill: SkillDef, souls: SanHun, effectValue: number): number {
  if (!skill.soulAffinity) return effectValue;
  const dominant = souls.dominant();
  if (dominant === skill.soulAffinity) return Math.round(effectValue * 1.5);
  if (souls[skill.soulAffinity] > 0) return Math.round(effectValue * 1.2);
  return effectValue;
}

export function getRecommendedSkillsForScenario(eventId: string): SkillDef[] {
  const scenario = scenarioByEventId.get(eventId);
  if (!scenario) return [];

  const participantIds = [
    scenario.playerCharacterId,
    ...scenario.allyCharacterIds,
    ...(scenario.enemyCharacterId ? [scenario.enemyCharacterId] : []),
  ];

  const seen = new Set<string>();
  const skills: SkillDef[] = [];

  for (const characterId of participantIds) {
    for (const skill of getSkillsForCharacter(characterId)) {
      if (seen.has(skill.id)) continue;
      const matchesTag = skill.tags.some((tag) => scenario.recommendedTags.includes(tag));
      if (!matchesTag) continue;
      seen.add(skill.id);
      skills.push(skill);
    }
  }

  return skills;
}
