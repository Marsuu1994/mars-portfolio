# Spike: 图由 config 驱动，从 product section 推广到 Projects 和 Work

**Status: awaiting owner review** · 2026-12-08 · 起因：PR #89 的讨论（`reviews/pr-089.md` 第 2–4 轮）。Product section 的 case drawing 按 config 驱动的方式重做之后，owner 想把同一个模式推广到 Projects 和 Work section，留到这两个 section 画第一张新图时再做。

> 语言约定：叙述用中文；产品词和代码标识保留英文（section card、case、drawing、placeholder、`CaseDrawing`、`SECTION_CARDS`）。**Drawing** 指放在一个 box 的 picture 里的那张 SVG 图，完成的图和 placeholder 都算。

## Decision

Owner 在 PR #89 里的话：

> 我想直接你把 placeholder 的东西也全部改成 agentic workflow join 这种形式，这样以后我们方便替换嘛。

> 或者说是那个每个 section 它就会传入一个图的 array，有几有几个 key 就 render 几个轮廓图，是这个样子。

> 我觉得不应该为单独你做了一张图去给它做一个…整体的嗯文书的改动……只记述那个尺寸相关的东西……只用在那个 map 上面标清楚。OK，这是放放图片的地方。

> 我想把这个模式推广到我的所有的 like project 还有 work section……等我们开始 work on……work 或者 project section 第一张图的时候，我们就可以来做这个事情了。

| # | 决定 |
| --- | --- |
| D1 | **Config 决定画哪张图。** 每个带图的条目（card 里的 case、project、work case）在 `src/content/` 的 config 里写一个 drawing key（enum）和这张图的 label。组件里不写死哪个条目配哪张图。 |
| D2 | **一个 section 只有一处 lookup。** 一个 `Record<DrawingEnum, ComponentType<DrawingProps>>`，放在 section 的一个薄组件里：按 key 取出组件，把 label 传进去。 |
| D3 | **每张图都是一个自成一体的组件，完成的图和 placeholder 同一个形状。** 它只收 `{label}`，自己画整个 `<svg>`：viewBox、`role="img"`、`aria-label`。Placeholder 包在 `SketchFrame` 里，完成的图带自己的画布。要换掉一张 placeholder，就写一个新组件，再改 map 的一行或 config 的一个 key，别的文件不动。 |
| D4 | **Section 里的条目在 config 里一条条写全。** 有几个 key 就 render 几张图，不用 helper 生成。 |
| D5 | **形状按 design language 的规则来**（`design/design-language/README.md` › Drawings）：4 宽 3 高。另一个形状只在 owner 要求时用，并且由 spec 写明。 |
| D6 | **文档只记录尺寸规则。** 一张图的细节（坐标、颜色、画了什么）留在代码里，不写进 spec 或 `themes.md`。Section 的 README 只说图放在哪（`sketches/` 或 `figures/`）。 |
| D7 | **现在不动代码。** Projects 和 Work 各自在画第一张新图的那个 PR 里改成这个模式。两个都改完之后，这份 spike 移进 `archived/`。 |

## Trigger · 起因

PR #89 给 product section Design card 的第一个 case 画了第一张真图（`AgenticWorkflowDrawing`）。第一版把画布改成 24:17，结果一个小改动碰了很多文件：卡片的比例、`SketchFrame`、spec、`themes.md`、测试。Owner 问为什么这不是一个 config：一个 case 就是标题、描述加一张图，写进 config 接上就好。

后面几轮定了这几件事：

- 4:3 是所有图的形状（PR #90）。
- 文档只记录尺寸规则。
- 五张 placeholder 改成和 `AgenticWorkflowDrawing` 一样的组件形状（"一步到位"）。
- 每张 card 的 cases 在 config 里写全。

做完之后，product section 的 card 和 card 里的 case 都由 config 驱动。Owner 想让 Projects 和 Work 也这样。

## 参照：product section 现在的结构

这里写的是 PR #89 里的样子，它合并后就是 `main`。数据从 config 往下走，每一层只做一件事：

```text
src/content/productSection.ts
  SECTION_CARDS                       四张 card，按顺序
  └── card.cases                      这张 card 的 case，在 config 里写全（D4）
      └── { title, description,
            drawing: CaseDrawing,     画哪张图：一个 enum key（D1）
            drawingLabel }            读屏软件念的这张图的名字（WCAG 1.1.1）

src/components/site/product-section/
  SectionCard                         对 card.cases 做 map，每个 case 一页轮播
  └── CaseDrawingFigure               DRAWING_OF[drawing]，把 label 传下去（D2）
      └── one drawing                 sketches/：AgenticWorkflowDrawing，或五张 placeholder 之一（D3）
          └── <svg viewBox … aria-label={label}>
```

```ts
// CaseDrawingFigure.tsx: the section's one lookup
const DRAWING_OF: Record<CaseDrawing, ComponentType<CaseDrawingProps>> = {
  [CaseDrawing.AgenticWorkflow]: AgenticWorkflowDrawing,
  [CaseDrawing.McpServer]: McpServerSketch,
  // …
};

// A placeholder and a finished drawing take the same props
export const McpServerSketch = ({label}: CaseDrawingProps) => (
  <SketchFrame label={label}>…</SketchFrame>
);
export const AgenticWorkflowDrawing = ({label}: CaseDrawingProps) => (
  <svg viewBox="0 0 444 333" role="img" aria-label={label}>…</svg>
);
```

