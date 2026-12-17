# Human-friendly docs that stay small

Status: awaiting owner review

> 语言：叙述用中文；文件名、命令、规则名和拟写进 AGENTS.md 的规则原文保持英文，和仓库一一对应。

回答 issue #22（Documentation style: plain and simple）：怎么让仓库里所有文书对人友好，而且以后不再膨胀（bloat）。两手一起抓：

- **规则 + 机械保障**：写什么规则；CI 查什么、查到什么程度。
- **判断层**：机器查不了的，由哪个 reviewer、按什么标准判。

## 起因

- **触发**：#137 的 review。owner 指出 `test/README.md` 的一条 bullet 太长，要求改成层级加 bullet。
- **owner 的要求**：
  - 新写的内容按 Markdown 层级分层，并列的东西用 bullet。
  - 全部用大白话。
  - 做成棘轮（ratchet）：旧内容不一口气重写；一段只要被改到，就按新标准重写。
  - 这一轮扩大范围：所有文书都要人类可读性极高，而且以后不会过度膨胀。
- **和 #22 的关系**：
  - #22 定了写成什么样：短句、白话、标题分层、bullet。
  - #22 的 Done when 是把规则文书一次重写完。
  - 这个 spike 回答：标准怎么从现在起生效，怎么防止回潮，旧文书怎么慢慢跟上。

## 现状：数据

### 范围

- **算进来的**：33 份 doc。
  - `AGENTS.md`、`README.md`、各目录 README。
  - `design/design-language/`、`design/specs/`、`reviews/AGENTS.md`。
  - `.claude/skills/`、`.claude/agents/`、`.claude/context/`。
- **不算的**：
  - `design/brainstorm/`：不是站点任务的一部分。
  - `reviews/pr-*.md`（51 份）：原样引用 owner 的话。
  - `design/spike/`、`design/mockup/`：时间点文档和 HTML。
- **量法**：
  - 一个块（block）= 一个段落，或一条 bullet 自己的文字（不含子 bullet）。
  - 代码块、表格、引用块（`>`）不算。
  - 脚本在 session 的 scratchpad 里，没有进仓库。

### 总量

- 33 份 doc，共约 32,700 词，981 个块。
- **长块**：
  - 超过 300 字符的块：119 个（12%）。
  - 超过 500 字符：25 个。
  - 最长的一块 1,111 字符（`implement-spec-reviewer.md` 的 brief 段）。
- **长句**：
  - 按句号、问号、叹号切，1,553 句里 207 句超过 30 词（13%）。
  - 再按分号、冒号切，2,398 句里仍有 80 句超过 30 词。
- **嵌套**：bullet 最深 3 层，在 `home.md`、`about-section.md`、`test/README.md`。
- **一行一段**：块都写成一行。`git diff` 的一行改动就是一整块，这对按块做 ratchet 正好有利。

### 最重的文件

| 文件 | 词 | 超 300 字符的块 | 超 30 词的句 |
| --- | --- | --- | --- |
| `design/design-language/README.md` | 3,301 | 25 | 27 |
| `AGENTS.md` | 2,886 | 16 | 28 |
| `design/specs/README.md` | 2,697 | 10 | 26 |
| `test/README.md` | 2,011 | 7 | 15 |
| `design/design-language/themes.md` | 1,533 | 5 | 5 |
| `.claude/skills/design-handoff/SKILL.md` | 1,178 | 6 | 10 |
| `.claude/agents/implement-spec-reviewer.md` | 1,025 | 6 | 9 |
| `.claude/skills/implement-spec/SKILL.md` | 1,026 | 3 | 6 |

### 在持续变长的文件

`wc -w`，2026-11-20 起的 main：

