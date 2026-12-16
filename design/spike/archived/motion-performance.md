# Spike: 动图回到 60 fps，以及 drawing 和 fireworks 的性能方案

**Status: decided** · 2026-12-15（owner 在 PR #126 第 3–6 轮回答，`reviews/pr-126.md`）· Issue #129（drawing 交给 compositor）、#127（fireworks 进 Web Worker）、#128（展示类对象只测行为和性能）· 已实现：#131（#128）、#132（#127）、#130 和 #133（#129），实现后的测量见「实施之后」· 起因：PR #119 把两张 moving drawing 降到 30 fps 之后，owner 觉得有点卡，想在保持 60 fps 顺滑的前提下找别的优化手段，并 research 主流方案（package、WebGL 等），fireworks 一起看。

> 语言约定：叙述用中文；代码标识、浏览器机制和库名保留英文，第一次出现的都在下面的「术语」里解释。

## 术语

**这份 spike 说的东西**

- **Moving drawing**：站上会动的两张图，Mars Workbench 的 Engineering 卡里的 **Spec-Bound Autonomy**，和 Projects 里的 **Idea Library**。下面的表格直接用这两个名字。
- **Fireworks**：页面背景里的铅笔烟花。
- **Halo**：drawing 里每条实线外面那圈金色的光，用 CSS 的 `filter: drop-shadow()` 画两层模糊阴影（代码里是 `line-glow`）。
- **`DrawingPlayer`**：包在 moving drawing 外面、负责播放和暂停它的组件。

**动画和渲染**

- **fps**（frames per second）：每秒画多少帧。60 fps 是常见屏幕的刷新率，看起来顺；30 fps 是每两次刷新才画一次。
- **SMIL**（Synchronized Multimedia Integration Language）：SVG 自带的动画写法，动画直接写成 SVG 里的标签，挂在要动的形状下面，不需要 JS：
  - `<animate>` 改一个属性，比如 `opacity` 从 0 到 1；
  - `<animateTransform>` 做移动、旋转、缩放；
  - `<animateMotion>` 让一个形状沿着一条路径走。

  两张 moving drawing 的动画全用 SMIL 写。整张 SVG 有一个共用的时钟，可以整体暂停（`pauseAnimations()`），或跳到某一秒（`setCurrentTime()`），`DrawingPlayer` 就是靠这两个方法控制播放。SMIL 的每个值都在主线程上算，算完要重新 paint，浏览器不能把它交给 compositor。
- **WAAPI**（Web Animations API）：浏览器内置的、用 JS 写动画的接口，不需要装库。写法是 `element.animate(关键帧, {duration, iterations})`，和 CSS 的 `@keyframes` 动画底层是同一套机制。它可以暂停（`pause()`）、跳到某一刻（`currentTime`），也可以查询（`getAnimations()`）。和 SMIL 的关键区别是：只改 `opacity` 或 `transform` 的 WAAPI 动画，浏览器可以整个交给 compositor 跑，主线程每帧不用做事。但同一个元素上只要还有 SMIL，就交不出去。
- **rAF**（`requestAnimationFrame`）：浏览器每次刷新屏幕前调用一次的回调，用来驱动逐帧的动画。
- **主线程**：浏览器里跑页面 JS、算样式、排版和 paint 的那条线程。它忙的时候，滚动、点击和动画都会卡。
- **Paint**：主线程把页面要画什么记成一串绘制命令。
- **图层（layer）和图层更新**：浏览器把页面分成几层分别画，再叠起来。每次 paint 之后，主线程要把图层重新整理一遍再交出去；trace 里叫 `PaintArtifactCompositor::Update` 和 `Layerize`。
- **Raster**：把绘制命令变成像素，在另外的线程上做，不占主线程。
- **Compositor（合成线程）**：把各个图层的像素叠成最终画面的线程。只改 `transform` 或 `opacity` 的动画可以整个交给它，不经过主线程。
- **Commit**：主线程每帧把这一帧的结果交给 compositor 的那一步。
- **Canvas 2D、OffscreenCanvas、Web Worker**：Canvas 2D 是 fireworks 用的画布 API；Web Worker 是主线程之外的后台 JS 线程；OffscreenCanvas 让 canvas 可以在 worker 里画。
- **Sprite**：把画好的一个形状存成一张小图，之后每帧直接贴这张图，不再一笔一笔重画。
- **`contain: strict`、`will-change: transform`**：两个 CSS 属性，告诉浏览器这个元素里面的变化不影响外面、它要单独成一层，让浏览器少做一些全页的工作。

**测量**

- **CPU 降速 4 倍**：Chrome 开发者工具里的 CPU throttling，把主线程放慢 4 倍，用来模拟中端笔记本或手机。
- **主线程 ms/s**：主线程每 1 秒里有多少毫秒在忙（Chrome 的 `TaskDuration`），1000 就是满。这是下面表格里的主要数字，越低越好。
- **整个浏览器的 CPU**：浏览器所有进程每秒用了多少毫秒 CPU，把 raster 和 compositor 线程也算进去，可以超过 1000。表格里写在括号中。
- **DPR**（device pixel ratio）：一个 CSS 像素对应几个屏幕像素。手机和 Mac 的屏幕通常是 2，画布的像素数是 DPR 的平方倍。
- **Trace 和 self time**：trace 是 Chrome 记下的每一项工作的耗时，self time 是某一项自己花的时间，不算它调用的其他项。
- **Headless Chromium**：没有窗口的 Chrome，跑在 cloud container 里；这台机器没有 GPU。
- **批次**：同一批里的场景连着跑，可以互相比较；不同批次之间数字会漂。

