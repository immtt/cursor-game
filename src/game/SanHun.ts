export type SoulKey = 'ren' | 'zhi' | 'wu';

export interface SoulDelta {
  ren?: number;
  zhi?: number;
  wu?: number;
}

export class SanHun {
  ren = 0;
  zhi = 0;
  wu = 0;

  apply(delta: SoulDelta): void {
    if (delta.ren) this.ren += delta.ren;
    if (delta.zhi) this.zhi += delta.zhi;
    if (delta.wu) this.wu += delta.wu;
  }

  dominant(): SoulKey {
    if (this.ren >= this.zhi && this.ren >= this.wu) return 'ren';
    if (this.zhi >= this.wu) return 'zhi';
    return 'wu';
  }

  toJSON(): Record<SoulKey, number> {
    return { ren: this.ren, zhi: this.zhi, wu: this.wu };
  }

  static fromJSON(data: Partial<Record<SoulKey, number>>): SanHun {
    const s = new SanHun();
    if (data.ren) s.ren = data.ren;
    if (data.zhi) s.zhi = data.zhi;
    if (data.wu) s.wu = data.wu;
    return s;
  }
}
