const STORAGE_KEY = 'shisanzhan_gallery_status_v1';

type Status = 'pending' | 'approved' | 'rejected' | 'kept';

interface CoreEntry {
  id: string;
  name: string;
  group: 'core';
  path: string;
  role?: string;
}

interface StationEntry {
  id: string;
  order: number;
  stationName: string;
  representativeName: string;
  eventName: string;
  portraitPath: string;
  aliasPortraitOf: string | null;
}

interface StationsManifest {
  stations: StationEntry[];
  coreCharacters: Array<{ id: string; name: string; role: string; portraitPath: string }>;
}

interface Manifest {
  characters: CoreEntry[];
  stationsManifest: string;
}

const statusLabels: Record<Status, string> = {
  pending: '待审核',
  approved: '通过',
  rejected: '打回',
  kept: '保留',
};

const CHARACTER_BIOS: Record<string, string> = {
  // 核心人物
  player:
    '贯穿十三站的旅魂，生前为一位将军，死后失忆却携双名路引，在仁、执、悟三魂的抉择中走向唯一归处。',
  tudi_po:
    '地府接引者，土地庙执掌者，以冷面温语为亡魂发付路引，悄然旁观每一粒灵魂的去向。',
  meng_po:
    '黄泉路上的汤鼎守者，依例供孟婆汤前的最后一瞥，专司剥离忘不掉的记忆。',
  fujiang:
    '玩家将军的副将陈笙，名字与路引纠缠难分，似为生前未尽之契所化的故人。',
  phantom: '由执念凝结的幻影，随旅魂而行，映照尘缘未消的残影与心结。',
  head_dog:
    '恶狗岭群犬领袖，执掌杀戮审判，以嗅觉追索亡魂所染之杀业。',
  she: '游走地府的异灵，形如蛇影，偶现于旅途暗处，寓意未知与潜藏之变。',
  // 十三站代表
  station_01:
    '第一站「土地庙」的接引者，司职查验路引、放行亡魂，为初入地府者指明十三站的去向。',
  station_02:
    '第二站「黄泉路」的游魂引路者，常年徘徊在彼岸花丛间，以碎裂的记忆片段考验亡魂的执念深浅。',
  station_03:
    '第三站「望乡台」的守望者，立身高台远眺阳世，专引亡魂回望生前，直面未了尘缘。',
  station_04:
    '第四站「恶狗岭」的群犬之首，执掌杀戮审判，嗅闻亡魂所染杀气，追问善恶与取舍。',
  station_05:
    '第五站「金鸡山」的修道之人，借晨昏光影布设迷阵，考验亡魂潜行避光之智。',
  station_06:
    '第六站「野鬼村」的话事人，长于诡辩欺诈，以真假难辨之言试探亡魂识见。',
  station_07:
    '第七站「迷魂殿」的祭司，布设幻境迷局，迫亡魂在虚实之间作出关键抉择。',
  station_08:
    '第八站「酆都城」的判官，坐镇地府枢纽，汇整前路站事，揭开亡魂往后的主线秘辛。',
  station_09:
    '第九站「十八层地狱」的执法者，以铁面无私闻名，专司惩处罪魂，维持地狱铁律。',
  station_10: '第十站「供养阁」的侍女，负责照料往生亡魂，以温情化解他们的恐惧。',
  station_11:
    '第十一站「鬼界堡」的守将，生前是边关悍将，死后化为鬼将，镇守阴界边关。',
  station_12:
    '第十二站「轮回司」的判官助手，掌管生死簿副本，记录亡魂功过，判定轮回去向。',
  station_13:
    '第十三站「还魂崖」的引路人，负责接引执念未消的亡魂，引导他们完成最后抉择。',
};

let coreList: CoreEntry[] = [];
let stationList: StationEntry[] = [];
let status: Record<string, Status> = {};
let activeId: string | null = null;

const gridCore = document.getElementById('grid-core')!;
const gridStation = document.getElementById('grid-station')!;
const statsEl = document.getElementById('stats')!;
const modal = document.getElementById('modal')!;
const modalImg = document.getElementById('modal-img') as HTMLImageElement;
const modalTitle = document.getElementById('modal-title')!;
const modalSub = document.getElementById('modal-sub')!;
const modalBio = document.getElementById('modal-bio')!;
const modalPath = document.getElementById('modal-path')!;

async function loadManifest(): Promise<Manifest> {
  const res = await fetch('/preview/manifest.json');
  return res.json();
}

async function loadStations(url: string): Promise<StationEntry[]> {
  const res = await fetch(url);
  const data = (await res.json()) as StationsManifest;
  return data.stations;
}