## Decision

Owner 在 PR #126 里的话：

> draweing可以先否决d1，d8，必须要做成60fps。我还在想现在我感觉卡是不是烟花 + svg动图俩加在一起搞的，是不是可以烟花用webwork来，剩下的就是svg的东西了？

> 这个测试值得吗？其实我觉得没什么必要每个细节都测试，尤其是image，我看一遍没什么问题就好了，主要是performance，还有那种比如unfocus就停下这种？

> 没问题那就定档用compositor做，然后烟花web worker这个你开个issue。然后我想干脆趁这个机会统一一下我的drawing和demo这种能动的不能动的展示的object，全部不需要对内容进行测试，只测试行为和performance。
> spike可以定档了。

Owner 在 session 里对最后四个问题的选择：过渡期「不做过渡」；规则范围「所有图、demo 和动效」；规则改动「单独开 harness issue」；D6 的 issue「现在开」。

| # | 决定 |
| --- | --- |
| 1 | **Drawing 必须 60 fps。** D1（保持 30 fps）和 D8（视频或 GIF）否决。 |
| 2 | **Drawing 走 D6：会动的部分交给 compositor。** 每个会动的部分离开图的 SVG，变成叠在图上的 HTML 元素，里面包一张只画它自己的小 SVG，只用 WAAPI 动 `transform` 和 `opacity`；静止的部分、颜色、主题、文字和 halo 不变；`DrawingPlayer` 直接控制这些动画，不再跑 rAF loop。D7（dotLottie）不做。 |
| 3 | **不做过渡。** D6 做完之前，两张图保持 30 fps；D2、D3、D4 和 D5 都不做。 |
| 4 | **D6 先出 mockup**（#129）：手写字和搜索字的出现、纸折飞机、harness 虚线框的流动，这三处在任何浏览器里都不能交给 compositor，要换一种画法，由 owner 在 mockup 上决定。然后写 spec、实现。 |
| 5 | **Fireworks 走 F4：整个搬进 Web Worker**（#127）。F1（先在真机上量）和 F2（降低手机 canvas 的分辨率）作为 #127 的待定问题；F3、F5 不做。 |
| 6 | **展示类对象只测行为和性能，不测内容**（#128，`harness`）：所有图（静止的和会动的）、demo 视频，以及页面上的动效（背景 fireworks、About 的彩虹和灰雾）。行为指什么时候播、停、接着播，循环，reduced motion，换主题，读者操作时它做什么；性能用 CI 上能稳定跑的检查守，比如动画只用 compositor 能接手的属性、帧率，不直接量主线程的毫秒数。内容（部件、位置、颜色、文字、像素、每一帧）不再有 spec item 和测试，由 owner 在 preview 上看。这一条在 #129 实现之前落地。 |

## 实施之后

三件事都合并之后（2026-12-15，main 在 `6c95e65`），用同一套方法把「改之前」（spike 合并时的 main，`042674d`：drawing 用 SMIL 每秒推 30 帧，fireworks 画在主线程上）和「改之后」各自 build 出来，在同一批里对比。CPU 降速 4 倍，每个场景 3 次取中位数，每次 8 秒。

### 主线程和整个浏览器的 CPU

主线程 ms/s，括号里是整个浏览器的 CPU。页面什么都不动、也没有 fireworks 时，两个版本的主线程都是 1，整个浏览器都是 850 左右。

| 场景 | 改之前 | 改之后 |
| --- | --- | --- |
| Spec-Bound Autonomy 桌面，只有 drawing | 368（1162） | **2**（925） |
| Spec-Bound Autonomy 手机，只有 drawing | 444（1100） | **3**（915） |
| Idea Library 桌面，只有 drawing | 559（1445） | **9**（959） |
| Idea Library 手机，只有 drawing | 494（1154） | **8**（925） |
| Spec-Bound Autonomy 桌面，drawing + fireworks | 622（1632） | **34**（1451） |
| Spec-Bound Autonomy 手机，drawing + fireworks | 979（1405） | **264**（1296） |
| Idea Library 桌面，drawing + fireworks | 669（1827） | **41**（1474） |
| Idea Library 手机，drawing + fireworks | 989（1410） | **258**（1324） |

- **Drawing 几乎不再占主线程**：从 368–559 降到 2–9，而且现在跟着屏幕的刷新率播（这里是 60 fps），之前是 30 fps。trace 里两张图的动画没有一个报「不能交给 compositor」。
- **Fireworks 的主线程开销从 255–726 降到 5–10**（滚到 Contact、没有 drawing 的场景）。它们的 CPU 并没有消失，只是挪到了 worker 线程上，整个浏览器的 CPU 只少了一点。在有多个核的真机上，这正是想要的：主线程空出来给滚动、点击和页面本身。
- **整个浏览器的 CPU 也降了**：只有 drawing 时，从比空闲多 250–600 降到多 65–110。

### 帧率和掉帧

drawing 和 fireworks 一起跑时，页面每秒实际画几帧、每秒有几帧没赶上（超过 25 ms）。这组用页面里的 rAF 计数量，见下面的测量说明：

| 场景 | 改之前 | 改之后 |
| --- | --- | --- |
| Spec-Bound Autonomy 桌面 | 60 fps · 0.1 | 60 fps · 0 |
| Spec-Bound Autonomy 手机 | 45 fps · 15 | **60 fps · 0** |
| Idea Library 桌面 | 57 fps · 3.4 | 60 fps · 0 |
| Idea Library 手机 | 41 fps · 18 | **60 fps · 0** |

