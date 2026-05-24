export type PortraitId =
  | 'narrator'
  | 'player'
  | 'tudi_po'
  | 'meng_po'
  | 'fujiang'
  | 'phantom'
  | 'head_dog'
  | 'she'
  | 'default'
  | string;

const PNG_BASE: Record<string, string> = {
  narrator: '',
  player: '/assets/characters/core/player_default.png',
  tudi_po: '/assets/characters/core/tudi_po_default.png',
  meng_po: '/assets/characters/core/meng_po_default.png',
  fujiang: '/assets/characters/core/fujiang_default.png',
  phantom: '/assets/characters/core/phantom_default.png',
  head_dog: '/assets/characters/core/head_dog_default.png',
  she: '/assets/characters/core/she_default.png',
  default: '',
};

const SPEAKER_TO_ID: Record<string, PortraitId> = {
  土地婆: 'tudi_po',
  孟婆: 'meng_po',
  副将: 'fujiang',
  陈笙: 'fujiang',
  幻影: 'phantom',
  头犬: 'head_dog',
  蛇灵: 'she',
  你: 'player',
};

export function resolvePortraitId(speaker?: string): PortraitId {
  if (!speaker) return 'narrator';
  if (SPEAKER_TO_ID[speaker]) return SPEAKER_TO_ID[speaker];
  if (speaker.startsWith('station_')) return speaker;
  return 'default';
}

export function portraitImageUrl(id: PortraitId, customPath?: string): string | null {
  if (id === 'narrator') return null;
  if (customPath) return `${customPath}.png`;
  return PNG_BASE[id] ?? null;
}

export function renderPortraitHtml(id: PortraitId, customPath?: string): string {
  const url = portraitImageUrl(id, customPath);
  if (!url) {
    return `<svg viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="40" cy="55" rx="28" ry="35" fill="#e8e4dc" stroke="#1a1814" stroke-width="2"/></svg>`;
  }
  return `<img src="${url}" alt="" class="portrait-png" />`;
}
