# Spike: Mars Workbench 的 demo 视频——分镜、三种宽度、Remotion 合成

**Status: awaiting owner review** · 2026-11-29 · 回答 #10 里的「What the demo is」。

Mockup：`design/mockup/mockup-workbench-demo.html`（五个 beat 的占位动画、三种宽度、外框 A/B，带决策、注释、大纲三个 tab）。

> 语言约定：叙述用中文；产品名、区块名和代码标识保留英文（Mars Workbench、board、empty state、PWA、beat、`<Composition>`、`router.refresh()`），和 issue、代码一一对应。**beat** 是分镜里的一段；**wide / desktop-only / mobile-only** 是视频的三种输出宽度。

## Trigger · 起因

#10 的开放问题之一是 Workbench section 的 demo 放什么。Owner 定了：放一个嵌在 section 里的视频，模拟他真实使用 Mars Workbench 的过程，重点是和 Claude 通过 MCP 定 plan 的那一段；视频的制作代码放进本仓库根目录的一个新文件夹。

## 已经定了的

- **形式**：一个视频，嵌在 Workbench section 的 demo 位置。
- **没有 Plan with Claude 按钮**：之前设计过的按钮去掉。流程就是 owner 平常的用法：打开 board 看到是空的，自己打开 Claude app 定 plan，再回到 board。
- **只录一版对话**：Claude 那段两个宽度显示同一段对话。
- **真实，但经过后期**：app 的画面是真实截屏或录屏；Claude 那段用 owner 和 Claude 的真实对话（中文），翻成英文、去掉隐私信息后重做成动画。视频下面一行小字说明这一点，文案由 owner 写。
- **三种宽度**：wide（desktop + mobile 并排）、desktop-only、mobile-only，对应 portfolio 的三种 viewport。
- **画面**：一台模拟的电脑和一台手机（各有外框），背景模糊；外框里是 app 的真实画面。
- **两端 sync**：desktop 和 mobile 的动作可以不同，但每个 beat 开始和结束的时间点必须对齐。
- **放哪里**：本仓库根目录的 `video/`（Q1 已定）。
- **合成**：方案 A，Remotion（Q2 已定）。

## 分镜（owner 定）

| Beat | Desktop | Mobile | 素材 |
| --- | --- | --- | --- |
| 1 打开 app | 打开浏览器进 board | 点 PWA 图标进 app | 真实 empty state |
| 2 切到 Claude | 切到 Claude desktop app | 从下往上滑回主页，点开 Claude | 转场动画 |
| 3 定 plan | 和 Claude 走 plan 流程，直到 Claude 建好 plan | 同一段对话，手机布局 | owner 的 desktop 录屏 → 重做成动画；录屏到之前用模拟对话占位 |
| 4 回到 Workbench | 切回 Chrome | 回主页点开 PWA（和 beat 2 对称） | 转场动画 + 真实 board，新 plan 已经在上面 |
| 5 日常使用 | 日常操作 | 同样的操作 | 真实录屏，两端动作一样 |

## 方案

### A. 用 Remotion 合成（已定，Q2）

Remotion 是用 React 写视频的框架：每一帧是一个 React 组件按当前帧号（`useCurrentFrame()`）画出的画面，`<Sequence>` 排时间线，`remotion render` 用 headless Chrome 截帧、ffmpeg 编码成 MP4。

- **好处**：和站点同一套 stack；三种宽度是三个 `<Composition>`，共用同一条时间线和同一套组件，时间天然一致；改文字、时长只改代码重新 render。
- **坏处**：多一套依赖（只在 `video/` 里）；render 要 headless Chrome。机器上没有的话，第一次 render 会下载 Remotion 自己的 Chrome Headless Shell；cloud session 的容器里已经有一个，用 `--browser-executable` 指过去就不用下载。
- **授权**：Remotion 的 license 页面写明个人和 3 人以内的团队免费，商用也可以，功能没有差别。

### B. 剪辑软件（DaVinci Resolve 之类）

- **好处**：不写代码，所见即所得。
- **坏处**：三种宽度要剪三次或靠嵌套 timeline 维持同步；聊天动画要手做关键帧；改一处要在三份里都改。

### 两端怎么 sync（方案 A）

- 时间线按 beat 切开，每个 beat 有固定的起止帧（30 fps），desktop 和 mobile 共用这些边界。
- 动画按 beat 的长度做；真实录屏用 `<OffthreadVideo>` 的 `playbackRate` 或裁剪塞进 beat 的长度，所以每个 beat 的开头结尾两端一定对齐。
- 要对齐的关键时刻（比如「落到 Claude 界面」）放在 beat 的边界上。

### Beat 3：Claude 那段

**已定（Q3）：重做成动画，但和真实交互几乎没有区别。** 界面照着 Claude app 真实的样子画，文字逐句用真实对话翻成的英文；和真实相比只去掉两样东西：个人信息和等待时间。