最初让人觉得卡的两件事都没了：drawing 自己从每秒 30 帧变成跟屏幕一样快；手机上 drawing 和 fireworks 叠在一起时的掉帧也没有了。

### 还剩的一处：手机上 fireworks 量位置

手机上 drawing 和 fireworks 一起跑时，主线程还有 258–264 ms/s，桌面只有 34–41。trace 显示这是 fireworks 那边的主线程代码（`fireworksHost.ts` 的 `readLayout`）：worker 每放一朵烟花前，都请主线程把要避开的元素（所有链接和按钮）的位置重新量一遍。量位置会强制浏览器先算样式和布局；这时几十个 compositor 动画正在跑，每次强制计算样式都要连它们的当前值一起算，所以变贵。桌面不用避开元素，就没有这笔开销。它已经比改之前低了约四分之三，也没有造成掉帧；要再省，可以把这些位置缓存起来，只在窗口大小或页面布局变化时重量，而不是每朵烟花都量一次。

### 测量说明

- 第一轮测量在页面里跑了一个 rAF loop 来数帧。改之后，这个 loop 自己会每帧把主线程叫醒，连带浏览器在主线程上更新一遍动画的样式，主线程数字因此虚高 110–150 ms/s（改之前播放器本来就有自己的 rAF loop，不受影响）。所以主线程和 CPU 的表来自第二轮，不数帧；帧率和掉帧的表来自第一轮。
- 测量用的脚本和只在测量时生效的开关只在 session 里跑，没有进仓库。

## Trigger · 起因

PR #119 的 profiling 发现，CPU 降速 4 倍时页面的主线程已经接近饱和，两张 SMIL drawing 又让它更重。于是 `DrawingPlayer` 把 drawing 的 SMIL clock 停住，用一个 `requestAnimationFrame` loop 每秒推 30 次（`svg.setCurrentTime`），主线程的开销大约减半。代价是动得快的部分（信号点、飞机、卡片）看得出一顿一顿。

这份 spike 回答三件事：

1. 不改画法，能不能让 drawing 回到 60 fps，而主线程开销不比现在的 30 fps 高太多？
2. 有没有主流的库或渲染方式（Rive、Lottie、WebGL、视频、GIF）更适合这种图？
3. 背景的 fireworks 有没有同样的空间？

## 现状

- **Moving drawing**：每张图是一张 inline SVG，里面有 SMIL 动画。Spec-Bound Autonomy 有 37 个动画、196 个元素，其中 55 个带 halo；Idea Library 有 24 个动画、105 个元素，其中 11 个带 halo。动画大多是 `opacity`，还有 `animateTransform`、沿路径走的 `animateMotion`、一个 `stroke-dashoffset` 和两个 `d` 变形。`DrawingPlayer` 停住 SVG 自己的 clock，用 rAF loop 每秒推 30 次。每条实线都带 `line-glow`，也就是两层 `drop-shadow` 的金色 halo，加在每个形状自己身上。
- **Fireworks**：两张 `position: fixed` 的 canvas，Canvas 2D 画在主线程上，最多 60 fps，每帧清空重画所有烟花。桌面上最多 22 朵，手机上最多 12 朵。每朵大约 10 条抖动的线，加一遍淡的 echo 和 5–7 个火星。

## 怎么测的

方法和 PR #119 一样：在 cloud container 里跑 headless Chromium，用 production build 的 `/v1` 页面。每个场景跑 3 次取中位数，每次 8 秒，CPU 降速 4 倍，用来代表中端笔记本或手机。数字只适合前后对比，绝对值是这台机器的。

- 桌面 1280×800，DPR 1；手机 390×844，DPR 2。
- 量 drawing 时把 fireworks 关掉，单独看 drawing 的开销；量 fireworks 时滚到 Contact，那里看不到会动的 drawing。
- 主要指标是**主线程每秒忙多少毫秒**（CDP 的 `TaskDuration`）。这台机器在降速 4 倍时页面大多还能保持 60 fps，所以掉帧数只作参考。第二、三批另外量了整个浏览器所有进程的 CPU，raster 和 compositor 线程也算在内。
- 每个方案都先做成原型：在页面里改 DOM，或者给代码加一个只在测量时生效的开关。这些都没有进这个 PR。拆层的原型和原图逐像素比对过，画面一致。

## 测量结果

数字都是 CPU 降速 4 倍下主线程每秒忙多少毫秒（ms/s），越低越好。同一个场景在不同批次之间会差 ±50 到 ±150，所以每张表只在本批之内比较。

### Drawing：在 SVG 层面改，能不能把 60 fps 的开销省回来

第一批，fireworks 关掉：

| 变体 | Spec-Bound Autonomy 桌面 | Spec-Bound Autonomy 手机 | Idea Library 桌面 | Idea Library 手机 |
| --- | --- | --- | --- | --- |
| 30 fps（现状） | 285 | 364 | 435 | 340 |
| 60 fps，原样 | 433 | 574 | 625 | 514 |
| 60 fps，去掉 halo（只用来诊断） | 377 | 469 | 609 | 522 |
| 60 fps，拆成静态层和动态层 | 462 | 450 | 613 | 527 |
| 60 fps，halo 换成垫在下面的宽描边 | 486 | 424 | 566 | 556 |
| 60 fps，拆层 + 宽描边 halo | 379 | 476 | 561 | 533 |

第二批，fireworks 关掉；括号里是整个浏览器所有进程的 CPU，raster 和 compositor 线程也算在内，页面什么都不动时大约 870：

