# 数据资料库参考

所有 manifest 位于 `src/data/`，运行时从 `public/assets/` 读取（需保持同步）。

## stations-manifest.json

```json
{
  "version": 1,
  "stations": [
    {
      "id": "station_01",
      "order": 1,
      "stationName": "土地庙",
      "representativeName": "土地婆",
      "eventName": "获取路引",
      "eventId": "tudi_road_pass",
      "portraitId": "station_01",
      "portraitPath": "/assets/characters/core/tudi_po_default",
      "aliasPortraitOf": "tudi_po",
      "mapNodeId": "node_01",
      "sceneKey": "TudiMiaoScene"
    }
  ]
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 唯一 ID，`station_XX` |
| `order` | number | 1–13，解锁顺序 |
| `eventId` | string | 关联 encounters / 场景逻辑 |
| `portraitPath` | string | 无扩展名，游戏自动尝试 `.png` / `.svg` |
| `aliasPortraitOf` | string \| null | 共用核心立绘时指向 core id |
| `sceneKey` | string \| null | Phaser 场景；null 表示仅大地图节点 |

## skills-manifest.json

```json
{
  "id": "player_blade_strike",
  "name": "长刀横斩",
  "ownerId": "player",
  "description": "...",
  "category": "attack",
  "tags": ["combat", "pressure"],
  "soulAffinity": "zhi",
  "cooldown": 1,
  "effects": [
    { "type": "pressure", "target": "enemy", "value": 2 }
  ]
}
```

### 效果类型（`SkillExecutor`）

| type | 说明 |
|------|------|
| `pressure` | 对敌气势伤害 |
| `scenario_advance` | 推进剧本节拍 |
| `soul_shift` | 三魂 delta |
| `guard` | 防御/抵挡（扩展中） |

新增 `type` 时必须：实现 executor + 更新本文档 + CHANGELOG。

## encounters-manifest.json

```json
{
  "id": "wangxiang_battle_memory",
  "eventId": "wangxiang_flashback",
  "encounterType": "flashback",
  "name": "生前战阵",
  "playerSkillIds": ["player_blade_strike", "..."],
  "opponentSkillIds": ["fujiang_strike", "..."],
  "winCondition": { "type": "scripted", "beats": ["..."] },
  "loseCondition": { "type": "momentum_zero" },
  "soulReward": { "wu": 1 },
  "flagsOnWin": { "saw_past_battle": true }
}
```

| 字段 | 说明 |
|------|------|
| `eventId` | 必须与站的 `eventId` 或场景触发器一致 |
| `encounterType` | flashback / projection / trial 等（叙事分类） |
| `introLines` | 开战前 DOM 对话行 |
| `soulReward` | 胜/平时 `SanHun.apply` |
| `flagsOnWin` | 写入 `StoryDirector.flags` |

## difu-map.json

大地图节点与连线；`mapNodeId` 与 stations 对应。

## 版本字段

每个 manifest 含 `"version": 1`。破坏性字段变更时递增，并在 CHANGELOG 注明迁移方式。

## 同步检查清单

- [ ] 修改 `src/data/*` 后复制或构建到 `public/assets/`
- [ ] 更新 [`product/GAMEPLAY.md`](../product/GAMEPLAY.md) 若玩法语义变化
- [ ] 更新 [`art-bible/CHARACTERS.md`](../art-bible/CHARACTERS.md) 若代表/NPC 变化
- [ ] 更新 [`CHANGELOG.md`](../../CHANGELOG.md)
