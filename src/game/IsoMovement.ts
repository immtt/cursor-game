/** 等距输入 → 屏幕速度（2:1 菱形世界） */
export function isoVelocityFromInput(dx: number, dy: number, speed: number): { vx: number; vy: number } {
  if (dx === 0 && dy === 0) return { vx: 0, vy: 0 };
  const rawX = (dx - dy) * speed * 0.707;
  const rawY = (dx + dy) * speed * 0.5;
  const len = Math.hypot(rawX, rawY) || 1;
  const scale = speed / len;
  return { vx: rawX * scale, vy: rawY * scale };
}

export function bearingLabel(dx: number, dy: number): string {
  if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return '北 ↑';
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (angle >= -22.5 && angle < 22.5) return '东 →';
  if (angle >= 22.5 && angle < 67.5) return '东南 ↘';
  if (angle >= 67.5 && angle < 112.5) return '南 ↓';
  if (angle >= 112.5 && angle < 157.5) return '西南 ↙';
  if (angle >= 157.5 || angle < -157.5) return '西 ←';
  if (angle >= -157.5 && angle < -112.5) return '西北 ↖';
  if (angle >= -112.5 && angle < -67.5) return '北 ↑';
  return '东北 ↗';
}