| 变体 | Spec-Bound Autonomy 桌面 | Spec-Bound Autonomy 手机 | Idea Library 桌面 | Idea Library 手机 |
| --- | --- | --- | --- | --- |
| 30 fps（现状） | 275（1101） | 352（1077） | 356（1329） | 319（1073） |
| 60 fps，原样 | 427（1280） | 620（1238） | 780（1703） | 540（1247） |
| 60 fps，opacity 动画改成 WAAPI | 526（1225） | 541（1138） | 681（1474） | 585（1192） |
| 60 fps，拆层 + WAAPI | 392（1168） | 450（1111） | 528（1406） | 602（1179） |

WAAPI 只能接手一部分 opacity 动画：同一个元素上还有别的 SMIL 时就接不了。Spec-Bound Autonomy 25 个里接了 14 个，Idea Library 13 个里接了 9 个。

**结论：60 fps 比 30 fps 多出 150–400 ms/s，上面这些改法都没有稳定省回来。** 有的场景省一点，有的反而更贵，差别大多落在噪声里。

### Drawing：时间花在哪

用 Chromium 的 trace 看主线程每一项的 self time，场景是桌面、60 fps、ms/s：

| 场景 | `PaintArtifactCompositor::Update` | `Paint` | `Layerize` |
| --- | --- | --- | --- |
| Spec-Bound Autonomy 30 fps | 74 | 66 | 23 |
| Spec-Bound Autonomy 60 fps | 135 | 108 | 43 |
| Spec-Bound Autonomy 60 fps，opacity 永远不到 0 或 1 | 122 | 90 | 37 |
| Spec-Bound Autonomy 60 fps，去掉所有 opacity 动画 | 116 | 87 | 36 |
| Spec-Bound Autonomy 60 fps，只留一个移动的点 | — | 88 | 30 |
| Idea Library 60 fps | 204 | 132 | 43 |
| Idea Library 60 fps，只留一个移动的点 | 95 | 123 | — |
| Idea Library 60 fps，外层加 `contain: strict` 和 `will-change: transform` | 94 | 131 | — |

（— 是低于前几名、没列出来的项。）

时间几乎全花在**每画一帧都要走一遍的 paint 和图层更新**上，不在 SMIL 求值，也不在 halo 上。只留一个点在动，一帧的开销也差不多。也就是说，只要 drawing 在主线程上每秒多画 30 帧，这笔固定成本就多付 30 次。halo 的模糊在 raster 线程上，只体现在整个浏览器的 CPU 里，不占主线程。

### Drawing：外层隔离

第三批，fireworks 关掉；括号里是整个浏览器的 CPU。隔离指 `DrawingPlayer` 的 wrapper 加上 `contain: strict`、`will-change: transform` 和明确的尺寸：

| 变体 | Spec-Bound Autonomy 桌面 | Spec-Bound Autonomy 手机 | Idea Library 桌面 | Idea Library 手机 |
| --- | --- | --- | --- | --- |
| 30 fps（现状） | 234（1071） | 252（1014） | 321（1290） | 330（1067） |
| 60 fps，原样 | 367（1223） | 416（1125） | 555（1603） | 516（1217） |
| 60 fps，隔离 | 313（1188） | 358（1050） | 453（1551） | 395（1095） |

四个场景都稳定省了 14–24%，大约抵掉 30 → 60 fps 增量的 35–65%。隔离之后的 60 fps 仍然比 30 fps 贵 60–130 ms/s，换算到不降速的 CPU，大约每帧多 0.3–0.6 ms。

### 交给 compositor 的动画：实测

第四批，Idea Library 停在第一帧不动、fireworks 关掉，往图上加 12 个带 halo 的点，用 WAAPI 来回移动、淡入淡出（`transform` + `opacity`）。主线程 ms/s，括号里是整个浏览器的 CPU：

| 场景 | 桌面 | 手机 |
| --- | --- | --- |
| 图停住，什么都不动 | 19（862） | 22（865） |
| 12 个点是 HTML 元素（各包一张小 SVG），播放器的 rAF loop 关掉 | 58（879） | 68（882） |
| 同上，但播放器的 rAF loop 还在空转 | 111（972） | 148（1130） |
| 12 个点是 SVG 里的子元素，WAAPI 动画 | 129（999） | 122（941） |
| 对照：整张图用 SMIL 播 60 fps | 581（1632） | 585（1266） |

- **HTML 元素上的 `transform` 和 `opacity` 动画真的交给了 compositor**，主线程每秒只多 40–50 ms，大约是 SMIL 60 fps 的十分之一。
- **SVG 里的子元素交不出去**：trace 里这 12 个动画都报了「不能交给 compositor」，主线程每帧照样 paint。所以这条路的会动部分必须是 HTML 元素，不能留在 SVG 里。
- **播放器不能再用 rAF loop 推时钟**：只要 loop 在转，主线程每帧都被叫醒去算一遍样式，开销翻倍。WAAPI 动画自己会走，播放器只需要在开始、暂停、继续时调 `play()`、`pause()`。

### Drawing 和 fireworks 一起跑

第一批，drawing 在窗口里，fireworks 也开着，这是读者真正看到的情况。每格是主线程 ms/s、页面实际每秒画了几帧（fps）、每秒有几帧没赶上（超过 25 ms 才画出来）：

| 场景 | Spec-Bound Autonomy 桌面 | Spec-Bound Autonomy 手机 | Idea Library 桌面 | Idea Library 手机 |
| --- | --- | --- | --- | --- |
| drawing 30 fps，没有 fireworks | 285 · 60 · 0 | 364 · 60 · 0 | 435 · 60 · 0 | 340 · 60 · 0 |
| drawing 30 fps + fireworks | 403 · 60 · 0 | 855 · 59 · 1.1 | 590 · 57 · 3.4 | 973 · 41 · 16 |
| drawing 60 fps + fireworks | 573 · 60 · 0 | 960 · 56 · 4.1 | 794 · 55 · 5.4 | 989 · 53 · 7.5 |

