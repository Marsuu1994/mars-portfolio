# Spike: 每个 display box 都是一组 case，图由 config 驱动、集中管理

**Status: decided** · 2026-12-08（owner 在 PR #91 第 4、5 轮回答，`reviews/pr-091.md`）· Issue #92 · 起因：PR #89 的讨论（`reviews/pr-089.md` 第 2–4 轮）。Product section 的 case drawing 已经按 config 驱动重做，owner 想把同一个模式推广到 Projects 和 Work section。在 PR #91 里，owner 又把推广的范围从"图怎么选"扩大到"box 怎么装 case"，再到"所有的图放在一个地方"。

> 语言约定：叙述用中文；产品词和代码标识保留英文（display box、section card、case、carousel、peek、position、drawing、placeholder、`SECTION_CARDS`）。**Drawing** 指一个 case 的那张 SVG 图，完成的图和 placeholder 都算。

## Decision

Owner 在 PR #89 和 PR #91 里的话：

> 我想直接你把 placeholder 的东西也全部改成 AgenticWorkflowDrawing 这种形式，这样以后我们方便替换嘛。

> 或者说是那个每个 section 它就会传入一个图的 array，有几个 key 就 render 几个轮播图，是这个样子。

> 我觉得不应该为单独你做了一张图去给它做一个…整体的嗯文档的改动……只记述那个尺寸相关的东西……只用在那个 map 上面标清楚。OK，这是放图片的地方。

> 我想把这个模式推广到我的所有的 like project 还有 work section……等我们开始 work on……work 或者 project section 第一张图的时候，我们就可以来做这个事情了。

> 为什么不能全部都following product这边的做法呢，section card和case drawing，project和work完全可以只pass一个只有一个drawing的array然后display box当drawing array只有一个元素自动从carousel去掉箭头和右上角的进度标

> 然后如果aspect没问题，我想push one step further，svg图片完全可以centrallized management单独放在一个位置like root？

> 1选b，图的文字就该跟图在一起 2照算 3等merge 89之后开工。4放site/drawing。

> 关于 spike，我刚刚 review 了一下，啊，就是关于那个 FigureFrame 这个地方，为什么 work 这边的图还要专门单做一个 component 做它的 frame？嗯，我的想象中不是 SVG 的高度自己决定之后就不需要 frame 什么事吗？用一个 common frame 不就好了吗？

> 每次做之前看看有哪些 common 的 element 可以拆出来，比如说你看现在看的这个 pen。包括我们这个 Mars Workbench 的 logo，还有 Claude 的 logo，包括未来可能会加其他 AI provider logo，它都可以抽出来做一个怎么说呢？Common 的 elements，对吧？还有各种 persona 这边的对应，user 啊，AI 长什么样？当然不要说啊，出现一次我就拆出来。不用，这是当出现两到三次之后，你就把它拆出来作为一个复用元件。

> 然后我想你把 sketch 的话单独放到一个 folder 里面去，这样的话那个 folder 里面就是 Autobiographical Agentic Workflow，就是我们真正定档的 sketch 就放在那个里面，外面的那些待定的就无所谓了。每做一张就把那个东西放进去，放到 folder 下面。