Map 用 `Record<Enum, T>`，所以新加一个 enum 值却没配图，代码就编译不过（AGENTS.md › Enums）。

## 考虑过的做法

### A. Config 里直接放组件（不选）

`drawing: AgenticWorkflowDrawing`，不要 enum，也不要 map。

- 好处：少一层，加一张图只改 config。
- 坏处：`src/content/` 要 import `src/components/`，content 层就依赖了组件层。AGENTS.md › Page structure 要求内容是数据，由组件接成 props。Config 也不能再被一个纯数据测试读，比如 #89 用 JSON 对比过改动前后的 config。

### B. Enum key、一个 `Record` map、一个薄 lookup 组件（选这个，D1–D3）

- 好处：config 是纯数据；每一层只做一件事；新的 enum 值不配图就编译不过；换图只碰组件和一行 map。
- 坏处：每个 section 多一个 enum 和一个小组件。

### C. 由 lookup 组件统一画外框，图只画框里的内容（不选）

这是 Projects 现在的做法，也是 product 在 #89 之前的做法：外层组件包 `SketchFrame`，图组件只画 children，也不收 props。

- 好处：每张图少写一层 `<SketchFrame>`。
- 坏处：画布是外框定的（400×300）。一张完成的图想要自己的画布（`AgenticWorkflowDrawing` 是 444×333），就得改外框，一张图的改动跑到别的文件里去。#89 第一版碰了很多文件，原因就在这里。

## 推广到 Projects

**现在的样子：**

- `src/content/projectsSection.ts`：`PROJECTS` 里每个 project 有 `id: ProjectId` 和 `pictureLabel`，但没有 drawing key。
- `ProjectPicture.tsx`：`SKETCH_OF: Record<ProjectId, ComponentType>`。图组件不收 props；`ProjectPicture` 自己包 `aspect-[4/3]` 和 `SketchFrame`。
- `sketches/`：四张 placeholder，每张返回一个 fragment，共用 `projectPen.tsx`。

**要改的，在画第一张新 project 图的那个 PR 里做：**

1. Props 类型挪到 `ui` 层。三个 section 都要用，而且它不 import 任何内容类型，所以放进 `src/components/ui/sketch/drawingProps.ts`，命名为 `DrawingProps`。Product 的 `CaseDrawingProps` 改成用它。
2. 四张 placeholder 改成 `({label}: DrawingProps) => <SketchFrame label={label}>…</SketchFrame>`。
3. `ProjectPicture` 的 map 改成 `Record<…, ComponentType<DrawingProps>>`。它只保留排版的那个框（`aspect-[4/3]`）：框属于 section，SVG 属于图。
4. 新画的图带自己的 4:3 画布，然后在 map 里替换那张 placeholder。
5. 测试：现有的 component test 是按 `pictureLabel` 找图的。只要 label 不变，测试就不用改。

用什么当 key，见 Open questions 第 1 条。

## 推广到 Work

**现在的样子：** Work 已经很接近这个模式了。

- `CaseFigure.tsx` 已经是 `Record<WorkCaseId, ComponentType<{label: string}>>` 加一个薄 lookup（D2）。
- 三张 figure 都只收 `{label}`，并且通过 `FigureFrame` 画自己的 SVG（D3）。
- 图里的字放在 `src/content/workSection.ts`（`JARVIS_FIGURE`、`EMAIL_FIGURE`、`COMMERCE_CENTER_FIGURE`）。
- 形状是 design language 里写好的例外：桌面上一张宽图（640×344），手机上一张窄而高的图（320 宽，各张高度不同），两张都在 `FigureFrame` 里。这个模式不改形状。

**要改的，在 Work 下一次加图或换图的那个 PR 里做：**

1. `{label: string}` 换成共用的 `DrawingProps`。
2. Key 的选择同 Projects，见 Open questions 第 1 条。
3. `figureLabel` 的名字要不要和别的 section 统一，跟 Open questions 第 1 条一起定。

## Open questions

1. **当 key 用的 enum。** Product 的 case 和图没有一一对应，所以它有自己的 `CaseDrawing` enum。Projects 和 Work 都是一个条目一张图。两种做法：
   - (a) 照 product 的样子，单独开一个 drawing enum，在 config 里写 `drawing`，label 字段统一叫 `drawingLabel`。三个 section 读起来一样。代价是这个 enum 现在和 `ProjectId`、`WorkCaseId` 一一对应，看起来重复。
   - (b) 直接用 `ProjectId` 和 `WorkCaseId` 当 map 的 key，label 字段名不动。改动最小。代价是"画哪张图"不在 config 里，而是由 map 决定，和 product 不一样。

   我推荐 (a)：推广这个模式就是为了三个 section 读起来一样，替换图的时候也只看 config。
2. **图里的字放哪。** Work 的 figure 从 content 文件读自己的字（`JARVIS_FIGURE` 等）。Product 的 `AgenticWorkflowDrawing` 把字写在组件里（`DAILY USE`、`NEW ITERATION` 等）。两种做法：
   - (a) 统一放进 content 文件，符合"内容在 `src/content/`"那条规则（AGENTS.md › Page structure）。代价是改一个字要在两个文件之间来回看。
   - (b) 字是图的一部分，留在组件里。Work 保持现状，两边并存。

   我推荐 (a)，并在推广的那个 PR 里把 `AgenticWorkflowDrawing` 的字一起挪过去。