drawing 单独跑时，四个场景都稳在 60 fps、没有掉帧；掉帧只在和 fireworks 叠在一起时出现，最重的是手机上的 Idea Library，主线程接近满载（1000 就是满）。两者的开销基本是相加的。

### Fireworks

滚到 Contact，没有会动的 drawing：

| 场景 | 桌面 | 手机 |
| --- | --- | --- |
| 没有 fireworks | 22 | 20 |
| fireworks（现状） | 207–220 | 565–638 |
| fireworks，烟花炸开后缓存成 sprite | 194 | 421 |

手机上的 trace：`Commit` 336、`Canvas2DResourceProvider::ProduceCanvasResource` 122，fireworks 自己的 JS 只有 39。开销主要是**每帧把整张全屏 canvas（780×1688 像素）交给 compositor**，而不是画烟花。桌面的两张 canvas 窄（各 213 px 宽、DPR 1），所以便宜得多。这台机器没有 GPU，canvas 走软件渲染，这一项多半被放大了：真机上 canvas 通常由 GPU 加速，交接很便宜。sprite 缓存省了 10–25%。

## 主流方案调研

两个 subagent 在 2026-12-15 做了网上调研，链接都在 Sources。下面只列和这个站相关的结论。

### 浏览器怎么画会动的 SVG

- **SMIL 只在主线程上跑。** Blink 在主线程上采样每个 SMIL 值，每个值都要重新算 style 和 paint。同一个元素上只要有 SMIL，CSS 或 WAAPI 动画也不能交给 compositor。Chrome 的工程师 2014 年就说过，SMIL 不会比 JS 的 rAF loop 快。[S1][S2]
- **SVG 里面的子元素：CSS 或 WAAPI 的 `opacity`、`transform` 动画，各家情况不同。**
  - Chromium：从 M89 起可以交给 compositor，但有条件：`<use>` 和嵌套的 `<svg>` 不行；transform 动画要求有效 zoom 是 1，而有报告说 Windows 125%、150% 缩放的屏幕也算 zoom 不是 1。[S3][S4]
  - Firefox：opacity 可以，SVG 上的 transform 还是一个没关的 bug。[S5]
  - Safari：不行。WebKit 把整张 inline SVG 当成一个 layer 来画；能把 SVG 元素拆成 layer 的新引擎（LBSE）到 2026 年还默认关着。[S6]
- **一张 inline `<svg>` 是一个 paint layer。** 每一帧，主线程都要把这张 SVG 的 paint 重走一遍，没变的部分从缓存里拿；raster 只重画变了的区域，但区域里的一切都要重画，带 halo 的线也在内。拆成两张叠起来的 `<svg>` 之后，静止的那张不再重画。这一点是从 Blink 的 paint 架构推出来的，没有找到专门讲 SVG 的文档，所以下面实测了。
- **`filter: drop-shadow()`** 只要它下面或旁边有东西变了，就得重新 raster，模糊半径越大越贵。没有找到它和 SVG `<filter>` 谁便宜的可靠对比。

### 库和渲染方式

| 方案 | 怎么画 | 离开主线程吗 | 体积 | 跟主题变色 | 暂停、跳到某一刻 | 对这个站的代价 |
| --- | --- | --- | --- | --- | --- | --- |
| 现在：inline SVG + SMIL | SVG paint | 不 | 0 | CSS 变量，天然支持 | `pauseAnimations`、`setCurrentTime` | — |
| inline SVG + CSS / WAAPI | SVG；opacity、transform 可交给 compositor | Chromium 部分可以，Safari 不行 | 0 | CSS 变量 | `getAnimations()`、`currentTime` | 改写动画层，测试改读法 |
| GSAP（2025 年起全部免费）[S17]、Motion [S14] | JS 写 style 和属性 | 不；Motion 的 WAAPI 加速只对 HTML 元素可靠 | 约 3–27 KB | CSS 变量 | 有 | paint 开销和现在一样，只是换了写法 |
| Rive（`@rive-app/webgl2`）[S15] | WASM + WebGL2 | 渲染在 GPU，逻辑仍在主线程 | 约 650 KB（brotli） | view model 里的颜色 | 有 | 在 Rive 编辑器里重画每张图；免费版导出带 splash，去掉要付费 |
| dotLottie（`@lottiefiles/dotlottie-web`）[S16] | ThorVG WASM 画在 canvas 上 | `DotLottieWorker` 可以整个放进 worker | 约 500 KB | theme、slot | 有 | 要用 After Effects 或 LottieFiles 重做；文字和线不再是 DOM |
| 预渲染视频（AV1/HEVC，带 alpha）[S8] | 硬件解码 | 是 | 每个主题 0.5–1 MB | 不行，每个主题一份文件 | 有 | 文字栅格化，放大会糊；Safari 的 alpha 要 HEVC，只能在 Mac 上编码 |
| GIF | 浏览器解码 | 大部分是 | 几 MB | 不行 | 没有 API | 见下 |

**GIF 不适合。** 一帧最多 256 色，透明只有全透和不透两档，halo 会出毛边。帧间隔以 1/100 秒为单位：60 fps 写不进去，≤10ms 的间隔浏览器还会当成 100ms，最快 50 fps，而 20ms 一帧对不上 60 Hz 屏幕，会抖。同样的动画，GIF 3.7 MB，WebM 只要 341 KB。[S7][S8]

