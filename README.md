# 兰台下一班 · Redmi Watch 6 手表版

[Lantai-Shuttle](https://github.com/CharlyWYF/Lantai-Shuttle) 班车时刻的手表移植版（应用名「下一班」）。Xiaomi Vela 快应用，只做一件事：选出发点 → 看下一班。

规格见 [SPEC.md](SPEC.md)，视觉稿见 [docs/mock.png](docs/mock.png)（选站 / 正常态 / 早高峰 / 时刻表）。

## 目录

```
SPEC.md              规格（页面 / 状态 / 数据规则 / 验收清单）
docs/mock.png        432×514 视觉稿
quickapp/            Vela 工程
  src/manifest.json  com.charlyw.lantai，designWidth 432
  src/common/        schedule.js（班次逻辑 + 2026/2027 日历）、mode.js（模式存储）
  src/pages/index    选站页
  src/pages/station  站点班次页
  src/pages/mode     时刻表选择页（自动 / 工作日 / 节假日）
  tests/             node 单测（20 条）
ref/                 网页版源码副本（逻辑对照，不参与构建）
```

## 构建

```bash
cd quickapp
npm install
HOME=/Users/charlyw/Codes/Watch/.home npx aiot build
```

产物：`quickapp/dist/com.charlyw.lantai.debug.<version>.rpk`

> `HOME` 重定向说明：`aiot-toolkit` 启动时会往 `~/.vela/` 写模拟器配置，当前环境只允许写工作目录，所以把 `HOME` 指到仓库内的 `.home`。正常桌面环境直接 `npx aiot build`。`npm install` 若报 `EPERM ~/.npm/_cacache`，加 `NPM_CONFIG_CACHE=<repo>/.npm-cache`。

## 测试

```bash
cd quickapp
node --test tests/*.test.mjs
```

## 装到手表

1. 手机与手表配对，打开小米运动健康 → 我的 → 关于 → Debug → 第三方应用
2. “Click to input package name” 随便输一个字符
3. 选择 Install third app → 选 `dist/*.rpk`

安卓可用官方 Debug 通道；iPhone 装不了第三方 rpk，需要 AstroBox 之类的工具。

## 状态

- [x] 工程骨架、构建通过
- [x] 班次逻辑移植 + 2026 / 2027 日历 + 20 条单测
- [x] 页面状态机（normal / imminent / cycle / cycleWait / ended / noTimetable）
- [x] 左滑进入时刻表页，模式持久化
- [x] 分钟级刷新、跨零点
- [ ] 真机验证：左滑是否被系统拦截、`〈` 字形、`station` 传参、卡片高度与长路线换行
