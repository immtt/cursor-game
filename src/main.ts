import './style.css';
import { GameFlow } from './game/GameFlow';

document.getElementById('intro-screen')?.classList.remove('hidden');

try {
  new GameFlow();
} catch (e) {
  const el = document.getElementById('boot-error');
  if (el) {
    el.textContent = `启动失败: ${e instanceof Error ? e.message : String(e)}`;
    el.classList.remove('hidden');
  }
  console.error(e);
}
