# 十三站 · 视觉规范（炫彩大制作）

## 法律与原创

- 所有角色、场景为**本项目原创人设**，仅参考仙侠/玄幻动画的**光影与材质氛围**。
- **禁止**复刻《仙逆》《完美世界》或任何既有作品中的具体角色、服装纹样、标志性道具与分镜构图。
- 生成图不得带文字水印、Logo、二维码。

## 画风目标

| 维度 | 要求 |
|------|------|
| 色调 | 高饱和炫彩：暖金 rim light + 冷青/紫环境光 |
| 质感 | 3D 国漫渲染感（donghua cinematic），服饰与金属细节清晰 |
| 构图 | 立绘半身至膝上，面向右前方 3/4，留出对话框左侧空间 |
| UI | Steam 叙事游戏级：玻璃拟态、渐变描边（Phase 1 全面接入） |

## 立绘规格

| 项 | 规格 |
|----|------|
| 分辨率 | 推荐 `768×1024` 或 `1024×1280` |
| 格式 | PNG（透明底）优先；SVG 用于占位/矢量迭代 |
| 命名 | `{id}_default.png` / `.svg` |
| 路径 | `public/assets/characters/core/`（核心）· `stations/`（站代表） |
| 留档 | 迭代版本 → `archive/{id}_vN_YYYY-MM-DD.png`，并在 [`archive/README.md`](../../public/assets/characters/archive/README.md) 登记 |

## 当前定稿

| 角色 | 文件 | 备注 |
|------|------|------|
| 孟婆 | `core/meng_po_default.png` | 同 `archive/meng_po_v7_2026-05-22.png` |
| 玩家将军 | `core/player_default.png` | 同 `archive/player_v1_2026-05-24.png`，中年战痕、披甲残红 |

## 预览与验收

- 角色画廊：`preview/character-gallery.html`（`npm run dev` 后访问）
- 状态追踪：`public/assets/gallery-status.json`

## 变更流程

1. 新图放入 `archive/` 并更新 `archive/README.md`
2. 定稿后复制为 `core/{id}_default.png`
3. 更新 [`CHARACTERS.md`](CHARACTERS.md) 与 [`CHANGELOG.md`](../../CHANGELOG.md)
