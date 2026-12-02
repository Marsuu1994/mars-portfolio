# Spike: 共用的 display box 写进 spec，还是只在实现里共用

**Status: decided** · 2026-12-02（owner 在 PR #46 第 3 轮回答，`reviews/pr-046.md`）· 起因：PR #46 第 3 轮（`reviews/pr-046.md`），Work section 的 case 改成和 product section 一样的 box 之后，owner 问要不要把这个 box 拆出来写在 `design/specs/common/display-box.md`。

> 语言约定：叙述用中文；产品词和代码标识保留英文（section card、seal strip、spec item、`check:spec`）。**Display box** 指 product section 的 section card 和 Work section 的 case box 共用的那个框：seal strip、picture、text 三块。

## Decision

Owner 的回答：

> A，名字就叫display box，划分没问题，然后还有一个就是view more的link指向，这个应该是在display-box里面有个assertion就是view more either trigger一个banner或者一个portfolio的link。

> 然后harness的部分你这边也做了吧

| # | 决定 |
| --- | --- |
| Q1 | **A**：共用的 box 写进 `design/specs/common/display-box.md` |
| Q2 | 名字叫 **display box**，文件 `common/display-box.md`，ID 用 `BOX-n` |
| Q3 | 划分照下面 Open questions 第 3 条；Coming soon banner 算 box 的一部分。新加一条 box 的 item：按 View more 只会做两件事中的一件，有自己的页面就打开它，还没有就弹 Coming soon banner |
| Q4 | Harness 在 PR #46 里一起做（owner 要的），不单开 PR：`check:spec` 读 `design/specs/common/`（`pickSpecDocNames`），`design/specs/README.md` 写了 common spec 的规则，AGENTS.md 的目录说明加一句 |

三份 spec 的大纲在 `design/mockup/mockup-work.html` 的大纲 tab，等 owner review；定档后由 `write-spec` 写。

## Trigger · 起因

Product section 的 section card 已经建好，它的样子和行为写在 `design/specs/product-section.md`（CARD-1、SEAL-1、TXT-1 到 TXT-4 等）。Work section 的 mockup（PR #46）第 2、3 轮把每个 case 做成同一个 box，只是没有 carousel：没有位置计数、没有 peek，一个 box 只放一个 case，链接也叫 View more。Projects section（#11）以后可能也用这个 box。

所以现在有两个、以后可能三个 section 用同一个 box。问题是：这个 box 的规矩写在哪里。

## 先分开两件事

1. **代码里拆出一个共用组件**：这是实现的事，而且已经是规则。AGENTS.md › Coding Conventions › General 说重复的 markup 要变成一个带参数的组件（DRY），原则 5.1 也说同一种东西是同一个组件。Work section 实现时，一定会把 `SectionCard` 里 seal strip、picture、text 的骨架拆成一个共用组件，product 的 carousel 放进它的 picture 里。这件事不用写进 spec，也不用 owner 决定。
2. **Spec 里这个 box 的 item 放在哪一份文档**：这才是这个 spike 要回答的。Spec 只写读者看得到的东西（`design/specs/README.md`），所以问题是「box 长什么样、怎么用」这些 item 放在哪一份、谁来引用谁。

## 现在的规则怎么说

