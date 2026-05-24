# 架构概览

## 技术栈

| 层 | 选型 |
|----|------|
| 构建 | Vite 8 |
| 语言 | TypeScript 6 |
| 引擎 | Phaser 4.1 |
| 持久化 | localStorage |
| 数据 | JSON manifest（编译期 import） |

## 目录结构

```
cursor game/
├── index.html              # 引子、名号、DOM  overlay
├── src/
│   ├── main.ts             # 入口 → GameFlow
│   ├── game/               # 核心逻辑
│   │   ├── GameFlow.ts     # 菜单流、启动 Phaser
│   │   ├── Game.ts         # Phaser 实例与场景注册
│   │   ├── StoryDirector.ts# 存档、flags、战后结算
│   │   ├── SanHun.ts       # 三魂
│   │   ├── StationRegistry.ts
│   │   ├── SkillRegistry.ts
│   │   ├── EncounterRegistry.ts
│   │   └── combat/         # 回合战斗引擎
│   ├── scenes/             # Phaser 场景
│   ├── ui/                 # DOM / 战斗 UI
│   ├── data/               # manifest 源（构建时复制到 public）
│   └── style.css
├── public/assets/          # 运行时静态资源
├── preview/                # 资料库预览（画廊，非游戏内）
└── docs/                   # 文档（本目录）
```

## 运行时流程

```mermaid
sequenceDiagram
  participant HTML as index.html
  participant GF as GameFlow
  participant SD as StoryDirector
  participant G as Phaser Game
  participant S as Scene

  HTML->>GF: DOMContentLoaded
  GF->>GF: 引子 / 名号
  GF->>SD: persist / load
  GF->>G: createGame(dialogue, startScene)
  G->>S: BootScene → startScene
  S->>SD: persist on milestones
```

## 场景注册

当前在 [`Game.ts`](../../src/game/Game.ts) 注册：

- `BootScene` — 资源加载、跳转
- `TudiReceptionScene` — 新游戏入口
- `DifuOverworldScene` — 十三站大地图
- `TudiMiaoScene` · `HuangquanScene` · `WangxiangScene` · `EgoulingScene`

`BattleScene` 已存在，待接入 `Game.ts` scene 列表。

## 数据流原则

1. **Manifest 为源**：站/技能/遭遇以 `src/data/*.json` 为准，同步到 `public/assets/`
2. **Registry 只读**：`StationRegistry` 等仅暴露查询，不硬编码业务列表
3. **StoryDirector 写存档**：场景不直接操作 localStorage

## UI 分层

| 层 | 实现 | 示例 |
|----|------|------|
| 菜单 / 引子 | 纯 DOM | `#intro-screen` |
| 游戏内对话 | DOM overlay | `DialogueUI` |
| Phaser 画布 | Canvas | 地图、站场景 |
| 战斗 | DOM + Phaser 背景 | `BattleUI` + `BattleScene` |

## 扩展指南

| 要做的事 | 改哪里 |
|----------|--------|
| 新站 | manifest + 新 Scene + `Game.ts` 注册 + 文档 |
| 新遭遇 | `encounters-manifest.json` + 场景内 `BattleLauncher` |
| 新技能 | `skills-manifest.json` + `SkillExecutor` 效果类型 |
| 新立绘 | `public/assets/characters/` + 画廊 + art-bible |

详见 [`../guides/CONTRIBUTING.md`](../guides/CONTRIBUTING.md)。
