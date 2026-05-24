# 玩法与系统设计

> 与代码同步：`StoryDirector` · `SanHun` · `stations-manifest.json` · `encounters-manifest.json`

## 1. 游戏循环

```mermaid
flowchart TD
  Intro[引子] --> Name[留下名号]
  Name --> Reception[土地庙接待]
  Reception --> Map[地府大地图]
  Map --> Station[进入某站场景]
  Station --> Event[站事件: 对话 / 行走 / 战斗]
  Event --> Souls[三魂变化 + Flags]
  Souls --> Map
  Map --> End[还魂崖 · 最终抉择]
```

## 2. 三魂系统（SanHun）

| 魂 | 键名 | 倾向 | 典型来源 |
|----|------|------|----------|
| 仁魂 | `ren` | 共情、护佑、温情 | 供养阁类事件、路引护持 |
| 执魂 | `zhi` | 决断、压制、执念 | 审判、军令、刀战 |
| 悟魂 | `wu` | 观照、识破、放下 | 望乡、欺诈辨识、沉默 |

- **隐藏**：正式 UI 不显示具体数值（DEV 模式 / `?dev` 可查看）
- **主导魂**：`SanHun.dominant()` 取最高项，影响部分文案与后续分支（持续扩展中）
- **持久化**：写入 `localStorage` 键 `shisanzhan_save_v1`

## 3. 十三站

完整列表见 [`art-bible/CHARACTERS.md`](../art-bible/CHARACTERS.md) 与 [`src/data/stations-manifest.json`](../../src/data/stations-manifest.json)。

每站字段要点：

| 字段 | 含义 |
|------|------|
| `order` | 解锁顺序（1–13） |
| `eventId` | 关联玩法/遭遇战 |
| `sceneKey` | Phaser 场景键 |
| `mapNodeId` | 大地图节点 |

**进度**：`StoryDirector.completedStations` + `maxUnlockedOrder` 控制开放站点。

## 4. 叙事标记（StoryFlags）

布尔键值对，存于 `StoryDirector.flags`。示例：

- `saw_past_battle` — 望乡台战阵回忆胜利后设置
- 各站事件可自定义 `flagsOnWin`（见 encounters）

## 5. 意图战斗（Turn Battle）

> **状态**：引擎与资料库已实现，部分场景通过 `BattleLauncher` 接入。

与传统 HP 战斗不同，本系统强调**意图与气势（momentum）**：

| 概念 | 说明 |
|------|------|
| `encounters-manifest.json` | 遭遇定义：对手、技能池、胜负条件 |
| `skills-manifest.json` | 技能效果：pressure、scenario_advance、soul_shift 等 |
| 胜利条件 | `scripted`（剧本节拍）、`momentum` 等 |
| 失败条件 | 如 `momentum_zero` |
| 战后 | `StoryDirector.applyEncounterResult` 写入三魂与 flags |

模块路径：`src/game/combat/` · `src/ui/BattleUI.ts` · `src/scenes/BattleScene.ts`

## 6. 存档结构

```typescript
interface SavePayload {
  playerName: string;
  souls: { ren: number; zhi: number; wu: number };
  completedStations: string[];
  maxUnlockedOrder: number;
  sceneKey: string;
  flags: Record<string, boolean>;
  battleResults: Record<string, BattleOutcome>;
}
```

## 7. 操作

| 输入 | 作用 |
|------|------|
| WASD / 方向键 | 等距移动 |
| 空格 / 点击 | 推进对话 |
| 触屏左下摇杆 | 移动端移动 |

## 8. 变更时请同步

修改玩法规则后，更新本文档 + [`DATA-MANIFESTS.md`](../architecture/DATA-MANIFESTS.md) + [`CHANGELOG.md`](../../CHANGELOG.md)。
