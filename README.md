# 下一班 · Redmi Watch 6

[Lantai-Shuttle](https://github.com/CharlyWYF/Lantai-Shuttle) 班车时刻的手表移植版。Xiaomi Vela 快应用，只做一件事：选出发点 → 看下一班。

<p align="center">
  <img src="docs/screens/home.png" width="240" alt="从哪里出发">
  <img src="docs/screens/next.png" width="240" alt="下一班">
  <img src="docs/screens/list.png" width="240" alt="班次列表">
</p>

规格见 [SPEC.md](SPEC.md)，设计稿见 [docs/mock.png](docs/mock.png)（含早高峰循环、末班等状态）。

## 目录

```
SPEC.md              规格（页面 / 状态 / 数据规则 / 验收清单）
docs/screens/        真机截图（选站 / 下一班 / 班次列表）
docs/mock.png        432×514 设计稿
docs/icon.png        应用图标
quickapp/            Vela 工程
  src/manifest.json  com.charlyw.lantai，designWidth 432
  src/common/        schedule.js（班次逻辑 + 2026/2027 日历）、mode.js（模式存储）
  src/pages/index    选站页
  src/pages/station  站点班次页
  tests/             node 单测（20 条）
```

## 构建

```bash
cd quickapp
npm install
npx aiot build
```

产物：`quickapp/dist/com.charlyw.lantai.debug.<version>.rpk`

> 若 `aiot-toolkit` 报无权写 `~/.vela/`，把 `HOME` 指到可写目录即可（例如 `HOME=$PWD/../.home npx aiot build`）。`npm install` 报 `EPERM ~/.npm/_cacache` 时加 `NPM_CONFIG_CACHE=<repo>/.npm-cache`。

## 测试

```bash
cd quickapp
node --test tests/*.test.mjs
```

## 安装

1. 手机与手表配对，打开小米运动健康 → 我的 → 关于 → Debug → 第三方应用
2. “Click to input package name” 随便输一个字符
3. 选择 Install third app → 选 `dist/*.rpk`

安卓走官方 Debug 通道；iPhone 装不了第三方 rpk，需要 AstroBox 之类的工具。也可以直接下载 [Releases](https://github.com/CharlyWYF/Lantai-Shuttle-Watch/releases) 里的 rpk。

## 状态

- [x] 工程骨架、构建通过
- [x] 班次逻辑移植 + 2026 / 2027 日历 + 20 条单测
- [x] 页面状态机（normal / imminent / cycle / cycleWait / ended / noTimetable）
- [x] 正文顶部三选一 Toggle（自动 / 工作日 / 节假日），选择持久化
- [x] 整页滚动、表冠滚动、右滑返回、页面转场
- [x] 分钟级刷新、跨零点
- [ ] 真机细节：圆角处文字安全区、长路线折行、`〈` 字形
