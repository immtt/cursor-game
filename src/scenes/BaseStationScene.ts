import Phaser from 'phaser';
import { PlayerControllerIso } from '../game/PlayerControllerIso';
import { BattleLauncher } from '../game/combat/BattleLauncher';
import type { BattleResult } from '../game/combat/BattleState';
import { getStation } from '../game/StationRegistry';
import { StoryDirector } from '../game/StoryDirector';
import type { BattleUI } from '../ui/BattleUI';
import type { DialogueUI } from '../ui/DialogueUI';

export abstract class BaseStationScene extends Phaser.Scene {
  protected dialogue!: DialogueUI;
  protected stationId = '';
  protected returnScene = 'DifuOverworldScene';
  protected player!: Phaser.Types.Physics.Arcade.GameObjectWithBody;
  protected controller!: PlayerControllerIso;
  protected blocked = false;

  init(data: { stationId?: string; dialogue?: DialogueUI; returnScene?: string }): void {
    if (data.stationId) this.stationId = data.stationId;
    if (data.dialogue) this.dialogue = data.dialogue;
    if (data.returnScene) this.returnScene = data.returnScene;
  }

  protected createWalkableLevel(width = 2400, height = 600): void {
    this.physics.world.setBounds(0, 0, width, height);
    this.cameras.main.setBackgroundColor('#1a1814');
    const g = this.add.graphics();
    g.fillStyle(0x2a2824, 1);
    g.fillRect(0, height - 120, width, 120);
    g.fillStyle(0x3a3834, 0.5);
    g.fillRect(0, 0, width, height - 120);

    const body = this.add.rectangle(120, height - 80, 24, 36, 0xf5f0e8, 1);
    body.setStrokeStyle(2, 0x1a1814);
    this.physics.add.existing(body);
    const pb = body.body as Phaser.Physics.Arcade.Body;
    pb.setCollideWorldBounds(true);
    this.player = body as Phaser.Types.Physics.Arcade.GameObjectWithBody;
    this.controller = (this.registry.get('isoController') as PlayerControllerIso) ?? new PlayerControllerIso(this);
    this.registry.set('isoController', this.controller);
    this.cameras.main.startFollow(body, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, width, height);
  }

  protected async say(lines: Array<{ speaker?: string; text: string; portraitPath?: string }>): Promise<void> {
    this.blocked = true;
    this.controller.blocked = true;
    const station = getStation(this.stationId);
    const path = station?.portraitPath;
    await this.dialogue.sequence(
      lines.map((l) => ({
        ...l,
        portraitPath: l.portraitPath ?? path,
        speaker: l.speaker ?? station?.representativeName,
      })),
    );
    this.controller.blocked = false;
    this.blocked = false;
  }

  protected completeAndReturn(): void {
    const station = getStation(this.stationId);
    if (station) {
      StoryDirector.completeStation(station.id, station.order);
    }
    this.scene.start(this.returnScene, { dialogue: this.dialogue });
  }

  protected async runBattle(encounterId: string): Promise<BattleResult> {
    this.blocked = true;
    this.controller.blocked = true;
    const battle = this.registry.get('battle') as BattleUI;
    const result = await BattleLauncher.start(this, encounterId, this.dialogue, battle);
    this.controller.blocked = false;
    this.blocked = false;
    return result;
  }

  update(): void {
    if (this.dialogue?.isVisible() || this.blocked) {
      (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
      return;
    }
    this.controller.syncJoystickFromRegistry(this);
    this.controller.applyVelocity(this.player.body as Phaser.Physics.Arcade.Body);
  }
}
