import type { BattleEncounterDef } from './EncounterRegistry';
import type { BattleOutcome, BattleResult } from './combat/BattleState';
import { SanHun, type SoulDelta } from './SanHun';

export interface SavePayload {
  playerName: string;
  souls: ReturnType<SanHun['toJSON']>;
  completedStations: string[];
  maxUnlockedOrder: number;
  sceneKey: string;
  flags: Record<string, boolean>;
  battleResults: Record<string, BattleOutcome>;
}

export class StoryDirector {
  static playerName = '旅人';
  static souls = new SanHun();
  static completedStations: string[] = [];
  static maxUnlockedOrder = 1;
  static flags = new Map<string, boolean>();
  static battleResults: Record<string, BattleOutcome> = {};

  static persist(partial?: Partial<SavePayload>): void {
    if (partial?.completedStations) {
      this.completedStations = [...partial.completedStations];
    }
    if (partial?.maxUnlockedOrder != null) {
      this.maxUnlockedOrder = partial.maxUnlockedOrder;
    }
    const key = 'shisanzhan_save_v1';
    const existing = this.loadRaw();
    const data: SavePayload = {
      playerName: this.playerName,
      souls: this.souls.toJSON(),
      completedStations: this.completedStations,
      maxUnlockedOrder: this.maxUnlockedOrder,
      sceneKey: partial?.sceneKey ?? existing?.sceneKey ?? 'DifuOverworldScene',
      flags: Object.fromEntries(this.flags),
      battleResults: { ...this.battleResults },
      ...partial,
    };
    localStorage.setItem(key, JSON.stringify(data));
  }

  static loadRaw(): SavePayload | null {
    try {
      const raw = localStorage.getItem('shisanzhan_save_v1');
      return raw ? (JSON.parse(raw) as SavePayload) : null;
    } catch {
      return null;
    }
  }

  static load(): boolean {
    const data = this.loadRaw();
    if (!data) return false;
    this.playerName = data.playerName;
    this.souls = SanHun.fromJSON(data.souls);
    this.completedStations = data.completedStations ?? [];
    this.maxUnlockedOrder = data.maxUnlockedOrder ?? 1;
    this.flags = new Map(Object.entries(data.flags ?? {}));
    this.battleResults = data.battleResults ?? {};
    return true;
  }

  static applyEncounterResult(encounter: BattleEncounterDef, result: BattleResult): void {
    this.battleResults[encounter.id] = result.outcome;
    if (result.outcome === 'win' || result.outcome === 'draw') {
      if (encounter.soulReward) {
        this.applySoul(encounter.soulReward);
      }
      if (encounter.flagsOnWin) {
        for (const [key, value] of Object.entries(encounter.flagsOnWin)) {
          this.flags.set(key, value);
        }
      }
    }
    this.persist();
  }

  static applySoul(delta: SoulDelta): void {
    this.souls.apply(delta);
    this.persist();
  }

  static completeStation(stationId: string, order: number): void {
    if (!this.completedStations.includes(stationId)) {
      this.completedStations.push(stationId);
    }
    if (order >= this.maxUnlockedOrder) {
      this.maxUnlockedOrder = Math.min(13, order + 1);
    }
    this.persist();
  }

  static isStationEnterable(order: number): boolean {
    return order <= this.maxUnlockedOrder;
  }
}