| 文件 | 11-20 | 12-04 | 现在 | 增长 |
| --- | --- | --- | --- | --- |
| `test/README.md` | 475 | 1,541 | 2,068 | ×4.4 |
| `.claude/skills/implement-spec/SKILL.md` | 498 | 1,001 | 1,010 | ×2.0 |
| `design/specs/README.md` | 1,337 | 2,230 | 2,665 | ×2.0 |
| `.claude/agents/implement-spec-reviewer.md` | 612 | 1,035 | 1,117 | +83% |
| `AGENTS.md` | 2,209 | 2,987 | 3,246 | +47% |
| `design/design-language/README.md` | 2,703 | 2,998 | 3,252 | +20% |
| `src/components/site/drawings/README.md` | — | — | 863 | 6 天内从 0 |

- **几乎只加不删**：`AGENTS.md` 历史上加了 291 行、删了 88 行；`test/README.md` 加 167、删 52。块都是一行，所以"加一行"就是"加一段"。
- **几乎每个 PR 都碰文书**：最近 40 个合并里，37 个改了 `.md`。所以检查必须便宜、少误报。

### 指针（`File › Heading`）

- 70 个指针里，61 个直接解析到标题。
- **真悬空 1 个**：`design/specs/README.md` 指向 `AGENTS.md › Layers`。这一节从 `mars-workbench` 拷来时就删掉了。
- **指向加粗 bullet 名而不是标题，4 个**：例如 `test/README.md › Every test › See it fail`、`AGENTS.md › Version Control › Before every push`。读者找得到，但"指针能指向什么"没有写成规则。

### 重复（违反 one home）

- 机器扫描：56 组文件之间有 10 词以上的相同片段。
- **大多数是模板，不是问题**：
  - 两份 drawing spec 共享 171 段，因为它们按同一个模板写。
  - 五个 section README 共享 89 段，同理。
  - 每个 agent 文件头的 frontmatter 和 "Adapted from" 说明。
- **真问题**：
  - 同一个定义写了两遍，而且已经走样。"complex task" 在 `AGENTS.md › Spike first` 是 "a new kind of page or content, a new dependency"，在 `design/spike/README.md` 是 "a data-model change, a new tool surface"。
  - 拷来的规则不适用于这个站。`design/specs/README.md` 的 "Both sides of a limit" 讲 server 拒绝写入、Board R6；"Ordinary use first" 的例子是产品的 PR #132。站点没有 server，也没有 Board。
  - brief 清单在 agent 的 description、agent 正文和 skill 里各写一遍（`write-spec-reviewer.md` 和 `write-spec/SKILL.md` 都列 "the spec's path, the mockup's path and its decided tab"）。
- **结论**：重复检测能找到线索，但误报太多，不能直接当闸门。

### 真实的坏例子

- **一大坨（#137 改之前，`test/README.md`）**：

  > `component/`: the component tests' setup (the stylesheet, the starting theme, motion and pointer), the two screens and `resizeWindow`, which every resize from one screen to another goes through, the browser commands they call (…), each page's helpers…, `carouselCards.tsx`, …, and `movingDrawing.ts`, which…

  一条 bullet 装了七样东西。#137 之后拆成一层 bullet，每个文件一行。这是现成的好例子。

- **一段五条规则（`AGENTS.md › Adding a rule`，719 字符）**：一段话里有 one home、指向而不重述、能查的放进工具、重叠就改写、加之前先读全文，外加一个括号讲 sub-ID。五个意思应该是五条 bullet。
- **brief 段（`implement-spec-reviewer.md` 第 14 行，943 字符）**：一段列了 brief 的六样东西、三类 ID、change-spec 的特例、touched item 的定义。读者要读三遍。
- **规则里的历史（`reviews/AGENTS.md` 第 3 条，754 字符）**：footer 的两种写法、check 怎么跳过回复、owner 用 Claude Code 写 review 时怎么办，全在一条里。
- **好例子**：`design/design-language/README.md › Motion`，#119 重写过。一个标题一件事，一条 bullet 一个点，#22 也指它为范本。

## 目标

- **可读**：owner 读任何一份规则文书，一遍读懂。
- **不膨胀**：每份文书的大小有上限；超过上限要 owner 点头。
- **保障分两层**：
  - 机器能查的，交给 CI，挡得住。
  - 机器查不了的（白话、altitude、one home、加的字值不值），交给 reviewer agent。
