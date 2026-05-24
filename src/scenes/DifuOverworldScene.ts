import Phaser from 'phaser';
import mapData from '../data/difu-map.json';
import { bearingLabel } from '../game/IsoMovement';
import { PlayerControllerIso } from '../game/PlayerControllerIso';
import { STATIONS, getStation } from '../game/StationRegistry';
import { StoryDirector } from '../game/StoryDirector';
import type { DialogueUI } from '../ui/DialogueUI';

type MapNode = (typeof mapData.nodes)[0];
type MapPath = (typeof mapData.paths)[0];

export class DifuOverworldScene extends Phaser.Scene {
  private player!: Phaser.Types.Physics.Arcade.GameObjectWithBody;
  private controller!: PlayerControllerIso;
  private nodeMarkers: Phaser.GameObjects.Container[] = [];
  private pathGraphics!: Phaser.GameObjects.Graphics;
  private nearStationId: string | null = null;
  private dialogue!: DialogueUI;

  constructor() {
    super({ key: 'DifuOverworldScene' });
  }

  init(data: { dialogue?: DialogueUI }): void {
    if (data.dialogue) this.dialogue = data.dialogue;
  }

  create(): void {
    const { w, h } = mapData.worldSize;
    this.physics.world.setBounds(0, 0, w, h);
    this.cameras.main.setBounds(0, 0, w, h);

    const bg = this.add.image(0, 0, 'difu_map').setOrigin(0, 0);
    bg.setDisplaySize(w, h);

    this.pathGraphics = this.add.graphics();
    this.drawPaths();

    for (const node of mapData.nodes) {
      this.createNodeMarker(node);
    }

    const spawn = mapData.playerSpawn;
    const body = this.add.rectangle(spawn.x, spawn.y, 24, 36, 0xf5f0e8, 1);
    body.setStrokeStyle(2, 0x1a1814);
    this.physics.add.existing(body);
    const pb = body.body as Phaser.Physics.Arcade.Body;
    pb.setCollideWorldBounds(true);
    pb.setSize(20, 28);
    this.player = body as Phaser.Types.Physics.Arcade.GameObjectWithBody;

    this.controller = (this.registry.get('isoController') as PlayerControllerIso) ?? new PlayerControllerIso(this);
    this.registry.set('isoController', this.controller);

    this.cameras.main.startFollow(body, true, 0.08, 0.08);

    const hud = document.getElementById('map-hud');
    const controls = document.getElementById('controls-hud');
    hud?.classList.remove('hidden');
    controls?.classList.remove('hidden');

    this.input.keyboard?.on('keydown-ENTER', () => this.tryEnterStation());
    this.input.keyboard?.on('keydown-E', () => this.tryEnterStation());
  }

  private drawPaths(): void {
    const g = this.pathGraphics;
    g.clear();
    for (const path of mapData.paths as MapPath[]) {
      const fromNode = mapData.nodes.find((n) => n.id === path.from);
      const toNode = mapData.nodes.find((n) => n.id === path.to);
      if (!fromNode || !toNode) continue;
      const toOrder = getStation(toNode.stationId)?.order ?? 99;
      const unlocked = StoryDirector.isStationEnterable(toOrder);
      const completed = StoryDirector.completedStations.includes(toNode.stationId);
      g.lineStyle(4, completed ? 0xc9a227 : unlocked ? 0x6a8ab8 : 0x3a3834, completed ? 0.9 : unlocked ? 0.6 : 0.35);
      const pts = path.waypoints;
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.strokePath();
    }
  }

  private createNodeMarker(node: MapNode): void {
    const station = getStation(node.stationId);
    if (!station) return;
    const order = station.order;
    const enterable = StoryDirector.isStationEnterable(order);
    const completed = StoryDirector.completedStations.includes(node.stationId);
    const color = completed ? 0xc9a227 : enterable ? 0x88b8e8 : 0x555555;

    const c = this.add.container(node.x, node.y);
    const diamond = this.add.rectangle(0, 0, 16, 16, color, 0.95).setAngle(45);
    const label = this.add
      .text(0, -28, station.representativeName, {
        fontFamily: 'PingFang SC, sans-serif',
        fontSize: '12px',
        color: '#f0ebe3',
        backgroundColor: '#0a0908aa',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5);
    const sub = this.add
      .text(0, -12, `第${order}站 ${station.stationName}`, {
        fontFamily: 'PingFang SC, sans-serif',
        fontSize: '10px',
        color: '#a8a49c',
      })
      .setOrigin(0.5);
    c.add([diamond, sub, label]);
    c.setDepth(10);
    this.nodeMarkers.push(c);
  }

  update(): void {
    if (this.dialogue?.isVisible()) {
      (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
      return;
    }
    this.controller.syncJoystickFromRegistry(this);
    this.controller.applyVelocity(this.player.body as Phaser.Physics.Arcade.Body);
    this.updateHud();
    this.checkNearNode();
  }

  private updateHud(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const x = Math.round(body.center.x);
    const y = Math.round(body.center.y);
    const coords = document.getElementById('map-coords');
    const compass = document.getElementById('map-compass');
    const nextEl = document.getElementById('map-next');
    const { dx, dy } = this.controller.getInputVector();
    if (coords) coords.textContent = `坐标 (${x}, ${y})`;
    if (compass) compass.textContent = bearingLabel(dx, dy);
    if (nextEl && this.nearStationId) {
      const st = getStation(this.nearStationId);
      nextEl.textContent = st
        ? `【${st.representativeName}】${st.eventName} · 回车进入`
        : '—';
    } else if (nextEl) {
      const next = STATIONS.find((s) => s.order === StoryDirector.maxUnlockedOrder);
      nextEl.textContent = next ? `下一站 ${next.representativeName}（${next.stationName}）` : '—';
    }
  }

  private checkNearNode(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    let found: string | null = null;
    for (const node of mapData.nodes) {
      const dist = Phaser.Math.Distance.Between(body.center.x, body.center.y, node.x, node.y);
      if (dist < 56) {
        found = node.stationId;
        break;
      }
    }
    this.nearStationId = found;
  }

  private tryEnterStation(): void {
    if (!this.nearStationId) return;
    const station = getStation(this.nearStationId);
    if (!station || !StoryDirector.isStationEnterable(station.order)) return;
    if (!station.sceneKey) {
      this.dialogue
        ?.sequence([
          {
            speaker: station.representativeName,
            text: `【${station.stationName}】${station.eventName} — 此行尚未开放。`,
            portraitPath: station.portraitPath,
          },
        ])
        .then(() => undefined);
      return;
    }
    this.scene.start(station.sceneKey, {
      stationId: station.id,
      dialogue: this.dialogue,
      returnScene: 'DifuOverworldScene',
    });
  }

  shutdown(): void {
    document.getElementById('map-hud')?.classList.add('hidden');
  }
}