**Rive 和 dotLottie** 是做「插画动起来」的主流工具，Duolingo 的角色用 Rive，Chrome 首页用 Lottie。它们快，是因为画在 canvas 或 GPU 上，dotLottie 还能放进 worker。代价是：

- 每张图要在它们的编辑器里重做；
- 多 500–650 KB 的 WASM；
- 图里的字不再是 DOM 文字；
- 跟主题变色要另外接。

这个站的图是 React 组件、用主题变量画的（AGENTS.md › Page structure），换成它们等于换掉整个画图的方式。

### Fireworks（Canvas 2D）

- **把每朵烟花缓存成 bitmap（sprite）。** 烟花炸开之后形状就不变了，之后只是变淡。所以可以在它完全张开的那一刻，把它画进一张 `OffscreenCanvas`，之后每帧只 `drawImage` 一次，代替几十条 `lineTo`。MDN 的 canvas 优化指南把这条放在第一位，下面也实测了。[S9]
- **把现在的 Canvas 2D 代码整个搬进 Web Worker**（`transferControlToOffscreen`）。主线程每帧的开销几乎变成 0。2D context 在 worker 里从 Safari 16.4、Chrome 69、Firefox 105 起都支持。要做的事：
  - 主线程把要避开的元素的位置、主题颜色、DPR、窗口大小和 focus 状态发给 worker；
  - React StrictMode 会 mount 两次，而一个 canvas 只能 transfer 一次，要防一下；
  - 在 production build 里测一下 Turbopack 打出来的 worker。[S10][S11]
- **WebGL**（instanced quad 画线，用 shader 按时间算位置）可以让 CPU 每帧几乎不做事，但铅笔的抖动线要在 GLSL 里重写，工作量最大。另外，Chrome 正在去掉没有 GPU 时的 SwiftShader 后备，CI 里的 headless Chromium 可能拿不到 WebGL context。[S12][S13]
- **现成的包**（tsParticles、fireworks-js、Proton、canvas-confetti）画的都是通用的「火箭加光点」，没有一个能画出铅笔烟花，而且除了 canvas-confetti 的 `useWorker`，都在主线程上画。不推荐。

## Drawing 的选项

- **D1 保持 30 fps（现状）。** 最省，动得快的部分会一顿一顿。Owner 已否决：drawing 必须 60 fps。
- **D2 直接回到 60 fps。** 降速 4 倍时多 150–400 ms/s 主线程，换算到不降速的 CPU 大约每帧多 0.6–1.5 ms，在 16.7 ms 一帧的预算里。慢的手机上可能掉帧，而且开销是两张图各自都有，fireworks 也在同时花钱。改动只有 `constants.ts` 里的一个数字，加上 design language 的那一条和测 30 fps 的那个测试。
- **D3 自适应帧率：默认 60 fps，跟不上时退到 30 fps。** `DrawingPlayer` 已经在每一帧问 `planFrame` 要不要画。在这里多记一下最近一秒有多少帧没赶上（间隔超过约 25 ms），超过阈值就把帧长换成 33 ms，过一段时间再试 60。快的设备上看到的是 60 fps，慢的设备不会比现在差。要加一个 unit test 测切换逻辑，再加一个 component test 测快的时候是 60、慢的时候是 30。
- **D4 外层隔离：`DrawingPlayer` 的 wrapper 加 `contain: strict` 和 `will-change: transform`。** 能减少每帧的图层更新，见上面的隔离表。改动很小，可以和 D2 或 D3 一起做。`contain: strict` 要求 wrapper 有明确的尺寸，用 `aspect-ratio` 跟着画布比例就行。
- **D5 SVG 层面的改法：拆层、换 halo 画法、opacity 改 WAAPI。** 实测没有稳定的收益，不推荐。halo 还按现在的画法画。
- **D6 会动的部分交给 compositor。** 静止的部分留在原来的 SVG 里；每个会动的部分拆成一个叠在图上的 HTML 元素，里面包一张只画它自己的小 SVG，用 WAAPI 只动 `transform` 和 `opacity`。
  - **收益**：主线程每帧几乎不做事，见上面第四批。动画跟着屏幕的刷新率走，120 Hz 的屏幕上就是 120 fps；主线程被 fireworks 或别的事占住时，动画也不卡。
  - **浏览器**：Chrome、Edge、Firefox 都把 HTML 元素上的 `transform`、`opacity` 动画交给 compositor；Safari 从 27.3（2026-12-14）起也是。SVG 子元素各家都靠不住：Chrome 在 Retina 屏上要等到 Chrome 161（约 2027 年 1 月），Safari 还不支持，所以会动的部分要放在 HTML 元素里。[S18][S19]
  - **每种动画怎么搬**：
    - `opacity` 和移动、旋转、缩放：直接换成 WAAPI。
    - 沿路径走（`animateMotion`）：Spec-Bound Autonomy 的信号点走的是折线，可以精确换成一串 `translate` 关键帧；Idea Library 的纸飞机和卡片走的是曲线，在曲线上取二三十个点，换成 `translate` 加 `rotate` 关键帧。Chrome 不帮 `offset-path` 动画做 compositing，所以不用它。[S19]
    - 卡片上的手写字和搜索框里的字逐渐出现（clipPath 的 `width` 动画）：`clip-path` 动画只有 Chrome 153 以后能交给 compositor，Safari 不行。要改成一个词一个词淡入，看起来会不一样。
    - Harness 虚线框的流动（`stroke-dashoffset`）：哪个浏览器都只能在主线程上画。要么保留，只在它动的那几秒花主线程；要么换一种表现，比如虚线框整体一明一暗。
    - 纸折成飞机（两个 `d` 变形）：哪个浏览器都只能在主线程上画。要改成纸和飞机之间淡入淡出加缩放，看起来会不一样。
  - **代价**：
    - 两张图的动画层都要重写：会动的部分从 SVG 搬出来，按画布坐标叠在图上（用占 wrapper 的百分比，或 container query 单位）。
    - `DrawingPlayer` 改成控制 WAAPI 动画，不再用 rAF loop。
    - 测试：两张图的测试分两类。
      - 行为：在窗口里才播、滚走或切到别的窗口就停、回来接着播、循环、reduced motion 下静止、换主题不重播。只要把读时钟的 helper（`test/component/movingDrawing.ts`、`test/drawingPlayback.ts`）从读 SVG 的时钟改成读 WAAPI 动画的 `currentTime`，这些测试本身不用改。
      - 画面：每个时刻每个部件在哪、多透明（`readDrawing`、`readIdeaLibrary` 逐帧拍下来比）。这一类占了两张图测试的大部分，全部要重写，是 D6 最大的工作量。如果 owner 决定画面改为在 preview 上看过即可、不再用测试守，这部分就是删掉，而不是重写（见 Open questions）。
      - 性能：新加一个测试，守住每个会动的部分只用 `transform` 和 `opacity` 的 WAAPI 动画、图里不再有 SMIL、播放器不跑 rAF loop。这是能稳定在 CI 上跑的替代指标；直接量主线程毫秒数在 CI 上会抖，不推荐。
    - 上面三处画面变化要 owner 看过。
    - 颜色、主题、文字、halo 都不受影响，仍然是 React 组件和 CSS 变量。
