<p align="center">
  <img src="assets/readme/hero.svg" width="100%" alt="PoTunes Desktop (破破) — 暗黑美学桌面与移动端音乐播放器" />
</p>

# 破破 · PoTunes Desktop

基于 **Vue 3 + TypeScript + Vite + Electron** 构建的暗黑美学跨端音乐播放器，提供 **macOS / Windows 桌面客户端**与**响应式移动端 Web 界面**，集成 PoTunes 精选曲库、网易云音乐账号联动、**GodLight 神光四层光学歌词舞台**以及 **macOS 系统菜单栏独立播控**。

---

## 界面一览

### 桌面端主界面

极简暗黑主舞台聚焦专辑卡片与精选刊号（`New Collections` / `New Finals` / `New Albums`），底部常驻播放条配备 **CometProgressBar** 无圆点高光尾迹进度条与动态取色音量条。

<p align="center">
  <img src="assets/readme/showcase-desktop.png" width="100%" alt="PoTunes Desktop 暗黑美学主界面与底部播放器实景截图" />
</p>

---

### 神光模式与动态歌词（GodLight Stage）

点击歌词页右上角 **神光** 切换开关，即可从双栏布局进入全屏单句聚焦舞台：自动提取当前专辑封面主色生成同色系柔焦融合背景，叠加斜向 Livehouse 光柱与呼吸浮尘微光，配合均匀字号活字排版、双语译文与底部自动隐去的极简控台。

<p align="center">
  <img src="assets/readme/godlight-demo.gif" width="88%" alt="PoTunes GodLight 神光模式动态歌词与彗星进度条演示" />
</p>

> [!NOTE]
> 若当前浏览环境限制动图渲染，或需要查看光学分层结构，请参考下方静态展示与架构图。

<details>
<summary>查看神光模式高清静帧与四层光学渲染结构图（SVG Fallback）</summary>
<br />
<p align="center">
  <img src="assets/readme/showcase-godlight.png" width="100%" alt="PoTunes 神光模式全屏歌词页高清截图" />
</p>
<p align="center">
  <img src="assets/readme/godlight-stage.svg" width="100%" alt="GodLight 四层光学渲染栈与 CometProgressBar 静态结构说明" />
</p>
</details>

---

### 移动端 Web 适配

Web 构建产物直接适配手机浏览器，保留完整暗黑曲库浏览、迷你播控栏、底部导航切换以及全屏移动端神光歌词舞台。

<p align="center">
  <img src="assets/readme/showcase-mobile.png" width="100%" alt="PoTunes 移动端 Web 首页与神光歌词页对比展示" />
</p>

---

## 核心特性

- **曲库与内容发现**：支持首页精选（`New Collections` / `New Finals` / `New Albums` / 电台）、热门趋势（`Trends`）、推荐与历史记录（`Suggestions` / `Favourites` / `History`）、艺人主页及全局搜索。
- **网易云音乐联动**：支持绑定网易云账号，直接在客户端与 Web 端浏览、播放每日推荐、私人歌单与专辑内容。
- **GodLight 神光舞台与动态排版**：集成 `ColorThief` 实时提取封面主色，构建四层光学合成舞台；支持双语 LRC 歌词解析、均匀字号活字入场动效及 **CometProgressBar** 渐变拖尾进度条。
- **移动端 Web 体验**：提供底部三栏导航、触控迷你播控栏、歌曲操作抽屉以及移动端专属单手神光切换控台。
- **原生桌面端能力**：基于 Electron 26 构建无边框沉浸窗口（支持 macOS `hiddenInset` 交通灯对齐），配备菜单栏（Tray）独立上一首 / 播放暂停 / 下一首图标、菜单栏实时滚动歌词、全局快捷键与自动更新机制。

---

## 架构概览

<p align="center">
  <img src="assets/readme/architecture.svg" width="100%" alt="PoTunes Desktop 渲染进程、Preload IPC 桥接与 Electron 主进程架构图" />
</p>

| 模块 | 技术选型 |
| --- | --- |
| 前端框架 | Vue 3 (`<script setup>`) · TypeScript · Vite 4 |
| 状态与路由 | Pinia · Vue Router 4 |
| 界面与视觉 | Tailwind CSS · Radix Vue · Headless UI · Lucide Icons · ColorThief |
| 桌面端运行时 | Electron 26 · `electron-builder` |

---

## 快速开始

### 1. 安装依赖

```bash
yarn install
```

### 2. 环境配置与运行模式

项目默认开启**离线 Mock 演示模式**（未配置 `VITE_API_BASE_URL` 或设置 `VITE_USE_MOCK=true` 时自动生效），内置本地合成示范音频、Cover Art 取色封面与双语 LRC 歌词，零后端即可直接体验完整界面与神光舞台。

如需连接你自己的后端服务，请复制模板文件创建本地环境配置（已被 `.gitignore` 忽略，不会被提交）：

```bash
cp .env.example .env.local
# 编辑 .env.local，填入 VITE_API_BASE_URL / VITE_WS_URL 并设置 VITE_USE_MOCK=false
```

### 3. 本地开发

```bash
# 启动 Electron 桌面端开发模式
yarn dev

# 仅启动 Web 端开发服务器
yarn dev:web
```

### 4. 构建与打包

```bash
# 构建 Web 端静态产物 (输出至 dist/)
yarn build:web

# 打包 macOS 安装包 (dmg / zip)
yarn build:electron

# 打包 Windows 安装包
yarn build:win

# 同时打包 macOS 与 Windows
yarn build:all
```

---

## 版本与许可

本项目基于 [MIT License](LICENSE) 开源（当前版本 `v2.2.1`）。
