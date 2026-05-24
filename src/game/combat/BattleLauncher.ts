import Phaser from 'phaser';
import { getEncounter } from '../EncounterRegistry';
import { StoryDirector } from '../StoryDirector';
import type { DialogueUI } from '../../ui/DialogueUI';
import type { BattleUI } from '../../ui/BattleUI';
import type { BattleResult } from './BattleState';
import { TurnBattleEngine } from './TurnBattleEngine';

export class BattleLauncher {
  static async start(
    scene: Phaser.Scene,
    encounterId: string,
    dialogue: DialogueUI,
    battle: BattleUI,
  ): Promise<BattleResult> {
    const encounter = getEncounter(encounterId);
    if (!encounter) {
      throw new Error(`Unknown encounter: ${encounterId}`);
    }

    const attrsEl = document.getElementById('player-attrs');
    const joystickEl = document.getElementById('joystick-zone');
    attrsEl?.classList.add('hidden');
    joystickEl?.classList.add('hidden');

    scene.scene.pause(scene.scene.key);
    scene.scene.launch('BattleScene', { parentKey: scene.scene.key });

    if (encounter.introLines.length) {
      await dialogue.sequence(encounter.introLines);
    }

    const engine = new TurnBattleEngine(encounterId, battle);
    const result = await engine.run();

    await battle.waitForDismiss();

    battle.hide();
    scene.scene.stop('BattleScene');
    scene.scene.resume(scene.scene.key);

    attrsEl?.classList.remove('hidden');
    joystickEl?.classList.remove('hidden');
    document.getElementById('player-attrs')?.classList.remove('hidden');

    StoryDirector.applyEncounterResult(encounter, result);

    const pending = engine.getState().pendingSoulDelta;
    if (pending.ren || pending.zhi || pending.wu) {
      StoryDirector.applySoul(pending);
    }

    document.dispatchEvent(new CustomEvent('souls-updated'));

    return result;
  }
}