- **流程**：owner 给 desktop 录屏 → 整理成对话文字 → 翻成英文（owner 自己说的几轮由 owner 过目）→ 去掉个人信息 → React 组件按 Claude app 的样子画出 desktop 和 mobile 两种布局，消息按真实的顺序和节奏出现，思考和 tool 调用的等待剪掉或快进。
- **为什么不直接用录屏**：视频里要把中文换成英文、遮掉个人信息，在录屏上很难做干净，手机布局也没有素材。

### Beat 5：两端做同样的操作

1. **Playwright 脚本**：同一个脚本在两个 viewport 各跑一次并录视频，动作天然一致，可以重复跑。缺点是 Playwright 自带录屏码率偏低，可能要改成逐帧截图。
2. **手动各录一次**：更像真实使用，但要靠后期按关键动作打 marker、变速对齐。

### 嵌进 section

1. **三个 MP4 文件（推荐）**：`<video autoplay muted loop playsinline>`，按 viewport 选文件，poster 用 beat 4 的一帧。最简单，iOS 也能自动播放。文件放 `public/`（AGENTS.md › Page structure：`public/` 放 recordings）。
2. **Remotion Player 实时播放**：动画部分是真实 DOM，任意尺寸都清楚；但多一个 JS bundle，而且 license 页面把嵌入 Player 归在付费的 Automators 类别，个人主页算不算没写清楚。

## 实现计划（方案 A）

- **`video/`**：独立的 npm 项目，自己的 `package.json` 和 lockfile，依赖 `remotion`、`@remotion/cli`、`react`、`react-dom`、`typescript`。
  - `src/Root.tsx`：三个 `<Composition>`（wide 1920×1080、desktop-only 1920×1200、mobile-only 1080×1920）。
  - `src/timeline.ts`：beat 表（名字和帧数），所有组件从这里读起止帧。
  - `src/devices/`：电脑和手机外框。
  - `src/screens/`：两台设备各自的屏幕随时间显示什么，以及光标和手指。
  - `src/board/`、`src/chat/`：Mars Workbench 的 board 和 Claude app 的占位；beat 3 先放模拟对话（`src/chat/transcript.ts`）。
  - `src/fonts.ts`：站点的字体（Geist、Geist Mono）从 `node_modules` 里的文件加载，哪台机器 render 都一样。
  - `public/recordings/`：owner 的录屏。
  - scripts：`studio`（本地预览）、`render:wide` / `render:desktop` / `render:mobile`、`typecheck`。
- **根目录**：`tsconfig.json` 的 `exclude`、`eslint.config.mjs` 的 `globalIgnores`、`knip.jsonc` 的 `ignore` 都加上 `video/**`，站点的 CI 不碰它；`video/` 用自己的 `typecheck`。
- **产出**：render 出的三个 MP4 放进 `public/`，嵌入走 #10 之后的 spec 和 implement。
- **顺序**：本 spike 定了之后，第一个 PR 搭 `video/` 和时间线，beat 3 用模拟对话；拿到录屏之后第二个 PR 换成真实内容。

## 不在本仓库的改动

- **Mars Workbench 回到页面时重新 load board**：从 Claude 建好 plan 回来，board 现在不会自动刷新（`mars-workbench` 里没有 `visibilitychange` 或 `router.refresh()`）。提议：board 页面重新可见、并且离开超过一段时间时调用 `router.refresh()`，加 throttle。iOS PWA 从后台回来会不会触发 `visibilitychange` 要在真机上试。这是 `mars-workbench` 的 feature，在那边单独写 design。
- **录制前提**：录制那天 `mars-workbench` 的 Supabase 项目必须是开着的（登录、MCP 授权、board 数据都走 Supabase），而 Supabase 的免费项目闲置一段时间会被自动暂停。

## Open questions

开始录制之前要定的是 Q3、Q4、Q5，它们决定录什么、怎么录、画面里出现什么数据；其余几个不影响录制，可以录完再定。Q1、Q2、Q3、Q5 已定，Q4 录的时候定。

1. ~~文件夹叫 `video/` 可以吗？~~ **已定**：`video/`。
2. ~~合成用方案 A（Remotion）还是 B（剪辑软件）？~~ **已定**：方案 A，Remotion。
3. ~~Beat 3 重做成风格化动画，还是真实录屏再改字？~~ **已定**：重做成动画，界面和文字跟真实交互几乎一样，只去掉个人信息和等待时间（见 Beat 3）。
4. Beat 5 做哪些操作，用 Playwright 脚本还是手动各录一次？**Owner 录的时候再定。**
5. ~~录制用 demo 账号还是真实数据？~~ **已定**：用真实数据录。board 和对话里的个人信息在后期去掉。
6. 每个 beat 大概多长，总长目标多少？
7. 电脑画成 Mac 还是中性的外框？背景用什么图来模糊？
8. 视频下面那行说明的文案（owner 写）。
9. 嵌入用三个 MP4 还是 Remotion Player？
10. render 在哪里跑：cloud session 里，还是 owner 的电脑上？cloud session 的容器里已经有 headless Chrome，PR #33 的脚手架用 `--browser-executable` 指过去试过：截帧和编码 MP4 都正常，一个版本（46 秒）两三分钟。
