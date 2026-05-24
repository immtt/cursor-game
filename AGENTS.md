# AGENTS.md — AI 协作指引

本文件供 Cursor Agent 与人类协作者阅读。目标：**代码与文档始终同步**。

## 项目简介

**十三站** — Vite + TypeScript + Phaser 4 叙事游戏。文档中心：[`docs/README.md`](docs/README.md)。

## 必须遵守

1. **先读文档再改代码**：涉及玩法 → `docs/product/`；涉及数据 → `docs/architecture/DATA-MANIFESTS.md`；涉及美术 → `docs/art-bible/`
2. **变更后更新文档**：按 [`docs/README.md`](docs/README.md) 中的「变更同步地图」更新对应文件
3. **更新 CHANGELOG**：用户可见改动写入 [`CHANGELOG.md`](CHANGELOG.md) 的 `[Unreleased]` 段
4. **最小 scope**：不重构无关代码；不创建用户未要求的 markdown（例外：文档体系本身）
5. **数据驱动**：新站/技能/遭遇优先改 JSON manifest + Registry，而非场景内常量

## 目录速查

| 路径 | 用途 |
|------|------|
| `src/game/StoryDirector.ts` | 存档、flags、战后结算 |
| `src/game/SanHun.ts` | 三魂数值 |
| `src/data/*.json` | 资料库源文件 |
| `src/game/combat/` | 回合战斗引擎 |
| `src/scenes/` | Phaser 场景 |
| `preview/` | 资料库 HTML 预览 |
| `docs/` | 全部人类文档 |

## 完成任务前检查清单

```
[ ] npm run build 通过（若改了 TS）
[ ] manifest 变更已反映到 public/assets（如需要）
[ ] docs/ 相关页已更新
[ ] CHANGELOG [Unreleased] 已更新
[ ] art-bible / archive README（若改了立绘）
```

## 提交

仅当用户明确要求时执行 `git commit` / `git push`。提交信息遵循 [`docs/guides/CONTRIBUTING.md`](docs/guides/CONTRIBUTING.md)。

## 远程仓库

`git@github.com:immtt/cursor-game.git`
