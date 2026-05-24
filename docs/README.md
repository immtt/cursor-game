# 十三站 · 文档中心

本仓库采用 [Diátaxis](https://diataxis.fr/) 文档策略：**按读者意图分类**，而非按文件树堆叠。

| 类型 | 目录 | 何时阅读 |
|------|------|----------|
| **教程** Tutorial | [`guides/GETTING-STARTED.md`](guides/GETTING-STARTED.md) | 第一次 clone / 运行项目 |
| **操作指南** How-to | [`guides/CONTRIBUTING.md`](guides/CONTRIBUTING.md) | 改代码、加站、加技能、更新美术 |
| **参考** Reference | [`architecture/`](architecture/) · [`art-bible/`](art-bible/) | 查字段、查模块、查出图规范 |
| **说明** Explanation | [`product/`](product/) | 理解世界观、玩法设计、技术选型 |

---

## 产品文档

| 文档 | 内容 |
|------|------|
| [PRD.md](product/PRD.md) | 产品愿景、目标用户、核心循环 |
| [GAMEPLAY.md](product/GAMEPLAY.md) | 三魂、十三站、战斗/审判、存档 |

## 技术文档

| 文档 | 内容 |
|------|------|
| [OVERVIEW.md](architecture/OVERVIEW.md) | 模块划分、场景流、依赖关系 |
| [DATA-MANIFESTS.md](architecture/DATA-MANIFESTS.md) | JSON 资料库字段与同步规则 |

## 美术文档

| 文档 | 内容 |
|------|------|
| [CHARACTERS.md](art-bible/CHARACTERS.md) | 十三站代表与核心角色 |
| [STYLE.md](art-bible/STYLE.md) | 炫彩画风、分辨率、命名与路径 |

---

## 变更同步地图（Living Docs）

代码变更时，**必须**同步更新对应文档与 [`CHANGELOG.md`](../CHANGELOG.md)。

| 变更类型 | 必更新文档 |
|----------|------------|
| 新增/修改站、事件、场景 | `product/GAMEPLAY.md` · `art-bible/CHARACTERS.md` · `src/data/stations-manifest.json` |
| 技能、遭遇战 | `product/GAMEPLAY.md` · `architecture/DATA-MANIFESTS.md` · `CHANGELOG.md` |
| 三魂/存档/StoryFlags | `product/GAMEPLAY.md` · `architecture/OVERVIEW.md` |
| 角色立绘、路径 | `art-bible/CHARACTERS.md` · `art-bible/STYLE.md` · `public/assets/characters/archive/README.md` |
| 技术栈、目录结构 | `architecture/OVERVIEW.md` · `guides/GETTING-STARTED.md` |
| 任意用户可见功能 | `CHANGELOG.md`（[Keep a Changelog](https://keepachangelog.com/) 格式） |

AI 与贡献者请同时阅读根目录 [`AGENTS.md`](../AGENTS.md) 与 [`.cursor/rules/`](../.cursor/rules/)。