- **D7 dotLottie（或 Rive）。** 动画写成 Lottie 格式的 JSON，由 ThorVG（编译成 WASM 的矢量渲染器）画在 canvas 上；`DotLottieWorker` 可以把整个渲染放进 Web Worker，主线程完全不参与。
  - **体积**：0.83.2 版，WASM 约 493 KB（gzip 后），JS 约 31 KB。默认从 jsDelivr 的 CDN 下载 WASM，要用 `setWasmUrl` 改成从本站加载。[S16][S20]
  - **主题**：`.lottie` 文件里可以放多套主题，运行时用 `setTheme` 或 `setColorSlot` 换颜色，不用重新加载。但没有过渡：页面切主题时有 0.45 s 的淡入淡出，canvas 会瞬间跳色，要淡入淡出就得叠两张 canvas。[S20]
  - **文字**：能画文字，但字体要另外注册，ThorVG 只确认支持 TTF 和 OTF。本站的字体都是 WOFF2 子集，要另外准备 TTF；字形和间距能不能和现在完全一样，没有核实。[S20]
  - **Halo**：ThorVG 1.0 支持 Drop Shadow 和 Gaussian Blur 效果，可以画。[S20]
  - **怎么做出 Lottie 文件**：
    - LottieFiles 的网页编辑器 Lottie Creator 能导入 SVG 和里面的 SMIL 动画，但缓动是近似的、不导入滤镜（halo 会丢）、文字要先转成轮廓。
    - 也可以写一个脚本，从现在的 `geometry.ts` 和 `timeline.ts` 生成 Lottie JSON：折线和曲线都能直接对应，变形要求两个形状的点数相同。
    - 不管哪种，都会有两份图：一份 Lottie 用来播，一份 React SVG 用来做 reduced motion 下的静止帧；或者连静止帧也改成 canvas。[S20]
  - **播放**：有 `play`、`pause`、`setFrame`；默认滚出窗口就停（`freezeOnOffscreen`）。不处理 reduced motion，也不加 `aria`，都要自己接。Worker 模式下每个调用都是异步的。[S20]
  - **代价**：
    - 多一个 500 KB 级的依赖；
    - 要改 AGENTS.md 里「图是 React SVG 组件」这条；
    - 两张图都要重做成 Lottie；
    - 主题切换的过渡、字体、无障碍都要另外补；
    - 测试只能读 canvas 的像素或播放器的状态。
  - **适合的情况**：图很多、很复杂，或者由设计师在工具里做。现在只有两张图，D6 用 React 和 CSS 就能做到主线程几乎不参与，D7 的代价大得多。
- **D8 视频或 GIF。** 跟不了两个主题，文字放大会糊；GIF 连 60 fps 都做不到。Owner 已否决。

## Fireworks 的选项

- **F1 先在真机上量。** 用 Chrome 的 remote debugging 连手机、Safari 的 Web Inspector 连 iPhone，量一次。headless 没有 GPU，手机上 canvas 交接那一项很可能被放大了好几倍，真机上 fireworks 可能本来就不贵。
- **F2 降低 canvas 的分辨率。** 开销和像素数成正比：手机上的 DPR 上限从 2 降到 1.5，像素少 44%；降到 1，少 75%。线会软一点，铅笔线本来就是软的，但要你看过才算数。改动是 `MAX_PIXEL_RATIO` 一个数字，可以只对手机降。
- **F3 烟花炸开后缓存成 sprite。** 原型省 10–25%。缓存后，淡出时 firm 和 echo 两遍线的叠加方式跟现在略有不同，要你看过外观。
- **F4 整个搬进 Web Worker（OffscreenCanvas）。** 画烟花和把 canvas 交给 compositor 都离开主线程，主线程每帧几乎不做事，滚动和点击不再和 fireworks 抢时间。主线程要把避开的元素位置、主题、窗口大小、DPR 和 focus 发给 worker。中等工作量，不加依赖。现有测试读的是 canvas 的像素，要改成和 worker 对话的读法。
- **F5 WebGL 或现成的粒子包。** 工作量最大，或者画不出铅笔烟花。不推荐。