| # | 决定 |
| --- | --- |
| D1 | **每个 display box 装一组 case。** Product 的 section card、每个 project、每个 work case 在 config 里都写成 `cases: [...]`。每个 case 是 `{title, description, drawing, drawingLabel}`，在 config 里一条条写全，有几条就 render 几个。Projects 和 Work 现在每个 box 一条。 |
| D2 | **Carousel 是 display box 的行为，不再只属于 product。** Box 里有不止一个 case 时，就是现在 product 的 carousel：peek、箭头、seal strip 右端的 position、键盘、滑动。只有一个 case 时，图占满整个 picture，不出现 peek、箭头和 position。 |
| D3 | **Config 决定画哪张图。** Case 的 `drawing` 是一个 enum key。整个站只有一个 `Drawing` enum，列出所有的图。组件里不写死哪个 case 配哪张图。 |
| D4 | **整个站只有一处 lookup。** 一个 `Record<Drawing, ComponentType<DrawingProps>>`，放在一个薄组件里，按 key 取出组件，把 `drawingLabel` 当 label 传进去。三个 section 都用它。 |
| D5 | **每张图都是一个自成一体的组件，完成的图和 placeholder 同一个形状。** 它只收 `{label}`，通过全站唯一的 `DrawingFrame` 画自己的 `<svg>`：frame 管 `role="img"`、`aria-label` 和 `w-full h-auto`，图只给 viewBox 和内容。一张图要在手机上换一种布局时（Work 的 figure），再给 frame 一个手机版的 viewBox 和内容。Placeholder 用 `SketchFrame`，也就是 `DrawingFrame` 加上角落的 placeholder note。换图只碰这个组件，再加上 map 的一行或 config 的一个 key。 |
| D6 | **形状按 design language 的规则来**（`design/design-language/README.md` › Drawings）：4 宽 3 高。另一个形状只在 owner 要求时用，并且由 spec 写明。Work 的 figure 是已经写好的例外。 |
| D7 | **文档只记录尺寸规则。** 一张图的细节（坐标、颜色、画了什么）留在代码里，不写进 spec 或 `themes.md`。图的文件夹有一个 README，只说哪张图在哪个文件，以及画图前的复用规则（D12）；section 的 README 指向它。 |
| D8 | **所有的图放在一个地方集中管理**，不再分散在每个 section 的 `sketches/` 和 `figures/` 里。文件夹是 `src/components/site/drawings/`（Q4）。定档的图放在它的 `final/` 里，每定一张就放进去一张；还没定的 placeholder 散放在 `drawings/` 下，被替换时删掉。共用的 frame、pen 和元素也在这个文件夹里。 |
| D9 | **时机。** PR #89 合并之后开工（Q3），按 AGENTS.md › UI Workflow 走两个 PR：先改 spec，再实现。只有一个 case 的 box 就是今天 Projects 和 Work 的样子，不需要 mockup。实现的 PR 把这份 spike 移进 `archived/`。 |
| D10 | **图里的字跟图在一起**（Q1）：写在图的组件里，不放进 content 文件。`AgenticWorkflowDrawing` 已经是这样；Work 的 `JARVIS_FIGURE`、`EMAIL_FIGURE`、`COMMERCE_CENTER_FIGURE`、`BEFORE_LABEL`、`AFTER_LABEL` 从 `workSection.ts` 搬进各自的图。 |
| D11 | **Peek 照算**（Q2）：始终是 picture 宽度的十五分之一，宽度不同的 box 不另外规定。 |
| D12 | **画图前先看能复用什么，重复两到三次的元素拆成共用元件。** 共用元件放在 `drawings/common/`：pen、app 和 AI provider 的 logo（Mars Workbench、Claude，以后其他的 provider）、persona（user、AI 长什么样）。一个元素只出现一次时不拆；出现两到三次之后，就拆成一个共用元件，用到它的图都改成引用它。这条规则写进 `drawings/README.md`，每次画图前读。 |

## Trigger · 起因

PR #89 给 product section Design card 的第一个 case 画了第一张真图（`AgenticWorkflowDrawing`）。第一版把画布改成 24:17，一个小改动碰了很多文件：卡片的比例、`SketchFrame`、spec、`themes.md`、测试。Owner 问为什么这不是一个 config：一个 case 就是标题、描述加一张图，写进 config 接上就好。

后面几轮定了这几件事：

- 4:3 是所有图的形状（PR #90）。
- 文档只记录尺寸规则。
- 五张 placeholder 改成和 `AgenticWorkflowDrawing` 一样的组件形状。
- 每张 card 的 cases 在 config 里写全。

做完之后，product section 的 card 和 card 里的 case 都由 config 驱动。这份 spike 的第一版只打算把"config → map → 图组件"这一层推广到 Projects 和 Work。Owner 在 PR #91 里指出，box 本身也可以统一：Projects 和 Work 的 box 就是只有一个 case 的 section card。

