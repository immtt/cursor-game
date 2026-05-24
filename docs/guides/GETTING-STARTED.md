# 快速开始

## 环境要求

- Node.js 18+
- npm 9+

## 安装与运行

```bash
cd "/Users/doriswu/cursor game"
npm install
npm run dev
```

浏览器打开终端显示的本地地址（通常 `http://localhost:5173`）。

## 构建

```bash
npm run build    # 输出到 dist/
npm run preview  # 预览生产构建
```

## 游戏入口流程

1. 阅读「引子」→ 点击「读毕 · 继续」
2. 输入名号（至少 2 字）→「启程」
3. 若有存档，可「续前缘」

## 开发工具

| 方式 | 作用 |
|------|------|
| `?dev` URL 参数 | 显示三魂 DEV 面板 |
| `preview/character-gallery.html` | 角色资料库预览 |
| `preview/map-gallery.html` | 地图资源预览 |

## 常见问题

**Q: 修改了 `src/data/*.json` 但游戏里没变化？**  
A: 确认 `public/assets/` 下对应文件已同步（或重新 build）。

**Q: 触控摇杆不显示？**  
A: 仅在触屏设备或窄屏下自动启用 `VirtualJoystick`。

## 下一步

- 贡献与文档规范：[`CONTRIBUTING.md`](CONTRIBUTING.md)
- 架构说明：[`../architecture/OVERVIEW.md`](../architecture/OVERVIEW.md)
