import { getSkill, resolveSkillPower } from '../SkillRegistry';
import { StoryDirector } from '../StoryDirector';
import type { SkillDef } from '../SkillRegistry';
import { appendLog, type BattleState } from './BattleState';

export interface SkillResolveResult {
  actorLabel: string;
  skill: SkillDef;
  messages: string[];
}

function applyPressure(state: BattleState, target: 'player' | 'opponent', rawValue: number): number {
  let value = rawValue;
  if (target === 'player' && state.blockNextHit) {
    state.blockNextHit = false;
    appendLog(state, '路引护持挡下了这一击。');
    return 0;
  }
  if (target === 'player' && state.blockCharges > 0) {
    state.blockCharges -= 1;
    appendLog(state, '审判护盾抵消了伤害。');
    return 0;
  }
  if (target === 'opponent' && state.opponentWeakened) {
    value = Math.max(1, Math.floor(value * 0.5));
    state.opponentWeakened = false;
  }
  if (target === 'player') {
    state.playerMomentum = Math.max(0, state.playerMomentum - value);
  } else {
    state.opponentMomentum = Math.max(0, state.opponentMomentum - value);
    state.totalDamageDealt += value;
  }
  return value;
}

export function executeSkill(
  state: BattleState,
  skillId: string,
  actor: 'player' | 'opponent',
): SkillResolveResult | null {
  const skill = getSkill(skillId);
  if (!skill) return null;

  const souls = StoryDirector.souls;
  const actorLabel = actor === 'player' ? StoryDirector.playerName : getOpponentLabel(state);
  const messages: string[] = [];

  for (const effect of skill.effects) {
    const baseValue = effect.value ?? 1;
    const power = resolveSkillPower(skill, souls, baseValue);

    switch (effect.type) {
      case 'pressure': {
        const bonus = actor === 'player' ? state.nextPlayerSkillBonus : 0;
        if (bonus > 0 && actor === 'player') {
          state.nextPlayerSkillBonus = 0;
        }
        const targetSide: 'player' | 'opponent' =
          effect.target === 'self'
            ? actor
            : actor === 'player'
              ? 'opponent'
              : 'player';
        const dealt = applyPressure(state, targetSide, power + bonus);
        if (dealt > 0) {
          messages.push(`${skill.name}造成 ${dealt} 点气势压制`);
        }
        break;
      }
      case 'block_judgment':
        state.blockCharges += power;
        messages.push(`获得 ${power} 层审判护盾`);
        break;
      case 'soul_shift':
        if (effect.soulDelta) {
          for (const [key, val] of Object.entries(effect.soulDelta)) {
            if (val) {
              const soulKey = key as keyof typeof state.pendingSoulDelta;
              state.pendingSoulDelta[soulKey] = (state.pendingSoulDelta[soulKey] ?? 0) + val;
            }
          }
          messages.push('三魂微动');
        }
        break;
      case 'soul_dominant_buff':
        state.nextPlayerSkillBonus = power;
        messages.push('三魂共鸣，下一击强化');
        break;
      case 'insight':
        state.insight += power;
        messages.push(`照见值 +${power}`);
        break;
      case 'gain_evidence':
        state.trialMeter -= power;
        messages.push(`杀业证词对你不利（审判值 ${power > 0 ? '-' : '+'}${Math.abs(power)}）`);
        break;
      case 'scenario_advance':
      case 'force_trial_phase':
        state.trialMeter += power;
        messages.push(`审判天平倾向你（+${power}）`);
        break;
      case 'intercept':
        state.blockNextHit = true;
        messages.push('副将挡在前方');
        break;
      case 'confuse':
        state.opponentWeakened = true;
        messages.push('心结缠绕，敌方下一击减弱');
        break;
      case 'memory_fade':
        state.insight = Math.max(0, state.insight - 1);
        messages.push('记忆模糊，照见值 -1');
        break;
      case 'mirror_last_skill':
        state.nextPlayerSkillBonus += 1;
        messages.push('尘缘映影，回响余波');
        break;
      case 'silence_category':
        messages.push('审判类技能被封锁一回合');
        break;
      case 'stealth_up':
      case 'break_stealth':
      case 'randomize_rule':
      case 'restore_action':
      case 'expose_intent':
      case 'reveal_deception':
      case 'unlock_memory_path':
      case 'cooldown_reduce':
      case 'influence_down':
        messages.push(`${skill.name}生效`);
        break;
      default:
        messages.push(`${skill.name}发动`);
        break;
    }
  }

  for (const msg of messages) {
    appendLog(state, `${actorLabel} · ${msg}`);
  }

  const cooldowns = actor === 'player' ? state.playerCooldowns : state.opponentCooldowns;
  cooldowns[skill.id] = skill.cooldown;

  return { actorLabel, skill, messages };
}

function getOpponentLabel(state: BattleState): string {
  return state.encounter.opponentDisplayName ?? '对手';
}