## 参照：product section 现在的结构

这里写的是 PR #89 里的样子，它合并后就是 `main`：

```text
src/content/productSection.ts
  SECTION_CARDS                       四张 card，按顺序
  └── card.cases                      这张 card 的 case，写全
      └── { title, description,
            drawing: CaseDrawing,     画哪张图：一个 enum key
            drawingLabel }            读屏软件念的这张图的名字（WCAG 1.1.1）

src/components/site/product-section/
  SectionCard   ('use client')        carousel：strip、peek、箭头、position、键盘；外面包一个 DisplayBox
  ├── CaseDrawingFigure               DRAWING_OF[drawing]，把 label 传下去
  │   └── one drawing                 sketches/：自带 <svg … aria-label={label}>
  └── CaseText                        当前 case 的 title 和 description，淡入淡出
```

Projects（`ProjectPicture` + `SKETCH_OF`）和 Work（`CaseFigure` + `FIGURE_OF`）现在都是"一个 box 一张图"，各自用 `DisplayBox` 加 `BoxText`，没有 carousel。

## 考虑过的做法

### A. 只统一图的 lookup，box 各管各的（本 spike 第一版，不选）

Projects 和 Work 只换成 drawing enum 加 map，box 不动。

- 好处：改动小，每个 section 改几个文件。
- 坏处：carousel 还是 product 独有的。哪天某个 project 想放第二张图，就得再把 carousel 搬一次；三个 section 装 case 的方式也还是不一样。

### B. 每个 box 都是一组 case，carousel 归 display box（选这个，D1–D2）

- 好处：
  - 三个 section 的 config 和组件读起来一样。
  - 任何一个 box 加第二个 case，只要在 config 里多写一条，carousel 自己出来。
  - Product 里将来如果有只有一个 case 的 card，也自动不出箭头。
- 坏处：
  - 一次重构：carousel 从 `product-section/` 搬进 `ui/display-box/`，它的 spec item 从 product 的 spec 搬进 display box 的 spec，测试跟着搬。
  - Projects 和 Work 的 config 多套一层：title 和 description 从 project 挪到它唯一的 case 里。

### C. 图分散在各个 section 里（现状，不选，D8）

每个 section 有自己的 `sketches/` 或 `figures/`、自己的 enum 和自己的 map。

- 好处：一个 section 的东西都在它自己的文件夹里。
- 坏处：
  - 三份 enum、三份 map、三个 lookup 组件，做的是同一件事。
  - 找一张图要先知道它属于哪个 section。
  - 一张图不能直接拿到另一个 section 去用。

集中之后，换图、找图、复用图都只看一个地方，config 里写的 `Drawing.X` 在全站是同一个意思。所有的图都是 server component，一个 map import 全部的图，不会增加浏览器端的 JS。

### D. Config 里直接放组件（不选）

`drawing: AgenticWorkflowDrawing`，不要 enum，也不要 map。这样 `src/content/` 就得 import `src/components/`，内容层依赖了组件层（AGENTS.md › Page structure），config 也不能再被纯数据测试读。

## 实现计划

### Content

- `src/content/drawings.ts`：全站的 `Drawing` enum（D3），取代 product 的 `CaseDrawing`。
- 共用的 case 形状写一次，放在 `src/content/displayCase.ts`：`DisplayCase {title, description, drawing: Drawing, drawingLabel}`。
- `ProductCase` 改成 `DisplayCase`。
- `Project` 变成 `{id, name, cases: readonly DisplayCase[]}`，`WorkCase` 同理。原来的 `title`、`description`、`pictureLabel` / `figureLabel` 挪进它唯一的 case。

### Components

- **`ui/display-box/`**：`DisplayBox` 收一组 slide，每个 slide 是 `{key, drawing: ReactNode, title, description}`。它不 import 任何内容类型，所以留在 `ui` 层。
  - 只有一个 slide：直接 render，留在 server 上，不带 carousel 的 JS。
  - 不止一个 slide：交给一个 client 组件 `BoxCarousel`，它就是今天 `SectionCard` 里的 strip、peek、`CarouselArrow`、position、键盘和 `CaseText` 的淡入淡出，原样搬过来。`carouselPosition.ts` 跟着搬。