- **代价可控**：不让每个 PR 都变慢变烦。

## 一、规则

### 原则

- 规则本身也要短。新的 Documentation Style 不超过 10 条 bullet。
- 能查的规则放进 `check:docs`，规则文本只留一行指过去（AGENTS.md › Adding a rule）。
- 不新增和现有规则重叠的条目：改写现有的三条。

### 建议的 Documentation Style（替换现有三条）

下面是拟写进 AGENTS.md 的英文原文：

```markdown
## Documentation Style

Docs are for the owner to read, and agents read them too.

- **Each doc has one job.** AGENTS.md: the rules every task needs, and the index. A directory's README: the rules for its kind of file. A spec: what a page does. A skill: its steps. An agent: its brief and its verdict. A context file: pointers only. Content that isn't this doc's job moves to the doc whose job it is.
- **Say what is true now.** No work record, no quoted messages, no dates. Where a rule came from lives in its spike and the PR.
- **Rewrite, don't append.** Change the sentence that is now wrong. A new rule rewrites the one it overlaps (› Adding a rule). Delete what no longer applies.
- **Headings and bullets.** One heading per topic. One bullet per point, `name: description` when it has a name. Two list levels at most. A list, not a run of paragraphs.
- **Plain words.** Short sentences, one idea each. Say who does what. Explain a term the first time it appears.
- **One home per rule.** Elsewhere, point to it: `File › Heading`, or `File › Heading › bold label`.
- **Bad and good from this repo**, one pair per rule at most.
- `npm run check:docs` holds the shape and each doc's word budget (CI).

Bad: one bullet listing seven helpers with their reasons (`test/README.md` before #137). Good: a bullet per helper, nested under `component/` (after #137).
```

- **和现有规则的关系**：
  - 吸收现有的 "Living docs are for the owner"、"A living doc states its rules as a summary"、"Docs and code comments are written for a person"。三条变成上面的第 2、3、5 条。
  - 代码注释：第 5 条照样适用。CI 不查注释，reviewer 看。
- **每份 doc 的 altitude**：第 1 条就是 altitude 的定义。reviewer 拿它判断"这段该不该在这里"。

### 防膨胀的规则，一共四条

- **改写而不是追加**：上面第 3 条。reviewer 判断（› 四、判断层）。
- **one home**：上面第 6 条，加上已有的 › Adding a rule。
- **预算**：每类 doc 有词数上限，CI 查（› 二、机械保障 › 预算）。
- **净增长要说理由**：PR 让规则文书净增词数时，PR 描述里写一行 `Doc growth:`，说新增的是什么、为什么不能并进现有的句子。reviewer 判断理由成不成立。

## 二、机械保障：`check:docs`

### 形状

- **一个新脚本，一个 CI job**：
  - `scripts/docStyle.mts`：纯函数。解析块、量长度、算改动的块、解析指针、算预算。
  - `scripts/checkDocs.mts`：命令行入口，读文件和 `git diff`，打印问题，CI 里写 job summary。
  - 和 `checkSpec.mts` + `specCoverage.mts` 同一个路子：Node 直接跑，不加依赖。
- **命令**：`npm run check:docs`。加进 `ci.yml` 的新 job，也加进 AGENTS.md › Before every push。
- **基准（base）**：`git merge-base origin/main HEAD`。
  - CI 的 checkout 要 `fetch-depth: 0`，才拿得到 main。
  - 找不到 base 时，脚本报错退出，绝不悄悄跳过（› 三、Testing › 拦得住）。
- **不用现成的 linter**：
  - markdownlint 只管标题层级和行宽，不会只查改到的块，也不懂中文句长。
  - Vale 能查用词，但要装二进制和规则包，维护成本高。
  - 自己写约 300 行，和仓库现有的检查一致。

### 查什么