## 推荐

技术上的推荐，等 owner 决定：

- **Drawing 分两步。**
  - 先做 D3 + D4，马上回到 60 fps：外层隔离把 60 fps 的增量砍掉一半左右，自适应帧率保证慢的设备不比现在差。只改 `DrawingPlayer` 和 `frameRate.ts`，画法、halo 和每张图的代码都不动。
  - 再做 D6，把主线程每帧的开销降到原来的十分之一左右，动画也不再受 fireworks 或别的主线程工作影响。D6 要重写两张图的动画层，还有三处画面变化要 owner 看过，所以单独走一轮 design、spec、实现。
  - D7（dotLottie）能做到的 D6 也能做到，代价却大得多，不推荐。
- **Fireworks：F4，必要时加 F2。** Drawing 和 fireworks 叠在一起时手机会掉帧，F4 把 fireworks 整个移出主线程。F1 的真机测量可以帮着定 F2 要不要做、降到多少。F3 收益小，而且要改外观，排在最后。

### 每个选项的实现计划

- **D3 + D4**，一个 PR：
  - `frameRate.ts` 加一个判断「最近是否跟不上」的纯函数，配 unit test；
  - `DrawingPlayer` 用它在 60 和 30 之间切换，wrapper 加隔离和 `aspect-ratio`；
  - `constants.ts` 把 30 fps 换成「目标 60 fps，跟不上时 30 fps」和阈值；
  - design language › Motion 的那条改写；
  - Spec-Bound Autonomy 测 30 fps 的 component test 改成测 60 fps，再加一个跟不上时退到 30 的测试；
  - e2e 不用改。
- **D2**：同上，但不要自适应的部分。
- **F1**：不改代码。owner 用手机连上电脑，在 Chrome 的 remote debugging 或 Safari 的 Web Inspector 里录 10 秒 Performance，看 fireworks 的 rAF 和 Commit 各占多少。也可以由 session 写一个一键录制的脚本，owner 在自己电脑上跑。
- **F2**：`fireworks/constants.ts` 的 `MAX_PIXEL_RATIO` 按宽度分桌面和手机两个值，home spec 的 fireworks 条目不变，fireworks 的测试读像素时按新的 ratio 算。owner 先在 preview 上用手机看线的粗细。
- **F4**：先开一个小 spike，定下 worker 的消息格式、StrictMode 的防护和测试怎么读 worker 画的像素，再开 PR。

## Open questions

全部已回答，见 Decision：帧率（决定 1）、外层隔离和过渡（决定 3）、D6 与三处画面变化（决定 2、4）、测试范围（决定 6）、fireworks 的真机测量和分辨率（决定 5，转给 #127）、issue（#127、#128、#129）。

## Sources

- [S1] Chromium SVG animation and SMIL, read from the source (third party): https://github.com/gridaco/nothing/blob/main/docs/wg/research/chromium/svg/animation-and-smil.md
- [S2] www-svg, 2014-06, on Blink's SMIL: https://lists.w3.org/Archives/Public/www-svg/2014Jun/0041.html
- [S3] Chrome, hardware-accelerated SVG animations (M89): https://developer.chrome.com/blog/hardware-accelerated-animations
- [S4] A 2026 report of Chromium's SVG compositing limits: https://github.com/rullerzhou-afk/clawd-on-desk/pull/1303
- [S5] Mozilla bug 779599: https://bugzilla.mozilla.org/show_bug.cgi?id=779599
- [S6] Status of LBSE in WebKit: https://wpewebkit.org/blog/status-of-lbse-in-webkit.html
- [S7] web.dev, replace GIFs with videos: https://web.dev/articles/replace-gifs-with-videos
- [S8] Jake Archibald, video with transparency (2024): https://jakearchibald.com/2024/video-with-transparency/
- [S9] MDN, optimizing canvas: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas
- [S10] web.dev, OffscreenCanvas: https://web.dev/articles/offscreen-canvas
- [S11] Next.js 16.2, Turbopack workers: https://nextjs.org/blog/next-16-2-turbopack
- [S12] regl-gpu-lines, instanced line rendering: https://github.com/rreusser/regl-gpu-lines/
- [S13] Chromium, SwiftShader fallback removal: https://chromium.googlesource.com/chromium/src/+/da170c2267b2201954efe1c8fa5d2d89ab09f7bf/docs/gpu/swiftshader.md
- [S14] Motion, web animation performance tier list (2025): https://motion.dev/magazine/web-animation-performance-tier-list
- [S15] Rive runtime sizes: https://rive.app/docs/runtimes/runtime-sizes.md
- [S16] dotLottie web: https://github.com/LottieFiles/dotlottie-web
- [S17] GSAP becomes free: https://webflow.com/blog/gsap-becomes-free
- [S18] Safari 27.3 release notes, threaded animations: https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes
- [S19] Chromium `compositor_animations.cc`, what runs on the compositor and the SVG conditions: https://source.chromium.org/chromium/chromium/src/+/main:third_party/blink/renderer/core/animation/compositor_animations.cc
- [S20] dotLottie web docs (web worker, performance, theming) and the dotLottie 2.0 spec: https://docs.lottiefiles.com/en/runtimes/distributions/js/v0.x/advanced/web-worker.md, https://dotlottie.io/spec/2.0/, https://github.com/thorvg/thorvg/wiki/Lottie-Support