- **图的文件夹**（D8，`src/components/site/drawings/`）：

  ```text
  drawings/
  ├── README.md               哪张图在哪个文件；画图前先看 common/（D7、D12）
  ├── DrawingFigure.tsx       DRAWING_OF：Drawing → 组件，把 label 传下去（D4）
  ├── drawingProps.ts         DrawingProps，取代 product 的 CaseDrawingProps
  ├── DrawingFrame.tsx        全站唯一的 frame（D5），取代 Work 的 FigureFrame
  ├── SketchFrame.tsx         placeholder 的 frame：DrawingFrame 加 placeholder note
  ├── final/                  定档的图：AgenticWorkflowDrawing、JarvisFigure、EmailFigure、CommerceCenterFigure
  ├── common/                 共用元件（D12）：pens（sketchStyles、projectPen、figurePen），以后的 logo 和 persona
  └── *Sketch.tsx             九张 placeholder：product 五张、Projects 四张，被替换一张就删一张
  ```

  `ui/sketch/` 的 `SketchFrame` 和 `sketchStyles` 也搬进来，图相关的东西都在一处。

  **Frame。** Work 现在的 `FigureFrame` 不是为了高度：它画两个 `<svg>`，桌面上一张宽图（640×344），手机上一张窄而高的图（320 宽），靠 CSS 在两个宽度之间切换，因为同一张图在两个宽度上的布局不一样。其他的图只有一种布局，所以没有 frame，各自写自己的 `<svg>`。统一成一个 `DrawingFrame`：

  ```tsx
  <DrawingFrame label={label} viewBox="0 0 444 333">…</DrawingFrame>
  <DrawingFrame label={label} viewBox="0 0 640 344" phone={{viewBox: `0 0 320 ${narrowHeight}`, content: …}}>…</DrawingFrame>
  ```

  它负责 `role`、`aria-label` 和 `w-full h-auto`，有 `phone` 时多画一张只在手机上显示的图。这样每张图都不用自己写 `<svg>`，高度也只由 viewBox 决定（下面的 Picture 的高度）。

  按 AGENTS.md › Component placement，组件分层看 import：import 内容类型的是 `site`，其他的是 `ui`，也就是"任何网站都能用的 primitive"。`DrawingFigure` import `Drawing` enum，属于 `site`。每一张图本身不 import 内容（D10），但它画的是这个网站自己的内容，不是哪个网站都能用的 primitive。实现的 PR 要在 Component placement 里补一句：图都放在 `site/drawings/`，不论它 import 什么；并在 AGENTS.md › Where the rules live 的表里加一行：改一张图之前先读 `drawings/README.md`（D12）。
- **Work 的字**（D10）：从 `workSection.ts` 搬进各自的图，`workSection.ts` 只留 tagline 和 `WORK_CASES`。
- **每个 section**：把 config 的 cases 映射成 slide，drawing 都由 `DrawingFigure` 出。`SectionCard` 缩成这一层映射，`ProjectsSection` 和 `WorkSection` 也一样。三个 section 的 `sketches/`、`figures/`、`CaseDrawingFigure`、`ProjectPicture`、`CaseFigure` 都删掉。
- **Picture 的高度只由图的 viewBox 决定。** 现在有两种写法：
  - Work 的 figure 是 `w-full h-auto`，SVG 的高度由 viewBox 算出来。
  - Product 和 Projects 的图（`SketchFrame`、`AgenticWorkflowDrawing`）是 `size-full`：SVG 填满父元素给的框，框的高度由外层写死的 `aspect-[4/3]` 决定（`SectionCard` 里每个 slide 上一个，`ProjectPicture` 上一个）。图的 viewBox 比例和这个框不一样时，图在框里缩小并留白（`preserveAspectRatio` 默认是 meet），框本身不变。#89 第一版把画布改成 24:17 时，连卡片的比例也得一起改，原因就在这里：形状写在了两处。

  统一成 Work 的写法：所有图都用 `w-full h-auto`，去掉 `SectionCard` 和 `ProjectPicture` 外层的 `aspect-[4/3]`。这样形状只写在图自己的 viewBox 里，一张图换了比例，它的 box 也跟着变。同一个 box 里的 case 应当是同一个比例（D6 已经保证），否则 carousel 的 strip 会按最高的那张来定高度。

