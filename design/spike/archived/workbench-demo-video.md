# Spike: Mars Workbench 的 demo 视频——放进 section 的方式

**Status: decided** · 2026-12-02（提出 2026-11-29）· 回答 #10 里的「What the demo is」。

Mockup：`design/mockup/mockup-workbench-demo.html`（定档的 Workbench section 里，demo 格放五个 beat 的占位动画，两个版本、外框 A/B，带决策、注释、大纲三个 tab）。

> 语言约定：叙述用中文；产品名、区块名和代码标识保留英文（Mars Workbench、board、empty state、PWA、beat）。**beat** 是分镜里的一段；**desktop / mobile** 是视频的两个版本。

## Trigger · 起因

#10 的开放问题之一是 Workbench section 的 demo 放什么。Owner 定了：放一个嵌在 section 里的视频，模拟他真实使用 Mars Workbench 的过程，重点是和 Claude 通过 MCP 定 plan 的那一段。

## 已经定了的

- **形式**：一个视频，嵌在 Workbench section 的 demo 位置。
- **内容**：owner 打开空的 board，在 Claude app 里通过 MCP 定 plan，回到 board 看到 plan，再日常使用。Claude 那段是 owner 和 Claude 的真实对话，翻成英文、去掉个人信息和等待时间后重做成动画。
- **两个版本，跟着 demo 框走**：section 的外壳在 `design/mockup/mockup-workbench-cards.html` 定档（#36 在做），它给 demo 的框桌面是 16:10、手机是 4:5。视频照这个形状做：desktop 版是电脑 + 手机并排（16:10），放在 900px 及以上；mobile 版只有手机（4:5），放在 900px 以下。900px 是站点的 sheet 断点，demo 框在这里换形状（定档时改判，原来写的 700px 站点里没有）。最早的 wide 16:9、desktop-only 16:10、mobile-only 9:16 三个版本不做了：9:16 在手机上几乎占满一屏，而站点的版面只有一个断点，desktop-only 没有地方放。
- **什么时候播**：进入视野之前只加载、显示 poster；视频一半进入视野才从头播，滑走就暂停、不在后台播，滑回来接着播；只播一次，播完出现 Replay 按钮，点了从头再播。开了减少动效时不自动播放，显示 poster 和 Play 按钮，点一下才播。
- **字的大小**：纸改成占窗口 2/3 之后，框在页面上是 741×463（1280 宽）和 358×448（手机），设备完整入画时对话的字约 5–7px。desktop 版在定 plan 时推近成左右分屏，左电脑右手机，字约 10–15px；mobile 版 render 出来再看（都在 mars-video 的 Q12）。
- **纸的宽度**：桌面上中间的纸占窗口的 2/3（最窄 560px），两边的桌面平分剩下的 1/3。这份 mockup 已经按它画，站点的 `sheet-column`（`src/app/globals.css`）也已经在 #38 改成这个宽度。
- **视频在哪里做**：独立的私有仓库 `Marsuu1994/mars-video`（Q1 改判，见下）。视频里放什么（分镜、时间线、分屏推近）、Remotion 合成、录制流程、录制前提和视频本身的开放问题都在那边的 `docs/plan.md`。本仓库只接收 render 好的两个 MP4，放进 `public/`（AGENTS.md › Page structure：`public/` 放 recordings）。
- **为什么拆出去**：原始录屏用真实数据录，没去隐私的中文对话也要放在项目里，而本仓库是公开的（mockup 靠 raw.githack 免登录预览）；录屏的体积也不该进网站的 git 历史和部署。视频的依赖、render 和网站没有交集，在本仓库里还要让 `tsconfig.json`、ESLint、knip 专门跳过它。

## 嵌进 section

1. **两个 MP4 文件（已定，Q9）**：`<video muted playsinline preload>`，不写 `autoplay` 和 `loop`，按 900px 断点选文件，poster 用 beat 4 落定的一帧。一个 `IntersectionObserver` 看视频有没有一半在视野里，在就 `play()`，不在就 `pause()`；`ended` 之后显示 Replay 按钮。iOS 上静音、行内的视频可以由脚本播放。
2. **Remotion Player 实时播放**：动画部分是真实 DOM，任意尺寸都清楚；但网站要依赖 mars-video 的组件，多一个 JS bundle，而且 Remotion 的 license 页面把嵌入 Player 归在付费的 Automators 类别，个人主页算不算没写清楚。拆仓库之后这条路更绕。

两个 MP4 放进 `public/` 之前要看体积：46 秒、1920 宽的 H.264 大约几 MB 一个，Vercel 的部署能接受；更大的话考虑压码率或者用 Vercel Blob。

## Decision

2026-12-02 owner 定档 mockup（`reviews/pr-021.md` Round 24）。网站这边定下的：

- **嵌入**：两个 MP4（Q9），放在 `public/`，按 900px 断点选版本：900px 及以上 desktop 版（16:10），以下 mobile 版（4:5）。
- **什么时候播**：进入视野之前显示 poster（beat 4 落定的一帧）；一半进入视野从头播，滑走暂停、滑回来接着播；只播一次，播完出现 Replay。
- **减少动效**：不自动播放，显示 poster 和 Play 按钮。
- **Caption**（Q8）：「*Product demo with real data, the Claude chat is translated into English and trimmed for speed」，一行。
- **流程**：先一个 PR 写 spec（`design/specs/product-section.md`），再一个 PR 实现；不另开 issue。

视频本身的问题在 mars-video 的 `docs/plan.md`。

## Open questions

网站这边的问题都定了；其余的问题跟着视频去了 mars-video。

1. ~~文件夹叫 `video/` 可以吗？~~ **改判**：视频项目放进独立的私有仓库 `mars-video`，不在本仓库（理由见「已经定了的」）。
2. ~~合成用 Remotion 还是剪辑软件？~~ **已定**：Remotion。之后的讨论在 mars-video。
3. ~~Beat 3 重做成动画还是录屏改字？~~ **已定**：重做成动画。之后的讨论在 mars-video。
4. Beat 5 做哪些操作：**移到 mars-video**（`docs/plan.md` Q4）。
5. ~~录制用 demo 账号还是真实数据？~~ **已定**：真实数据。之后的讨论在 mars-video。
6. 每个 beat 多长、总长多少：**移到 mars-video**（Q6）。
7. 电脑外框和背景：**移到 mars-video**（Q7）；mockup 里的 A/B 并排还留着给 owner 看。
8. ~~视频下面那行说明的文案？~~ **已定**：一行，前面加星号：「*Product demo with real data, the Claude chat is translated into English and trimmed for speed」。
9. ~~嵌入用两个 MP4 还是 Remotion Player？~~ **已定**：两个 MP4。
10. render 在哪里跑：**移到 mars-video**（Q10）。
- ~~desktop-only 版放在哪个宽度？~~ **没有了**：只做两个版本，跟着 demo 框的形状。
- ~~开了减少动效怎么办？~~ **已定**：不自动播放，显示 poster 和 Play 按钮，点一下才播。