| 检查 | 范围 | 建议阈值 | 现在超标的 |
| --- | --- | --- | --- |
| 块长度 | 只查改到的块 | 300 字符；中文一个字算 2 | 119 / 981 块 |
| 句长 | 只查改到的块 | 30 词；中文 60 字 | 约 80–200 句 |
| 列表嵌套 | 只查改到的块 | 2 层 | 3 处 |
| 连续段落 | 只查改到的块 | 一个标题下最多 2 段连续正文 | 7 处，6 处在 design-language README |
| 标题层级 | 全文件 | 一个 `#`；不跳级 | 0 处跳级；agent 文件以 frontmatter 开头、没有 `#`，豁免 |
| 指针解析 | 全仓库 | `File › Heading` 必须找得到 | 1 个悬空 |
| 预算 | 全文件 | 按 doc 类型（› 预算） | 10 份超 |
| 跨文件重复 | 只查新增的行 | 12 词相同片段 | 只报告，不报错 |
| frontmatter `description` | 改到时 | 600 字符 | 3 份超 |

- **"改到的块"怎么算**：
  - 拿 `git diff base` 的新增和修改行。
  - 找到这一行所在的块：一个段落，或一条 bullet 自己的文字。
  - 只改子 bullet，不连带父 bullet。
  - 删除不触发：删字永远是好事。
- **为什么形状只查改到的块**：现在 12% 的块超标。查全文件就等于一次重写，不是 ratchet。
- **为什么标题、指针查全仓库**：现在几乎没有超标的，修一次就干净，之后不会误报。
- **为什么重复只报告**：模板天然重复（› 现状 › 重复）。报告写进 job summary，给 reviewer 当线索。

### 预算

- **按 doc 类型设上限**（词数，不含代码块）：

  | 类型 | 文件 | 上限 | 现在超的 |
  | --- | --- | --- | --- |
  | 总规则 | `AGENTS.md` | 2,500 | `AGENTS.md` 2,886 |
  | 规则 README | `test/`、`design/`、`design/specs/`、`design/spike/`、drawings 的 README；`design/design-language/*`；`reviews/AGENTS.md` | 1,500 | design-language README 3,301；specs README 2,697；test README 2,011；themes 1,533 |
  | 目录地图 | 各 section 的 README、`reviews/README.md`、根 `README.md` | 600 | 无 |
  | skill | `.claude/skills/*/SKILL.md` | 800 | design-handoff 1,178；implement-spec 1,026；change-spec 819 |
  | agent | `.claude/agents/*.md` | 800 | implement-spec-reviewer 1,025 |
  | context | `.claude/context/*.md` | 300 | write-spec-context 307 |
  | 不设预算 | 页面 spec、spike、`reviews/pr-*` | — | — |

- **已经超的文件冻结在现在的大小**：
  - 脚本里有一张基线表（baseline），记着这些文件现在的词数。
  - 超预算的文件只能变小，不能变大。
  - 改到它的 PR 把它压到上限以下时，从基线表删掉它。
  - 基线比实际大 10% 以上时，CI 提示更新基线，免得留出可以再长回去的空间。
- **提高上限或基线**：只能改脚本里的表。这是一行看得见的 diff，reviewer 必须标出来，由 owner 批。
- **页面 spec 为什么不设预算**：它的大小跟着页面走。条目由 `write-spec-reviewer` 管。

### 误报和豁免

- **豁免整类文件**：路径表写在脚本里。
  - `reviews/pr-*.md`：原样引用，不能改写。
  - `design/brainstorm/`、`design/mockup/`、`design/spike/archived/`。
- **豁免一个块**：块前一行写

  ```markdown
  <!-- doc-style: allow block-length — 一个 URL 本身就有 200 字符 -->
  ```

  - 必须写规则名和理由，缺一个就报错。
  - job summary 列出本 PR 的所有豁免，reviewer 逐条看。
- **自动跳过**：代码块、表格、引用块、URL 和行内代码的长度。
- **误报改规则，不堆豁免**：同一种豁免出现三次，就该改脚本或改阈值。

### 机械查不了的，交给 reviewer

