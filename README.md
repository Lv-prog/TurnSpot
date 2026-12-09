# TurnSpot · 启源社区

GitHub（Primer）配色风格的开源项目展示社区，基于 `turnspot原型预览.html` 原型，使用 **Vue 3 + TypeScript + Vite** 构建。

## 开发

```bash
npm install
npm run dev        # 本地开发
npm run build      # 类型检查 + 生产构建（输出到 dist/）
npm run preview    # 预览构建产物
```

## 功能

- 浅色 / 深色 / 跟随系统 三态主题（GitHub Primer 色板，首帧无闪烁，偏好本地保存）
- 中 / 英 / 日 三语界面切换
- 左侧 Label / Rank 双标签页；自定义标签（勾选显示、上下排序、恢复默认，本地保存）
- 日期区间筛选（默认今天 → 今天，快捷 Today / Last 7d / Last 30d）
- GitHub 风格命令面板搜索：`/` 或 `⌘K` / `Ctrl+K` 打开，支持
  `tag:AI`、`author:@lin`、`lang:rust`、`stars:>500`、`stars:<100` 与全文关键词，结果高亮
- Rank 榜单：Selected / Week / Month / Year / Total，周 / 月 / 年榜显示新增 Star
- Star 交互（本地保存）、卡片进场 / 排序 / 离场动效，遵循 `prefers-reduced-motion`

## 目录

```
src/
  App.vue                 页面状态、筛选与排序
  i18n.ts                 多语言文案
  components/             Header、侧栏、日期栏、卡片、封面、搜索弹窗、图标
  composables/            主题、标签偏好、下拉菜单
  data/                   演示数据（projects.ts / tags.ts）
  utils/                  搜索语法解析、日期、本地存储
  styles/main.css         Primer 色板与全部样式
```

`src/data/projects.ts` 为演示数据，接入后端时替换为接口请求即可。

## 第三方素材

- 平台标签中的 Apple、Android、Windows、Linux、WeChat 标志取自 [Simple Icons](https://simpleicons.org)（CC0），商标归各自所有者。
- Android 机器人由 Google 创作并共享，依据 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 许可使用。