async function loadFromStatusFile(): Promise<Record<string, Status>> {
  try {
    const res = await fetch('/assets/gallery-status.json');
    const data = (await res.json()) as Record<string, string>;
    const out: Record<string, Status> = {};
    for (const [k, v] of Object.entries(data)) {
      if (k.startsWith('_')) continue;
      if (v === 'approved' || v === 'rejected' || v === 'kept' || v === 'pending') {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

async function loadInitialStatus(): Promise<Record<string, Status>> {
  const fromFile = await loadFromStatusFile();
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return fromFile;
  try {
    const parsed = JSON.parse(stored) as Record<string, Status>;
    return { ...parsed, ...fromFile };
  } catch {
    return fromFile;
  }
}

function saveStatus(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(status));
}

function assetUrl(basePath: string): string {
  return `${basePath}.png`;
}

function assetFallback(basePath: string): string {
  return `${basePath}.svg`;
}

function getStatus(id: string): Status {
  return status[id] ?? 'pending';
}

function setStatus(id: string, value: Status): void {
  status[id] = value;
  saveStatus();
  render();
  if (activeId === id) updateModalButtons();
}

function approvedCount(): number {
  const coreOk = coreList.filter((c) => getStatus(c.id) === 'approved').length;
  const stationOk = stationList.filter((s) => getStatus(s.id) === 'approved').length;
  return coreOk + stationOk;
}

function totalCount(): number {
  return coreList.length + stationList.length;
}

function renderCoreCard(entry: CoreEntry): HTMLElement {
  const card = document.createElement('article');
  card.className = 'card';
  card.dataset.id = entry.id;

  const img = document.createElement('img');
  img.alt = entry.name;
  img.src = assetUrl(entry.path);
  img.onerror = () => {
    img.src = assetFallback(entry.path);
  };

  const meta = document.createElement('div');
  meta.className = 'meta';
  const st = getStatus(entry.id);
  const bio = CHARACTER_BIOS[entry.id];
  meta.innerHTML = `
    <div class="name">${entry.name}</div>
    <div class="sub">核心人物 · ${entry.role ?? '—'}</div>
    ${bio ? `<p class="card-bio">${bio}</p>` : ''}
    <span class="badge ${st}">${statusLabels[st]}</span>`;

  card.append(img, meta);
  card.addEventListener('click', () => openCoreModal(entry));
  return card;
}

function renderStationCard(entry: StationEntry): HTMLElement {
  const card = document.createElement('article');
  card.className = 'card card-station';
  card.dataset.id = entry.id;

  const img = document.createElement('img');
  img.alt = entry.representativeName;
  img.src = assetUrl(entry.portraitPath);
  img.onerror = () => {
    img.src = assetFallback(entry.portraitPath);
  };

  const meta = document.createElement('div');
  meta.className = 'meta';
  const st = getStatus(entry.id);
  const bio = CHARACTER_BIOS[entry.id];
  meta.innerHTML = `
    <div class="name">${entry.representativeName}</div>
    <div class="sub">第${entry.order}站 · ${entry.stationName}</div>
    <span class="event-tag">${entry.eventName}</span>
    ${bio ? `<p class="card-bio">${bio}</p>` : ''}
    <span class="badge ${st}">${statusLabels[st]}</span>`;

  card.append(img, meta);
  card.addEventListener('click', () => openStationModal(entry));
  return card;
}

function render(): void {
  gridCore.innerHTML = '';
  gridStation.innerHTML = '';
  for (const entry of coreList) {
    gridCore.append(renderCoreCard(entry));
  }
  for (const entry of stationList) {
    gridStation.append(renderStationCard(entry));
  }
  const kept =
    coreList.filter((c) => getStatus(c.id) === 'kept').length +
    stationList.filter((s) => getStatus(s.id) === 'kept').length;
  statsEl.innerHTML = `已通过 <strong>${approvedCount()}</strong> / ${totalCount()}${kept ? ` · 保留 <strong>${kept}</strong>` : ''}`;
}

function openCoreModal(entry: CoreEntry): void {
  activeId = entry.id;
  modalTitle.textContent = entry.name;
  modalSub.textContent = `核心人物 · ${entry.role ?? '—'}`;
  modalBio.textContent = CHARACTER_BIOS[entry.id] ?? '';
  modalPath.textContent = `public${entry.path}.png`;
  modalImg.src = assetUrl(entry.path);
  modalImg.onerror = () => {
    modalImg.src = assetFallback(entry.path);
  };
  updateModalButtons();
  modal.classList.add('open');
}

function openStationModal(entry: StationEntry): void {
  activeId = entry.id;
  modalTitle.textContent = entry.representativeName;
  modalSub.textContent = `第${entry.order}站 · ${entry.stationName} · 事件：${entry.eventName}`;
  modalBio.textContent = CHARACTER_BIOS[entry.id] ?? '';
  modalPath.textContent = `public${entry.portraitPath}.png`;
  modalImg.src = assetUrl(entry.portraitPath);
  modalImg.onerror = () => {
    modalImg.src = assetFallback(entry.portraitPath);
  };
  updateModalButtons();
  modal.classList.add('open');
}

function updateModalButtons(): void {
  if (!activeId) return;
  const st = getStatus(activeId);
  document.querySelectorAll('[data-set-status]').forEach((btn) => {
    const el = btn as HTMLButtonElement;
    el.classList.toggle('active', el.dataset.setStatus === st);
  });
}

function closeModal(): void {
  modal.classList.remove('open');
  activeId = null;
}

function exportStatus(): void {
  const blob = new Blob([JSON.stringify(status, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'gallery-status.json';
  a.click();
  URL.revokeObjectURL(a.href);
}

async function init(): Promise<void> {
  const manifest = await loadManifest();
  coreList = manifest.characters;
  stationList = await loadStations(manifest.stationsManifest);
  status = await loadInitialStatus();

  document.getElementById('btn-export')?.addEventListener('click', exportStatus);
  document.getElementById('btn-refresh')?.addEventListener('click', () => location.reload());
  document.getElementById('btn-map')?.addEventListener('click', () => {
    window.location.href = '/preview/map-gallery.html';
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.querySelector('.modal-close')?.addEventListener('click', closeModal);

  document.querySelectorAll('[data-set-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!activeId) return;
      setStatus(activeId, btn.getAttribute('data-set-status') as Status);
    });
  });

  render();
  saveStatus();
}

init();