- 是不是大白话，句子有没有主语。
- 这段该不该在这份 doc（altitude）。
- 是不是在重述别处的规则（模板之外的 one home）。
- 加的字值不值；改动让哪句话变错了却没改。
- 拷来的内容适不适用于这个站。

### 保障程度：四档

- **L1 只写规则**：零代码。靠 owner 在 review 里抓，和现在一样。
- **L2 + 形状 ratchet**：挡住 #137 那种一大坨。挡不住慢慢变长。
- **L3 + 预算、指针、标题**：挡住膨胀和悬空指针。挡不住"短句但废话"。
- **L4 + doc-reviewer**：判断层补上白话、altitude、one home、增长理由。
- **建议 L4**，分两个 PR 做（› 六、实施计划）。理由：
  - 膨胀是这个仓库的真实趋势（› 现状 › 在持续变长）。只管形状，文件仍会一条条短 bullet 地长下去。
  - 预算是唯一一个"让变长要付代价"的机制。
  - reviewer 是唯一能判断"该不该加"的一层。

## 三、Testing

### 检查脚本怎么测

- **放哪层**：unit（`test/README.md › Which layer`）。纯函数在 `docStyle.mts`，测试在 `scripts/docStyle.unit.test.ts`。`vitest.config.mts` 已经收 `scripts/**/*.unit.test.ts`。
- **fixtures**：测试里的内联字符串，和 `specCoverage.unit.test.ts` 一样。不加 fixture 文件。
- **每条检查都测两边**：
  - 刚好在阈值上：通过。
  - 超一个字符或一个词：报错，并且报出文件、行号、规则名。
- **要覆盖的情况**：
  - 块：段落折行合并；bullet 不含子 bullet；有序列表。
  - 跳过：代码块、表格、引用块、行内代码、URL。
  - 中文：一个字算 2；中英混排的句子怎么切。
  - 改到的块：改段落中间一行；只改子 bullet；只删不加；新文件；改名的文件。
  - 豁免：有规则名和理由时放行；缺理由时报错；规则名写错时报错。
  - 指针：指向标题；指向加粗 bullet 名；文件不存在；标题不存在。
  - 预算：在上限内；超上限；在基线内；超基线；基线过期。
- **真实例子当 fixture**：#137 改之前的那条 bullet 必须报错；改之后的必须通过。

### 证明它拦得住

- **看它红一次**（`test/README.md › Every test › See it fail`）：
  - 加检查的 PR 里，在一个 doc 写一条 400 字符的 bullet，跑 `npm run check:docs`，必须红。
  - 往 `AGENTS.md` 加 100 词，必须因预算红。
  - 写一个指向不存在标题的指针，必须红。
  - 三次都撤回，再跑一遍是绿的。
  - PR 描述里记下这三次的命令和输出。
- **不能悄悄不查**：
  - 找不到 base、diff 为空但工作区有改动，都报错退出，不算通过。
  - job summary 第一行打印"查了几个文件、几个改动的块"。0 个块要一眼看得出来。
  - 单元测试覆盖这两条。
- **全仓库自检**：CI 每次都在整个仓库上跑一遍全文件检查（标题、指针、预算）。上线检查的 PR 先让它在 main 上是绿的。

## 四、判断层：reviewer

### 用谁

- **新加 `doc-reviewer` 子 agent（推荐）**：
  - 现有两个 reviewer 只在 spec 条目变动时跑。纯文书 PR、harness PR 没人看。
  - 把文风检查塞进它们，会让它们的 brief 更长，违反"每份 doc 一个工作"。
- **现有 reviewer 只加一行**：`write-spec-reviewer` 检查 spec 条目的措辞时，指向 Documentation Style。不改别的。
- **不重复审**：页面 spec 的条目归 `write-spec-reviewer`。`doc-reviewer` 只看规则文书。

### 什么时候必须跑

- PR 改了任何规则文书：`AGENTS.md`、任何 README、`.claude/**`、`design/design-language/**`、`reviews/AGENTS.md`。
- 必修清单的 PR（› 五、迁移 › 必须主动修的）。
- 不跑的：只改页面 spec 条目、spike、`reviews/pr-*`。

