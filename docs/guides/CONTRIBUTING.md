# 贡献与变更规范

本文定义**代码修改规范**与**文档更新规范**。所有 PR / AI 会话完成前须自检。

## 1. 分支与提交

| 规则 | 说明 |
|------|------|
| 主分支 | `main` — 可运行、可构建 |
| 提交信息 | 英文或中文均可；格式：`<类型>: <简述>` |
| 类型 | `feat` · `fix` · `docs` · `refactor` · `art` · `chore` |

示例：

```
feat: add wangxiang encounter battle hook
docs: sync GAMEPLAY for momentum rules
art: update player_default to v1 weathered armor
```

## 2. 代码规范（TypeScript / Phaser）

### 2.1 通用

- **最小 diff**：只改任务相关文件，不顺手重构
- **数据驱动**：站/NPC/技能/遭遇写 manifest，不在场景里硬编码列表
- **单一存档入口**：通过 `StoryDirector.persist()` 写盘，不 scattered localStorage
- **命名**：场景 `*Scene.ts`，注册表 `*Registry.ts`，与 Phaser `sceneKey` 一致

### 2.2 场景

```typescript
// ✅ 从 Registry 取数据
const station = getStation('station_03');

// ❌ 避免 magic string 散落
if (currentStation === '望乡台') { ... }
```

### 2.3 新增模块检查清单

- [ ] TypeScript 编译通过（`npm run build`）
- [ ] 新 Scene 已在 `Game.ts` 的 `scene` 数组注册
- [ ] manifest `version` 或字段已在 [`DATA-MANIFESTS.md`](../architecture/DATA-MANIFESTS.md) 说明
- [ ] 用户可见变化写入 [`CHANGELOG.md`](../../CHANGELOG.md)

## 3. 文档规范（Docs-as-Code）

采用 **Diátaxis** + **Living Documentation**：

| 文档类型 | 位置 | 更新时机 |
|----------|------|----------|
| 产品 | `docs/product/` | 玩法、范围、里程碑变化 |
| 架构 | `docs/architecture/` | 模块、数据流、manifest 字段 |
| 美术 | `docs/art-bible/` | 人设、画风、资源路径 |
| 变更日志 | `CHANGELOG.md` | 每次发版或合并用户可见功能 |
| AI 指引 | `AGENTS.md` | 协作约定变化 |

### 3.1 变更同步地图

见 [`docs/README.md`](../README.md#变更同步地图living-docs)。

**规则：代码合并前，文档与 CHANGELOG 须在同一 commit 或紧接的 docs commit 中更新。**

### 3.2 CHANGELOG 格式

遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)：

```markdown
## [Unreleased]

### Added
- 望乡台遭遇战资料库条目

### Changed
- 玩家将军立绘更新为 v1 战痕版
```

### 3.3 文档写作原则

- 中文为主，技术标识符保留英文（`StoryDirector`、`eventId`）
- 先写「为什么/是什么」，再写字段表
- 代码路径用相对链接，便于 GitHub 浏览
- 状态标记：✅ 🔶 ⏳，避免模糊「大概做了」

## 4. 美术资源规范

1. 迭代图 → `public/assets/characters/archive/` + 更新 `archive/README.md`
2. 定稿 → `core/{id}_default.png`
3. 同步 [`STYLE.md`](../art-bible/STYLE.md) 与画廊 manifest

## 5. AI 协作者

Cursor 会话须遵守 [`.cursor/rules/`](../.cursor/rules/) 与根目录 [`AGENTS.md`](../../AGENTS.md)。

**每次任务结束前自问：**

1. 我改动的行为，文档里是否还描述正确？
2. CHANGELOG Unreleased 是否已记录？
3. manifest 与 public 副本是否一致？
