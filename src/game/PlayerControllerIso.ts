import Phaser from 'phaser';
import { isoVelocityFromInput } from './IsoMovement';

export class PlayerControllerIso {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  joystick = { dx: 0, dy: 0 };
  speed = 180;
  blocked = false;

  constructor(scene: Phaser.Scene) {
    const kb = scene.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.keys = kb.addKeys('W,A,S,D') as typeof this.keys;
  }

  getInputVector(): { dx: number; dy: number } {
    let dx = 0;
    let dy = 0;
    if (this.cursors.left.isDown || this.keys.A.isDown) dx -= 1;
    if (this.cursors.right.isDown || this.keys.D.isDown) dx += 1;
    if (this.cursors.up.isDown || this.keys.W.isDown) dy -= 1;
    if (this.cursors.down.isDown || this.keys.S.isDown) dy += 1;
    if (this.joystick.dx || this.joystick.dy) {
      dx = this.joystick.dx;
      dy = this.joystick.dy;
    } else if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
    }
    return { dx, dy };
  }

  syncJoystickFromRegistry(scene: Phaser.Scene): void {
    const joy = scene.registry.get('joystick') as { dx: number; dy: number } | undefined;
    if (joy) {
      this.joystick.dx = joy.dx;
      this.joystick.dy = joy.dy;
    }
  }

  applyVelocity(body: Phaser.Physics.Arcade.Body): void {
    if (this.blocked) {
      body.setVelocity(0, 0);
      return;
    }
    const { dx, dy } = this.getInputVector();
    const { vx, vy } = isoVelocityFromInput(dx, dy, this.speed);
    body.setVelocity(vx, vy);
  }
}
