# Spike: 动图回到 60 fps，以及 drawing 和 fireworks 的性能方案

**Status: awaiting owner review** · 2026-12-15 · Issue: 待开（owner 同意后开 `design` issue 并链接到这里）· 起因：PR #119 把两张 moving drawing 降到 30 fps 之后，owner 觉得有点卡，想在保持 60 fps 顺滑的前提下找别的优化手段，并 research 主流方案（package、WebGL 等），fireworks 一起看。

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
- **D6 全部改成 compositor 能接手的动画。** 会动的部分拆成单独的元素，只用 `transform` 和 `opacity` 的 WAAPI 动画，沿路径走的点用 `offset-path`。理论上主线程每帧几乎不做事，但 `d` 变形和 `stroke-dashoffset` 做不到，Safari 也不帮 SVG 子元素做 compositing，等于重写两张图的动画层，测试也要跟着改读法。收益不确定，不推荐现在做。
- **D7 Rive 或 dotLottie。** 只有 dotLottie 的 worker 模式真正离开主线程。代价是每张图在它们的工具里重做、多 500–650 KB 的 WASM、图里的字不再是 DOM 文字、要另接主题，而且要改 AGENTS.md 里「图是 React SVG 组件」这条。不推荐。
- **D8 视频或 GIF。** 跟不了两个主题，文字放大会糊；GIF 连 60 fps 都做不到。Owner 已否决。

## Fireworks 的选项

- **F1 先在真机上量。** 用 Chrome 的 remote debugging 连手机、Safari 的 Web Inspector 连 iPhone，量一次。headless 没有 GPU，手机上 canvas 交接那一项很可能被放大了好几倍，真机上 fireworks 可能本来就不贵。
- **F2 降低 canvas 的分辨率。** 开销和像素数成正比：手机上的 DPR 上限从 2 降到 1.5，像素少 44%；降到 1，少 75%。线会软一点，铅笔线本来就是软的，但要你看过才算数。改动是 `MAX_PIXEL_RATIO` 一个数字，可以只对手机降。
- **F3 烟花炸开后缓存成 sprite。** 原型省 10–25%。缓存后，淡出时 firm 和 echo 两遍线的叠加方式跟现在略有不同，要你看过外观。
- **F4 整个搬进 Web Worker（OffscreenCanvas）。** 画烟花和把 canvas 交给 compositor 都离开主线程，主线程每帧几乎不做事，滚动和点击不再和 fireworks 抢时间。主线程要把避开的元素位置、主题、窗口大小、DPR 和 focus 发给 worker。中等工作量，不加依赖。现有测试读的是 canvas 的像素，要改成和 worker 对话的读法。
- **F5 WebGL 或现成的粒子包。** 工作量最大，或者画不出铅笔烟花。不推荐。

## 推荐

技术上的推荐，等 owner 决定：

- **Drawing：D3 + D4。** 外层隔离把 60 fps 的增量砍掉一半左右，自适应帧率保证慢的设备不比现在差，快的设备看到 60 fps。两件事都只改 `DrawingPlayer` 和 `frameRate.ts`，画法、halo 和每张图的代码都不动。
- **Fireworks：先 F1，再按结果决定。** 如果真机上手机的 fireworks 仍然明显，先做 F2（只改一个数字），还不够再做 F4。F3 收益小，而且要改外观，排在最后。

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

1. **Drawing 的帧率**：必须 60 fps（D1、D8 已否决）。D2 直接 60，还是 D3 自适应（默认 60、慢的设备跟不上时退到 30）？
2. **D4 外层隔离**一起做吗？它不改变外观。
3. **Fireworks 先在真机上量吗（F1）？** 要用到你的手机和电脑；我可以写一个录制脚本让你在自己电脑上跑。还是跳过测量，直接做 F2？
4. **F2 降低手机上 fireworks 的分辨率**：降到 DPR 1.5，还是 1？做之前我先开一个 preview，你在手机上看线。
5. **Issue**：这份 spike 需要一个 `design` issue 来挂。要开吗？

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