- `design/specs/README.md`：一页一份 spec；有自己内容的 section 也是一份。没有提到「共用部件」的 spec。
- 「一个事实只说一次，别的 item 需要它就指向它的 ID」。这条写的是一份文档里面，但 product-section.md 的 TXT-3 已经跨文档指过 Work section（「looks the same as the read-more link in the Work section (#12)」）。
- `npm run check:spec`（`scripts/checkSpec.mts`）只读 `design/specs/` 这一层的 `.md`，**不读子文件夹**。`design/specs/common/display-box.md` 放进去，它的 item 不会被检查，等于没有测试守着。
- 一个测试文件可以写几行 `// Spec: …`，分别指几份 spec（`scripts/specCoverage.mts` 的 `parseSpecComments`），所以一个测试同时守 box 的 item 和 section 的 item 没问题。

## Options

### A · 共用的 spec：`design/specs/common/display-box.md`（推荐）

Box 自己的 item 都搬进一份共用 spec，ID 用 `BOX-n`。比如：三块从上到下、seal strip 是红点加名字、text 是标题加 View more 加最多两行的描述、View more 的样子和 hover、点 View more 出 Coming soon banner。Section 的 spec 在 Context 里写「每个 case 是一个 display box（[common/display-box.md](./common/display-box.md)）」，自己只写 box 里放什么、放几个、怎么排、有什么额外的（product 的 carousel、Work 的小中大和红色箭头）。

- 好处：
  - box 的规矩只在一个地方。改 box 只改一份，两个 section 不会慢慢长得不一样（原则 5.1）。
  - Section spec 变短，只剩它自己的东西。
  - Projects（#11）来用时不用再抄。
- 代价：
  - **要先动 harness**，单独一个 `harness` PR，在 Work 的 spec 之前合：
    - `design/specs/README.md` 加一条：哪些东西算 common spec、怎么命名、section spec 怎么指过去；
    - `checkSpec.mts` 读 `design/specs/common/`，`--list` 能列 `common/display-box`。
  - **Product spec 要搬家**：CARD-1、SEAL-1、TXT-1 到 TXT-4、BAN-1、BAN-2、MO-4、A5、A7、R1 里属于 box 的部分，在 product-section.md 标 *(removing)*，在 display-box.md 用新 ID 标 *(pending)*（README › Items and IDs 的规定：已建的 item 换地方要新 ID）。实现 PR 要把这些测试从 product 的测试里搬到 box 的测试里，改名字。这是纯搬运，读者看到的东西一点不变。
  - Common spec 写的是「一个部件」，比「一页」抽象一点。读者没有技术背景，所以它的 Context 要用读者的话说「首页上好几个 section 用的同一种框」，而不是「组件」。
- 实施：harness PR → Work section 的 spec PR（写 display-box.md、work-section.md，改 product-section.md 的标记）→ Work section 的实现 PR（拆组件、搬测试、建 Work section）。

### B · 不拆 spec，Work 的 spec 指向 product 的 item

Box 的 item 留在 product-section.md。work-section.md 写「每个 case 是一个 box，和 product section 的 section card 一样（CARD-1、SEAL-1、TXT-1 到 TXT-4），只是没有 seal strip 右边的位置、没有 peek」，然后只写 Work 自己的东西。

- 好处：不用改 harness，不用搬 product 的 item 和测试，最快。
- 代价：
  - Product 的 spec 变成 box 的「主人」，但它的 item 是按 carousel 写的（「the current case」「its position」）。Work 指过去时要说「除了 X、Y」，读的人得在两份文档之间来回对。
  - Product 改了 box，Work 的样子跟着变，Work 的 spec 里却一个字也没改，review 时容易漏。
  - 第三个 section 来时还是这样指，「除了」会越来越多。

### C · 先 B，等第三个 section 用到时再做 A

Work 先按 B 写；Projects（#11）也要用这个 box 时，再走 A 的三步。

- 好处：现在不花 harness 的工夫；如果 Projects 最后不用这个 box，就一直不用做。
- 代价：A 的搬家只是推迟，到时候要搬两份 section spec，不是一份。

## Recommendation

**A。** 理由：

1. 这已经是第二次用，而且两次长得一模一样是 owner 明确要的（第 3 轮：View more 也要一样）。一份写一次，比两份互相指着更不容易走样（原则 5.1；README「一个事实只说一次」）。
2. 代码里本来就要拆成一个组件（上面第 1 点），spec 跟着代码的形状走，测试也好放：box 的测试守 display-box.md，section 的测试守 section 的 spec。
3. 代价里最大的是搬 product 的 item 和测试，但那是一次性的机械活，读者看不到任何变化，现在只有一份要搬。等到 C 那样第三个 section 出现时再搬，就是两份。

不推荐把「拆组件」本身写进 spec：spec 只写读者看得到的（README › What a spec doesn't say），共用组件是实现的事，AGENTS.md 的 DRY 规则已经管着。

## Open questions

1. **选 A、B 还是 C？**（推荐 A）
2. **名字**：文件叫 `design/specs/common/display-box.md`、ID 用 `BOX-n` 行不行？读者看到的名字叫 display box，还是别的叫法（比如 card）？Product spec 现在叫它 section card。
3. **哪些归 box、哪些归 section**：我的划分是：
   - 归 box：三块的顺序、seal strip 的红点和名字、text 的标题加 View more 加两行描述、View more 的样子和 hover、点 View more 出 banner、box 本身没有 hover。
   - 归 section：box 里放什么、几个、怎么排；product 的 carousel（peek、位置、箭头、换 case 的动效）；Work 的小中大和红色箭头。
   - Coming soon banner 也被两个 section 共用，要不要一起放进 common（`common/coming-soon-banner.md`），还是算 box 的一部分？我倾向算 box 的一部分，因为现在只有 View more 会叫它出来。
4. **顺序**：A 要先合一个 harness PR，再写 Work 的 spec。这个 spike 在 PR #46（Work 的 mockup）里，owner 定了以后，harness PR 从 `main` 单独开，需要开一个 `harness` 的 issue（要 owner 批准）。