### brief

- 和 base 的 diff 范围。
- 改了哪些规则文书。
- 为什么改：issue 号，或 owner 的原话。
- `check:docs` 的 job summary：每个文件的净增词数、预算余量、新增的重复片段、豁免列表。
- PR 重写了老块时另加一项：要求"规则不变"。

### 它查什么，怎么判

每份改到的 doc，五项，各给 PASS / FAIL / UNSURE：

- **白话**：按 #22 的清单读改到的块。FAIL 时引出原句和改写建议。
- **altitude**：改到的内容是不是这份 doc 的工作（Documentation Style 第 1 条）。不是的，说它该去哪。
- **one home**：新内容有没有重述别处的规则。拿 job summary 里的重复片段当线索，再自己 grep 一遍。
- **增长**：
  - 净增词数大于 0 时，PR 描述里必须有 `Doc growth:`。没有就 FAIL。
  - 有理由时判断：新增的每句话是不是新信息；能不能并进现有的一句；改动让哪句旧话变错了，有没有改掉。
  - 预算表或基线表被改大：一律 UNSURE，交给 owner。
- **规则不变**（只在 PR 重写了老块时）：列出改写前后的规则清单，标出丢掉的、意思变了的。

另外输出一个**可删清单**：哪些句子可以删，各省几个词。

### 权限

- 只读。和 `implement-spec-reviewer` 一样，由 `.claude/hooks/` 的 PreToolUse hook 限定命令：`git diff`、`git show`、`git log`、`npm run check:docs`。
- 不改文件。主 session 决定改不改。

## 五、迁移：不分批，靠 ratchet

owner 定了方向：不做分批重写。仓库一直在做新东西，老块被改到时，由 ratchet 逼着顺手重写。

### 怎么跟上

- **形状**：改到哪块，哪块按新标准写。没改到的老块留着。
- **预算**：
  - 超预算的文件一直冻结在基线大小。
  - 只有 PR 改到它、并且删掉的比加的多时，它才变小。
  - 压到上限以下，就从基线表删掉。
- **结果**：常改的文件会先变干净；很少改的文件可能长期保持原样。这是有意的取舍：不改的文件，读的人也少。
- **页面 spec**：一样。页面 spec 的块现在大多很短（`home.md` 最长的块 210 字符），ratchet 很少会触发。

### 必须主动修的（父 session 的提议，待 owner 确认）

只修**内容错了**的，不修只是文风差的：

- **a. 悬空指针**：`design/specs/README.md` 指向 `AGENTS.md › Layers`。指针检查查全仓库，本来就得在 `check:docs` 那个 PR 里修掉。
- **b. "complex task" 两处定义不一致**：`AGENTS.md › Spike first` 和 `design/spike/README.md` 只留一处，另一处指过去。
- **c. 不适用于站点的规则和例子**：`design/specs/README.md` 里从产品拷来的 server、Board、PR #132。

其他全部交给 ratchet，包括 `AGENTS.md`、agents、skills。

## 六、实施计划

需要 owner 批准开的 issue（这个 spike 不开）：

1. **`harness`：Documentation Style + `check:docs`**。
   - 改写 AGENTS.md › Documentation Style。
   - 写 `docStyle.mts`、`checkDocs.mts`、单元测试，加进 `package.json` 和 `ci.yml`。
   - 预算表和基线表按现在的数据填（细节等待决问题 3、4）。
   - 全仓库检查先跑绿：修必修清单 a；在 Documentation Style 里写明指针可以指向加粗 bullet 名。
   - 看它红三次（› 三、Testing › 证明它拦得住）。
2. **`harness`：`doc-reviewer` agent**。
   - agent 文件、hook 里加它的命令白名单、AGENTS.md › Subagents 加一条。
   - `write-spec-reviewer` 加一行指向 Documentation Style。