### Spec

- **`common/display-box.md`**：收下 carousel 的 item，主语从"section card"改成"有不止一个 case 的 box"，包括 ST-1 到 ST-3、SEAL-2、DRAW-1 到 DRAW-4、TXT-5、MO-1 到 MO-3、CARD-4、CARD-5，以及对应的 Actions 和 Journeys。再加一条：只有一个 case 的 box，图占满 picture，没有 peek、箭头和 position。
- **`product-section.md`**：只留 product 自己的：四张 card、每张最多三个 case、它们的 placeholder，以及引用 BOX item 的 journeys。
- **`projects-section.md` 和 `work-section.md`**：每个 box 是一组 case，现在各一条。
- 每个 ID 都在测试里有名字（`check:spec`），所以测试跟着改名。

### Tests

- Carousel 的 component test 从 `ProductSection.component.test.tsx` 搬到 `DisplayBox.component.test.tsx`。
- 新加一个只有一个 case 的测试。
- Product 的测试只留 product 自己的 item。
- Projects 的测试读的是 `project.pictureLabel`，要改成读它唯一 case 的 `drawingLabel`。Work 的测试不读 label。

## Open questions

四条都已回答，答案在 Decision。

1. **图里的字放哪。** Work 的 figure 从 content 文件读字（`JARVIS_FIGURE` 等），product 的 `AgenticWorkflowDrawing` 把字写在组件里（`DAILY USE`、`NEW ITERATION` 等）。
   - (a) 统一放进 content 文件，符合"内容在 `src/content/`"那条规则。代价是改一个字要在两个文件之间来回看。
   - (b) 字是图的一部分，留在组件里，两边并存。

   我推荐 (a)。**决定：(b)**，图的文字就该跟图在一起，Work 的字也搬进图里（D10）。
2. **Work 的 box 宽度和 carousel。** Work 的三个 box 宽度不同（`boxWidthStyle`），peek 按 picture 宽度的十五分之一算，所以窄 box 的 peek 也窄。现在每个 work case 只有一张图，这只在 Work 加第二张图时才有影响。
   - (a) 照算，不另外规定。
   - (b) 到那时再画 mockup。

   我推荐 (a)。**决定：(a)**（D11）。
3. **开工的顺序。** 这是一次 spec 改动加一次重构，按 AGENTS.md › UI Workflow 走两个 PR：先改 spec，再实现。只有一个 case 的 box 就是今天 Projects 和 Work 的样子，所以我认为不需要 mockup。
   - (a) Projects 或 Work 画第一张新图时，先做这两个 PR，再在新的结构上画图。
   - (b) 不等新图，下一次就单独做这两个 PR。

   **决定：** #89 合并之后开工（D9）。
4. **图的文件夹放在哪。** AGENTS.md › Component placement 规定组件只有两层，按 import 来分：import 内容类型的是 `site/`，其他的是 `ui/`。
   - (a) `src/components/site/drawings/`：如果第 1 条选 (a)，图会 import 内容文件，本来就属于 `site` 层，不用改规则。
   - (b) `src/drawings/`，和 `components/`、`content/` 并列，更像"根目录下的一个素材库"。代价是要在 AGENTS.md 的目录说明和 Component placement 里加一条：图不算 ui 也不算 site，由这个文件夹单独管。

   我推荐 (a)：位置已经足够集中，也不用多一条规则。**决定：(a)**，`src/components/site/drawings/`（D8）。
