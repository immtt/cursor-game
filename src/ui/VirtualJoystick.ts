export class VirtualJoystick {
  private zone: HTMLElement;
  private stick: HTMLElement;
  private active = false;
  private origin = { x: 0, y: 0 };
  dx = 0;
  dy = 0;

  constructor(onChange: () => void) {
    this.zone = document.getElementById('joystick-zone')!;
    this.stick = document.getElementById('joystick-stick')!;
    if (!('ontouchstart' in window)) {
      this.zone.classList.add('hidden');
      return;
    }
    this.zone.classList.remove('hidden');
    const base = document.getElementById('joystick-base')!;

    const start = (x: number, y: number) => {
      this.active = true;
      const r = base.getBoundingClientRect();
      this.origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      this.move(x, y, onChange);
    };

    base.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.touches[0];
      start(t.clientX, t.clientY);
    });
    window.addEventListener('touchmove', (e) => {
      if (!this.active) return;
      const t = e.touches[0];
      this.move(t.clientX, t.clientY, onChange);
    });
    window.addEventListener('touchend', () => {
      this.active = false;
      this.dx = 0;
      this.dy = 0;
      this.stick.style.left = '28px';
      this.stick.style.top = '28px';
      onChange();
    });
  }

  private move(x: number, y: number, onChange: () => void): void {
    const max = 36;
    let dx = x - this.origin.x;
    let dy = y - this.origin.y;
    const len = Math.hypot(dx, dy) || 1;
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    this.stick.style.left = `${28 + dx}px`;
    this.stick.style.top = `${28 + dy}px`;
    this.dx = dx / max;
    this.dy = dy / max;
    onChange();
  }
}