3. **必修清单 b、c**：可以并进 PR 1，也可以单独一个小 PR。都在 #22 下面做，不另开 issue。

## 七、代价

| 选项 | 一次性成本 | 每个 PR 的代价 | 长期维护 |
| --- | --- | --- | --- |
| 规则文本 | 一个小 PR | 无 | 无 |
| 形状 ratchet | 约 300 行脚本 + 300 行测试 | CI 多一个约 10 秒的 job；碰到老长块就得顺手重写 | 阈值调一两次；解析器的边角情况 |
| 预算 + 基线 | 包含在上面 | 超预算的文件只能先删再加，或找 owner | 基线随改动更新；上限偶尔调 |
| 指针、标题 | 包含在上面 | 几乎没有 | 标题改名时要改指针，这正是想要的 |
| 重复报告 | 包含在上面 | 无（只报告） | 无 |
| `doc-reviewer` | 一个 agent 文件 + hook 一行 | 改规则文书的 PR 多跑一个子 agent，几分钟 | brief 随规则调整 |
| 必修清单 | 一两个小 PR | — | 无 |

- **烦的时间更长，但每次更轻**：不分批迁移，12% 的老块会一直等着被改到。37/40 的 PR 碰 `.md`，一个碰了五六个老块的 PR，大概率要顺手重写一块。
- **超预算的文件最紧**：`AGENTS.md`、specs README、test README、design-language README 都冻结在现在的大小。在它们里面加一句规则，就得删掉至少一样多的字。
- **预算的烦是故意的**：它让"变长"需要一个理由。

## 待 owner 决定的问题

1. **保障程度**：L1、L2、L3、L4 选哪档？推荐 L4，分两个 PR 上（先规则 + `check:docs`，再 `doc-reviewer`）。
   - **已定**：L4，两个 PR。
2. **形状阈值**：块 300 字符（中文一字算 2）、句 30 词（中文 60 字）、嵌套 2 层、连续正文最多 2 段，可以吗？推荐先用这组，按报错情况调一次。
   - **已定**：用这组阈值。
3. **预算**：
   - a. 按 doc 类型设上限 + 超的文件冻结在现在大小（推荐）。
   - b. 不设上限，只要求净增长写 `Doc growth:`。更省事，但挡不住慢慢变长。
   - c. 每个文件单独定预算。最准，但表很长。
   - **待定**。
4. **基线过期**：基线比实际大 10% 以上时，CI 报错要求更新（推荐），还是只提示？
   - **待定**。
5. **跨文件重复**：只报告给 reviewer（推荐），还是对新增的重复片段报错，模板文件另列豁免？`doc-reviewer` 怎么查 one home 也在这题里。
   - **待定**。
6. **reviewer**：新加 `doc-reviewer`（推荐），还是扩展现有的两个 reviewer？
   - **已定**：新加 `doc-reviewer`。
7. **什么时候必须跑 `doc-reviewer`**：改了任何规则文书就跑（推荐），还是只在净增长大于 0 时跑？
   - **已定**：改了任何规则文书就跑。
8. **页面 spec**：参与形状 ratchet、不设预算（推荐），还是完全豁免？
   - **已定**：参与形状 ratchet，不设预算。
9. **迁移和 #22 的 Done when**：原来提的是分 7 批重写。
   - **已定**：不分批迁移，靠 ratchet（› 五、迁移）。
   - **待 owner 确认**：
     - 必修清单只有 a、b、c 三项（父 session 的提议）。
     - #22 的 Done when 改成："Documentation Style 带例子；`check:docs` 和 `doc-reviewer` 上线；必修清单 a、b、c 修完。" 不再要求重写所有 skill、agent、context。
10. **frontmatter `description`**：skill 和 agent 的 description 设 600 字符上限。它是 Claude Code 选 agent 的依据，但 owner 也读。
    - **已定**：600 字符上限，改到时压下来。
11. **代码注释**：v1 只靠规则和 reviewer，CI 不查（推荐）。还是也让脚本查 `.ts` 里的长注释块？
    - **已定**：v1 不查。
